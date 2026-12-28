/**
 * IELTS Studio Cloudflare Worker
 * - Serves static frontend assets (env.ASSETS)
 * - /api/health: reports connected cloud capabilities
 * - /api/sync/pull & /api/sync/push: Supabase Postgres RPC cloud sync (Passcode-scoped)
 * - /api/tts: Azure Speech Neural TTS (en-GB-SoniaNeural / en-GB-RyanNeural)
 * - /api/pronunciation: Azure Speech Pronunciation Assessment (Accuracy, Fluency, Prosody, Phonemes)
 * - /api/ai/chat: DeepSeek JSON proxy (supports Worker secret or BYOK header)
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Studio-Passcode, X-DeepSeek-Key, X-Azure-Key, X-Azure-Region, X-Reference-Text'
};

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function escapeXml(s) {
  return String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}

function checkPasscode(request, env) {
  const provided = (request.headers.get('X-Studio-Passcode') || '').trim();
  const configured = (env.STUDIO_PASSCODE || '').trim();
  if (configured && provided !== configured) {
    return { ok: false, error: '访问口令（Passcode）不正确，请在右上角「☁️ 云同步/口令」中填写正确口令。' };
  }
  return { ok: true, passcode: provided || configured || 'default-local-studio' };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // 1. Health & Capability Discovery
    if (url.pathname === '/api/health') {
      return jsonRes({
        ok: true,
        platform: 'cloudflare-workers',
        features: {
          supabase: !!(env.SUPABASE_URL && env.SUPABASE_KEY),
          workersAI: !!env.AI,
          gemini: !!env.GEMINI_API_KEY,
          deepseek: !!env.DEEPSEEK_API_KEY,
          azure: !!(env.AZURE_SPEECH_KEY && env.AZURE_SPEECH_REGION),
          passcodeRequired: !!env.STUDIO_PASSCODE
        }
      });
    }

    // All other /api/* routes require valid passcode
    if (url.pathname.startsWith('/api/')) {
      const auth = checkPasscode(request, env);
      if (!auth.ok) return jsonRes({ error: auth.error }, 401);

      const passcodeHash = await sha256Hex('ielts-studio-v3:' + auth.passcode);

      // 2. Supabase Cloud Sync Pull
      if (url.pathname === '/api/sync/pull' && request.method === 'GET') {
        if (!env.SUPABASE_URL || !env.SUPABASE_KEY) {
          return jsonRes({ error: 'Supabase 未配置' }, 503);
        }
        const res = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/ielts_pull_state`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': env.SUPABASE_KEY,
            'Authorization': `Bearer ${env.SUPABASE_KEY}`
          },
          body: JSON.stringify({ p_hash: passcodeHash })
        });
        const data = await res.json();
        if (!res.ok) return jsonRes({ error: 'Supabase pull failed', detail: data }, res.status);
        return jsonRes(data);
      }

      // 3. Supabase Cloud Sync Push
      if (url.pathname === '/api/sync/push' && request.method === 'POST') {
        if (!env.SUPABASE_URL || !env.SUPABASE_KEY) {
          return jsonRes({ error: 'Supabase 未配置' }, 503);
        }
        const payload = await request.json();
        const res = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/ielts_push_state`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': env.SUPABASE_KEY,
            'Authorization': `Bearer ${env.SUPABASE_KEY}`
          },
          body: JSON.stringify({ p_hash: passcodeHash, p_state: payload.state || payload })
        });
        const data = await res.json();
        if (!res.ok) return jsonRes({ error: 'Supabase push failed', detail: data }, res.status);
        return jsonRes(data);
      }

      // 4. Neural TTS (Azure en-GB-SoniaNeural first -> FREE Cloudflare Workers AI Deepgram Aura-1 fallback)
      if (url.pathname === '/api/tts' && request.method === 'POST') {
        const { text, voice = 'en-GB-SoniaNeural', rate = '0%' } = await request.json();
        if (!text) return jsonRes({ error: 'Missing text' }, 400);

        const azKey = (env.AZURE_SPEECH_KEY || request.headers.get('X-Azure-Key') || '').trim();
        const azRegion = (env.AZURE_SPEECH_REGION || request.headers.get('X-Azure-Region') || '').trim();
        if (azKey && azRegion) {
          const ssml = `<speak version='1.0' xml:lang='en-GB'><voice name='${escapeXml(voice)}'><prosody rate='${escapeXml(rate)}'>${escapeXml(text)}</prosody></voice></speak>`;
          const ttsRes = await fetch(`https://${azRegion}.tts.speech.microsoft.com/cognitiveservices/v1`, {
            method: 'POST',
            headers: {
              'Ocp-Apim-Subscription-Key': azKey,
              'Content-Type': 'application/ssml+xml',
              'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
              'User-Agent': 'IELTS-Studio-Worker'
            },
            body: ssml
          });
          if (ttsRes.ok) {
            return new Response(ttsRes.body, {
              status: 200,
              headers: { 'Content-Type': 'audio/mpeg', 'X-TTS-Provider': 'azure', 'Cache-Control': 'public, max-age=3600', ...CORS_HEADERS }
            });
          }
        }

        if (env.AI) {
          try {
            const aiRes = await env.AI.run('@cf/deepgram/aura-1', { text: String(text).slice(0, 1200) }, { returnRawResponse: true });
            const ct = aiRes.headers.get('content-type') || 'audio/mpeg';
            return new Response(aiRes.body, {
              status: 200,
              headers: { 'Content-Type': ct, 'X-TTS-Provider': 'workers-ai-aura-1', 'Cache-Control': 'public, max-age=3600', ...CORS_HEADERS }
            });
          } catch (e) {
            return jsonRes({ fallback: 'browser_tts', reason: e.message }, 200);
          }
        }

        return jsonRes({ fallback: 'browser_tts', reason: 'NO_TTS_PROVIDER' }, 200);
      }

      // 4b. FREE Speech-to-Text via Cloudflare Workers AI (@cf/openai/whisper-large-v3-turbo)
      if (url.pathname === '/api/transcribe' && request.method === 'POST') {
        if (!env.AI) return jsonRes({ error: 'Workers AI 未绑定' }, 503);
        const wavBytes = new Uint8Array(await request.arrayBuffer());
        if (!wavBytes || wavBytes.byteLength < 1000) return jsonRes({ error: '录音过短，请至少说 1 秒英文' }, 400);
        // Chunked base64 encode to avoid call-stack limits
        let bin = '';
        const chunk = 0x8000;
        for (let i = 0; i < wavBytes.length; i += chunk) {
          bin += String.fromCharCode.apply(null, wavBytes.subarray(i, i + chunk));
        }
        const b64 = btoa(bin);
        const out = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: b64, language: 'en' });
        const transcript = (out && out.text) ? String(out.text).trim() : '';
        return jsonRes({ provider: 'workers-ai-whisper-large-v3-turbo', transcript, wordCount: transcript.split(/\s+/).filter(Boolean).length });
      }

      // 4c. Gemini Native Audio Listening -> Fluency, Prosody, Stress, Grammar & Lexical Evidence Report
      if (url.pathname === '/api/gemini-speaking' && request.method === 'POST') {
        const gKey = (env.GEMINI_API_KEY || '').trim();
        if (!gKey) return jsonRes({ error: 'GEMINI_NOT_CONFIGURED', message: '未配置 Gemini API Key' }, 400);

        const wavBytes = new Uint8Array(await request.arrayBuffer());
        if (!wavBytes || wavBytes.byteLength < 1000) return jsonRes({ error: '录音过短，请至少说 2 秒英文' }, 400);
        const question = decodeURIComponent(request.headers.get('X-Reference-Text') || 'IELTS Speaking answer');

        let bin = '';
        const chunk = 0x8000;
        for (let i = 0; i < wavBytes.length; i += chunk) {
          bin += String.fromCharCode.apply(null, wavBytes.subarray(i, i + chunk));
        }
        const b64Audio = btoa(bin);

        const promptText = `You are a certified IELTS Speaking examiner. LISTEN DIRECTLY to this candidate's English audio recording answering: "${question}".
First transcribe accurately what the candidate actually said (including filler words like um/uh if audible).
Then evaluate honestly across the 4 IELTS criteria based on what you actually HEAR (pauses, hesitation, rhythm, intonation/prosody, word stress, dropped endings like -s/-ed, mispronounced words, grammar, vocabulary).
Return ONLY valid JSON matching this schema:
{
  "transcript": "exact verbatim transcript",
  "overall_band": 6.5,
  "fluency_score": 72,
  "prosody_score": 68,
  "pronunciation_score": 70,
  "grammar_score": 74,
  "pronunciation_issues": [
    { "word": "word or phrase", "issue": "Chinese description of what sounded off (e.g. 尾音/d/吞音/重音错位)", "tip": "Chinese tip" }
  ],
  "fluency_notes": "Chinese observation on speed, pauses, fillers, rhythm",
  "doing_well": ["Chinese point 1 with exact quote", "point 2"],
  "work_on_next": ["Chinese point 1 with exact quote", "point 2"],
  "sentence_fixes": [
    { "original": "candidate quote", "improved": "Band 7.5+ natural spoken upgrade", "reason": "Chinese explanation" }
  ]
}`;

        const modelsToTry = ['gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
        let lastErr = null;
        for (const model of modelsToTry) {
          try {
            const gRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${gKey}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    { text: promptText },
                    { inline_data: { mime_type: 'audio/wav', data: b64Audio } }
                  ]
                }],
                generationConfig: { response_mime_type: 'application/json', temperature: 0.25 }
              })
            });
            const gData = await gRes.json().catch(() => null);
            if (!gRes.ok) {
              lastErr = { status: gRes.status, model, detail: gData };
              if (gRes.status === 503 || gRes.status === 429 || gRes.status === 404) continue;
              return jsonRes({ error: `Gemini API error (${gRes.status})`, model, detail: gData }, gRes.status);
            }
            const rawText = (gData?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim()
              .replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
            try {
              return jsonRes({ mode: 'gemini', modelUsed: model, ...JSON.parse(rawText) });
            } catch {
              return jsonRes({ mode: 'gemini', modelUsed: model, _rawFallback: rawText, transcript: '' });
            }
          } catch (e) {
            lastErr = { status: 500, model, message: e.message };
          }
        }
        // Final graceful fallback: free Cloudflare Workers AI Whisper transcription so user never loses their recording
        if (env.AI) {
          try {
            const out = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: b64Audio, language: 'en' });
            const transcript = (out && out.text) ? String(out.text).trim() : '';
            return jsonRes({
              mode: 'workers-ai',
              provider: 'workers-ai-whisper-large-v3-turbo',
              transcript,
              wordCount: transcript.split(/\s+/).filter(Boolean).length,
              fallbackReason: 'Gemini 当前高峰繁忙 (503)，已自动切换免费 Whisper 保留转写'
            });
          } catch (e) {}
        }
        return jsonRes({ error: `Gemini 高峰繁忙 (${lastErr?.status || 503})，请稍后重试`, detail: lastErr }, 503);
      }

      // 5. Azure Speech Pronunciation Assessment (16kHz PCM WAV -> Phoneme Accuracy, Fluency, Prosody)
      if (url.pathname === '/api/pronunciation' && request.method === 'POST') {
        const azKey = (env.AZURE_SPEECH_KEY || request.headers.get('X-Azure-Key') || '').trim();
        const azRegion = (env.AZURE_SPEECH_REGION || request.headers.get('X-Azure-Region') || '').trim();
        if (!azKey || !azRegion) {
          return jsonRes({ error: 'AZURE_NOT_CONFIGURED', message: '请配置 Azure Speech Key 与 Region 后启用音素级发音与流利度评分。' }, 400);
        }

        const wavBytes = await request.arrayBuffer();
        if (!wavBytes || wavBytes.byteLength < 1000) {
          return jsonRes({ error: '录音过短，请至少说 2 秒英文' }, 400);
        }

        const refText = decodeURIComponent(request.headers.get('X-Reference-Text') || '');
        const paConfig = {
          ReferenceText: refText,
          GradingSystem: 'HundredMark',
          Granularity: 'Phoneme',
          Dimension: 'Comprehensive',
          EnableMiscue: !!refText,
          EnableProsodyAssessment: 'True'
        };
        const paBase64 = btoa(unescape(encodeURIComponent(JSON.stringify(paConfig))));

        const sttUrl = `https://${azRegion}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-GB&format=detailed`;
        const sttRes = await fetch(sttUrl, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': azKey,
            'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
            'Accept': 'application/json',
            'Pronunciation-Assessment': paBase64
          },
          body: wavBytes
        });

        const rawJson = await sttRes.json().catch(() => null);
        if (!sttRes.ok || !rawJson) {
          return jsonRes({ error: `Azure Pronunciation API error (${sttRes.status})`, detail: rawJson }, sttRes.status || 500);
        }

        const best = rawJson.NBest && rawJson.NBest[0];
        if (!best) {
          return jsonRes({
            transcript: rawJson.DisplayText || '',
            accuracy: 0, fluency: 0, prosody: 0, completeness: 0, pronScore: 0, words: [],
            note: '未识别到清晰英文语音，请靠近麦克风重试。'
          });
        }

        const words = (best.Words || []).map(w => ({
          word: w.Word,
          accuracy: Math.round(w.AccuracyScore ?? 0),
          errorType: w.ErrorType || 'None',
          phonemes: (w.Phonemes || []).map(ph => ({
            phoneme: ph.Phoneme,
            accuracy: Math.round(ph.AccuracyScore ?? 0)
          }))
        }));

        return jsonRes({
          transcript: best.Display || rawJson.DisplayText || '',
          accuracy: Math.round(best.AccuracyScore ?? 0),
          fluency: Math.round(best.FluencyScore ?? 0),
          prosody: Math.round(best.ProsodyScore ?? 0),
          completeness: Math.round(best.CompletenessScore ?? 0),
          pronScore: Math.round(best.PronScore ?? 0),
          words
        });
      }

      // 6. DeepSeek Secure Proxy (JSON mode)
      if (url.pathname === '/api/ai/chat' && request.method === 'POST') {
        const dsKey = (env.DEEPSEEK_API_KEY || request.headers.get('X-DeepSeek-Key') || '').trim();
        if (!dsKey) return jsonRes({ error: 'NO_KEY', message: '未配置 DeepSeek API Key' }, 400);
        const { system, user, temperature = 0.3 } = await request.json();
        const dsRes = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${dsKey}`
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user }
            ],
            response_format: { type: 'json_object' },
            temperature
          })
        });
        const dsData = await dsRes.json().catch(() => null);
        if (!dsRes.ok) return jsonRes({ error: `DeepSeek error (${dsRes.status})`, detail: dsData }, dsRes.status);
        return jsonRes({ content: dsData?.choices?.[0]?.message?.content || '' });
      }

      return jsonRes({ error: 'Not found' }, 404);
    }

    // Serve static frontend files
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('IELTS Studio Worker is running. Static assets binding not attached.', { status: 200 });
  }
};
