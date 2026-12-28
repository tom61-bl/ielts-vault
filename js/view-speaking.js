/* View: Speaking Studio
   - Joe Speaking Continuous Mock: Part 1 -> Part 2 (1m prep + 2m speak) -> Part 3 + Dynamic Drilling Follow-Up
   - Browser Web Speech Recognition + Win+H paste + Examiner en-GB TTS + DeepSeek Evidence Report
   - Speaking History + Preserved Baimao 26 Templates + 30-Day Check-In
*/
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const esc = s => App.esc(s);

  const MOCK_TOPICS = [
    {
      id: 'sp_health',
      title: 'Healthcare, Nursing & Well-being（护理/健康高频）',
      steps: [
        { part:'Part 1', q:'Do you work or are you a student? What do you find most meaningful about your field?' },
        { part:'Part 1', q:'What do you usually do to unwind after a stressful shift or long day of study?' },
        { part:'Part 2', q:'Describe a time when you helped someone who was anxious or unwell. You should say: who the person was, what happened, how you helped them, and explain how you felt afterwards.', prepSec: 60, speakSec: 120 },
        { part:'Part 3', q:'Why do some elderly people refuse help even when they clearly need it?' },
        { part:'Part 3', q:'Should families or professional institutions take the main responsibility for caring for the elderly?' }
      ]
    },
    {
      id: 'sp_photo',
      title: 'Photography & Modern Habits（拍照与日常）',
      steps: [
        { part:'Part 1', q:'Do you enjoy taking photos in your daily life? What do you usually photograph?' },
        { part:'Part 1', q:'How do you feel when strangers accidentally walk into your photo?' },
        { part:'Part 2', q:'Describe a memorable photo you took recently. You should say: when and where you took it, what was in the photo, why you took it, and explain why it is special to you.', prepSec: 60, speakSec: 120 },
        { part:'Part 3', q:'Is it acceptable for tourists to take photos everywhere they go?' },
        { part:'Part 3', q:'What are the downsides of constantly looking at the world through a smartphone camera?' }
      ]
    },
    {
      id: 'sp_tech',
      title: 'Technology, AI & Focus（科技与专注力）',
      steps: [
        { part:'Part 1', q:'Which app or digital tool do you rely on most for your studies or work?' },
        { part:'Part 1', q:'Do you prefer messaging people or calling them? Why?' },
        { part:'Part 2', q:'Describe a piece of technology that you found difficult to use at first. You should say: what it was, when you used it, why it was challenging, and how you eventually mastered it.', prepSec: 60, speakSec: 120 },
        { part:'Part 3', q:'Do you think artificial intelligence will replace human empathy in professions like teaching or healthcare?' },
        { part:'Part 3', q:'Why do modern workers find it increasingly difficult to stay deeply focused?' }
      ]
    }
  ];

  const sState = {
    tab: 'mock',
    topicId: 'sp_health',
    active: false,
    stepIdx: 0,
    isDrilling: false,
    messages: [],      // {role:'examiner'|'user', part, text, isDrill}
    pairs: [],         // {part, q, a}
    inputDraft: '',
    recognizing: false,
    recogObj: null,
    wavRecording: false,
    lastAudioUrl: null,
    lastPron: null,
    timerSec: 0,
    timerId: null,
    lastReport: null,
    tplSearch: '',
    tplCat: 'ALL'
  };

  function speakExaminer(text){
    if(App.Cloud && App.Cloud.speakExaminerReal){
      App.Cloud.speakExaminerReal(text, 'en-GB-SoniaNeural');
      return;
    }
    try{
      if(!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB'; u.rate = 0.98;
      window.speechSynthesis.speak(u);
    }catch(e){}
  }

  function renderPronunciationCard(pron, audioUrl){
    if(!pron) return '';
    const colorOf = sc => sc >= 85 ? 'var(--accent)' : (sc >= 65 ? 'var(--cta-amber)' : 'var(--danger)');
    const bgOf = sc => sc >= 85 ? 'var(--accent-soft)' : (sc >= 65 ? 'var(--gold-soft)' : 'var(--danger-soft)');
    if(pron.mode === 'gemini'){
      return `
        <div style="margin-top:10px;padding:12px 14px;background:var(--surface);border:1px solid var(--line-strong);border-radius:10px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
            <strong style="font-size:13px;color:var(--cta-amber)">🎧 Gemini 原生直听录音诊断 · 估算 Band ${esc(pron.overall_band || '—')}</strong>
            ${audioUrl ? `<audio controls src="${audioUrl}" style="height:28px"></audio>` : ''}
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px">
            ${[
              ['发音 Pronunciation', pron.pronunciation_score],
              ['流利度 Fluency', pron.fluency_score],
              ['语调 Prosody', pron.prosody_score],
              ['语法 Grammar', pron.grammar_score]
            ].map(([lbl, val]) => `
              <div style="background:var(--ground);padding:8px 10px;border-radius:8px;border:1px solid var(--line);text-align:center">
                <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:${colorOf(Number(val)||0)}">${esc(val ?? '—')}</div>
                <div style="font-size:11px;color:var(--ink-3)">${lbl}</div>
              </div>
            `).join('')}
          </div>
          ${pron.fluency_notes ? `<div style="font-size:12.5px;color:var(--ink-2);margin-bottom:8px"><strong>流畅度/节奏观察：</strong>${esc(pron.fluency_notes)}</div>` : ''}
          ${(pron.pronunciation_issues && pron.pronunciation_issues.length) ? `
            <div style="margin-bottom:8px">
              <div style="font-size:11.5px;color:var(--ink-3);margin-bottom:4px">听出的发音/重音瑕疵：</div>
              ${pron.pronunciation_issues.map(it => `<div style="padding:5px 8px;border-left:3px solid var(--danger);background:var(--danger-soft);border-radius:0 5px 5px 0;font-size:12.5px;margin-bottom:4px"><strong>${esc(it.word)}</strong>：${esc(it.issue)} <span style="color:var(--ink-2)">（${esc(it.tip || '')}）</span></div>`).join('')}
            </div>` : ''}
          ${(pron.sentence_fixes && pron.sentence_fixes.length) ? `
            <div>
              <div style="font-size:11.5px;color:var(--ink-3);margin-bottom:4px">原话 → Band 7.5+ 升级：</div>
              ${pron.sentence_fixes.map(f => `<div style="padding:5px 8px;border-left:3px solid var(--accent);background:var(--ground);border-radius:0 5px 5px 0;font-size:12.5px;margin-bottom:4px"><span style="color:var(--danger);text-decoration:line-through">${esc(f.original)}</span> → <strong style="color:var(--accent)">${esc(f.improved)}</strong><div style="color:var(--ink-3);font-size:11.5px">${esc(f.reason || '')}</div></div>`).join('')}
            </div>` : ''}
        </div>`;
    }
    return `
      <div style="margin-top:10px;padding:12px 14px;background:var(--surface);border:1px solid var(--line-strong);border-radius:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <strong style="font-size:13px;color:var(--sk-speaking-fg)">🎯 Azure 音素级发音与流利度实测</strong>
          ${audioUrl ? `<audio controls src="${audioUrl}" style="height:28px"></audio>` : ''}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px">
          ${[
            ['准确度 Accuracy', pron.accuracy],
            ['流利度 Fluency', pron.fluency],
            ['语调 Prosody', pron.prosody],
            ['综合发音 Pron', pron.pronScore]
          ].map(([lbl, val]) => `
            <div style="background:var(--ground);padding:8px 10px;border-radius:8px;border:1px solid var(--line);text-align:center">
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:${colorOf(val)}">${val}</div>
              <div style="font-size:11px;color:var(--ink-3)">${lbl}</div>
            </div>
          `).join('')}
        </div>
        ${(pron.words && pron.words.length) ? `
          <div style="font-size:11.5px;color:var(--ink-3);margin-bottom:5px">逐词发音热力图（悬停查看音素分：绿 ≥85 · 黄 65–84 · 红 &lt;65）：</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px">
            ${pron.words.map(w => {
              const phTip = (w.phonemes || []).map(p => `${p.phoneme}:${p.accuracy}`).join(' ');
              const tip = `${w.word} (${w.accuracy}分${w.errorType && w.errorType !== 'None' ? ' · ' + w.errorType : ''}) ${phTip}`;
              return `<span title="${esc(tip)}" style="padding:2px 7px;border-radius:5px;font-family:var(--font-reading);font-size:13.5px;background:${bgOf(w.accuracy)};color:${colorOf(w.accuracy)};font-weight:${w.accuracy<65?'700':'500'};border:1px solid var(--line)">${esc(w.word)} <small style="font-family:var(--font-mono);font-size:10px">${w.accuracy}</small></span>`;
            }).join('')}
          </div>` : ''}
      </div>`;
  }

  function stopMockTimer(){
    if(sState.timerId){ clearInterval(sState.timerId); sState.timerId = null; }
  }
  function startMockTimer(sec, label){
    stopMockTimer();
    sState.timerSec = sec;
    sState.timerId = setInterval(() => {
      if(sState.timerSec > 0){
        sState.timerSec--;
        const el = document.getElementById('spTimerDisp');
        if(el) el.textContent = `${label} ${String(Math.floor(sState.timerSec/60)).padStart(2,'0')}:${String(sState.timerSec%60).padStart(2,'0')}`;
      }else{
        stopMockTimer();
        App.toast(`⏰ ${label} 时间到！`);
      }
    }, 1000);
  }

  function startMock(){
    const topic = MOCK_TOPICS.find(t => t.id === sState.topicId) || MOCK_TOPICS[0];
    sState.active = true;
    sState.stepIdx = 0;
    sState.isDrilling = false;
    sState.pairs = [];
    sState.lastReport = null;
    sState.inputDraft = '';
    const first = topic.steps[0];
    sState.messages = [{ role:'examiner', part: first.part, text: first.q, isDrill: false }];
    speakExaminer(first.q);
    renderSpeaking();
  }

  async function submitUserTurn(){
    const ans = sState.inputDraft.trim();
    if(!ans){ App.toast('请先开口语音输入（或按 Win+H / 打字）再提交回答'); return; }
    const topic = MOCK_TOPICS.find(t => t.id === sState.topicId);
    const curStep = topic.steps[sState.stepIdx];
    const lastExaminerMsg = [...sState.messages].reverse().find(m => m.role === 'examiner');

    sState.messages.push({ role:'user', part: curStep.part, text: ans });
    sState.pairs.push({ part: curStep.part + (sState.isDrilling ? ' Follow-up' : ''), q: lastExaminerMsg.text, a: ans });
    sState.inputDraft = '';
    stopMockTimer();

    // Dynamic Drilling check (only once per step, and not on Part 2 long turn)
    if(!sState.isDrilling && curStep.part !== 'Part 2'){
      const btn = document.getElementById('btnSendSpeak');
      if(btn){ btn.disabled = true; btn.textContent = '考官思考追问中...'; }
      const drill = await App.AI.getSpeakingDrillFollowUp(curStep.part, curStep.q, ans);
      if(drill && drill.needs_drill && drill.follow_up){
        sState.isDrilling = true;
        sState.messages.push({ role:'examiner', part: curStep.part + ' · DRILLING 追问', text: drill.follow_up, isDrill: true });
        speakExaminer(drill.follow_up);
        renderSpeaking();
        return;
      }
    }

    // Advance to next step
    sState.isDrilling = false;
    sState.stepIdx++;
    if(sState.stepIdx < topic.steps.length){
      const nextStep = topic.steps[sState.stepIdx];
      sState.messages.push({ role:'examiner', part: nextStep.part, text: nextStep.q, isDrill: false });
      speakExaminer(nextStep.q);
      if(nextStep.part === 'Part 2') startMockTimer(60, 'Part 2 准备');
      renderSpeaking();
    }else{
      // Finished all 3 parts!
      sState.active = false;
      const session = {
        id: App.Store.uid('sp'),
        topic: topic.title,
        date: new Date().toISOString(),
        pairs: sState.pairs,
        report: null
      };
      App.Store.state.speakingHistory.unshift(session);
      App.Store.save();
      renderSpeaking();
      App.toast('🎉 完整 Part 1→2→3 模考已完成并存入历史！可一键生成证据报告或复制给外部 AI');
    }
  }

  function renderSpeakingReport(r){
    if(!r) return '';
    if(r._rawFallback) return `<div class="report-card"><pre style="white-space:pre-wrap;font-size:13px">${esc(r._rawFallback)}</pre></div>`;
    const cr = r.criteria || {};
    const keys = [['FC','流利连贯 (FC)'],['LR','词汇资源 (LR)'],['GRA','语法范围 (GRA)'],['PRON_EST','清晰度估算']];
    return `
      <div class="report-card">
        <div class="band-hero">
          <div>
            <div class="tag speaking" style="margin-bottom:6px">SPEAKING EVIDENCE REPORT · CEFR ${esc(r.cefr || 'B2')}</div>
            <h3 style="font-size:17px">证据化口语诊断报告</h3>
          </div>
            <div style="text-align:right">
              <div class="band-big">${esc(r.overall_band || '6.5')}</div>
              <div style="font-size:11px;color:var(--ink-3)">已忽略语音转写标点 · 聚焦语法/用词/逻辑</div>
            </div>
          </div>
        <div class="summary-cols">
          <div class="summary-box well"><h4>DOING WELL</h4><ul style="padding-left:16px">${(r.doing_well||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="summary-box next"><h4>WORK ON NEXT</h4><ul style="padding-left:16px">${(r.work_on_next||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
        </div>
        ${keys.map(([k, lbl]) => {
          const it = cr[k] || {};
          const pct = Math.min(100, Math.round(((Number(it.band)||6)/9)*100));
          return `
            <div style="margin-bottom:10px;padding:10px 12px;background:var(--ground);border:1px solid var(--line);border-radius:8px">
              <div class="ladder-row" style="margin-bottom:4px">
                <strong>${lbl}</strong>
                <div class="ladder-bar"><div class="ladder-fill" style="width:${pct}%"></div></div>
                <strong style="font-family:var(--font-mono);color:var(--cta-amber)">${esc(it.band||'—')}</strong>
              </div>
              ${it.evidence ? `<div style="font-family:var(--font-reading);font-size:12.5px;color:var(--ink-3)">原话证据：“${esc(it.evidence)}”</div>` : ''}
              <div style="font-size:12.5px;color:var(--ink-2)">${esc(it.advice||'')}</div>
            </div>`;
        }).join('')}
        ${(r.sentence_fixes && r.sentence_fixes.length) ? `
          <div style="margin-top:12px">
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-3);font-weight:700;margin-bottom:6px">SPOKEN UPGRADES（口语原句升级）</div>
            ${r.sentence_fixes.map(f => `
              <div style="padding:9px 12px;border-left:3px solid var(--cta-amber);background:var(--ground);border-radius:0 8px 8px 0;margin-bottom:7px;font-size:13px">
                <div style="color:var(--danger);text-decoration:line-through;font-family:var(--font-reading)">${esc(f.original)}</div>
                <div style="color:var(--accent);font-weight:600;font-family:var(--font-reading);margin:2px 0">→ ${esc(f.improved)}</div>
                <div style="font-size:12px;color:var(--ink-2)">${esc(f.reason)}</div>
              </div>`).join('')}
          </div>` : ''}
      </div>`;
  }

  function renderSpeaking(){
    const root = document.getElementById('view-speaking');
    if(!root) return;
    const st = App.Store.state;

    root.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="kicker">Speaking Studio · Part 1–2–3 连续模考 & 26 骨架库</div>
          <h1>🗣️ 雅思口语模考与白猫骨架库</h1>
          <p class="sub"><strong>Part 1 → Part 2（1分准备+2分陈述）→ Part 3 连续模考</strong>，回答太短会自动触发考官<strong>动态追问（Drilling）</strong>；支持直接点击录音评分（Windows 可按 <code>Win + H</code>，Mac 可用听写快捷键）。</p>
        </div>
        <span class="tag speaking">模考 ${st.speakingHistory.length} 次 · 打卡 ${st.days.length}/30 天</span>
      </div>

      <div class="subtabs">
        <button class="subtab ${sState.tab==='mock'?'active':''}" data-stab="mock">🎙️ 全真模考 (Part 1→2→3)</button>
        <button class="subtab ${sState.tab==='history'?'active':''}" data-stab="history">模考历史 (${st.speakingHistory.length})</button>
        <button class="subtab ${sState.tab==='vault'?'active':''}" data-stab="vault">白猫 26 骨架库 (${st.templates.length})</button>
        <button class="subtab ${sState.tab==='days'?'active':''}" data-stab="days">30 天开口打卡 (${st.days.length}/30)</button>
      </div>

      <div id="speakingBody"></div>
    `;

    root.querySelectorAll('[data-stab]').forEach(b => b.addEventListener('click', () => {
      sState.tab = b.dataset.stab; renderSpeaking();
    }));

    const body = document.getElementById('speakingBody');

    if(sState.tab === 'mock'){
      const topic = MOCK_TOPICS.find(t => t.id === sState.topicId) || MOCK_TOPICS[0];
      const latestSession = st.speakingHistory[0];

      body.innerHTML = `
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <select id="spTopicSel" class="btn sm" ${sState.active?'disabled':''}>
                ${MOCK_TOPICS.map(t => `<option value="${t.id}" ${t.id===sState.topicId?'selected':''}>${esc(t.title)}</option>`).join('')}
              </select>
              ${sState.active ? `<span class="tag speaking">进行中：第 ${sState.stepIdx+1} / ${topic.steps.length} 题</span>` : ''}
              ${sState.timerId ? `<span class="exam-timer" id="spTimerDisp">01:00</span>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${sState.active
                ? `<button class="btn sm" id="btnP2SpeakTimer">⏱ 开始 Part 2 2分钟陈述</button><button class="btn sm danger" id="btnEndMock">结束本轮</button>`
                : `<button class="btn dark-cta" id="btnStartMock" style="height:40px;font-size:13.5px">▶ 开始 Part 1→2→3 连续模考</button>`}
            </div>
          </div>

          ${sState.messages.length ? `
            <div class="chat-stream" id="spChatStream">
              ${sState.messages.map(m => `
                <div class="bubble ${m.role} ${m.isDrill?'drill':''}">
                  <span class="who">${m.role==='examiner' ? 'AI EXAMINER · ' + esc(m.part) : 'YOU · ' + esc(m.part)}</span>
                  <div style="font-family:${m.role==='examiner'?'var(--font-reading)':'inherit'}">${esc(m.text)}</div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div style="padding:16px 18px;border:1px dashed var(--line-strong);border-radius:12px;background:var(--ground);margin-bottom:12px">
              <div style="font-size:12px;font-weight:700;color:var(--sk-speaking-fg);margin-bottom:6px">📋 当前话题示例题卡预览（${esc(topic.title)}）</div>
              <div style="font-family:var(--font-reading);font-size:14px;color:var(--ink);margin-bottom:6px"><strong>Part 1：</strong>${esc(topic.steps[0].q)}</div>
              <div style="font-family:var(--font-reading);font-size:14px;color:var(--ink-2);margin-bottom:8px"><strong>Part 2 Cue Card：</strong>${esc(topic.steps[2].q)}</div>
              <div style="font-size:12px;color:var(--ink-3)">💡 点击右上角「开始 Part 1→2→3 连续模考」进入对话。答太短（&lt;22词）或缺乏理由时，考官会自动追问 Why / Example，帮你打破背稿习惯！</div>
            </div>
          `}

          ${sState.active ? `
            <div class="field">
              <label>你的回答（推荐点「🔴 录音并评发音/流利度」直连 Azure 音素评分，也支持 <code>Win + H</code> / 打字）</label>
              <textarea id="spInput" placeholder="点击下方录音按钮开口说英文，停止后自动转写并出逐词发音热力图...">${esc(sState.inputDraft)}</textarea>
            </div>
            ${renderPronunciationCard(sState.lastPron, sState.lastAudioUrl)}
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px">
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="btn sm ${sState.wavRecording?'danger':'amber'}" id="btnWavPron">${sState.wavRecording ? '⏹ 停止录音并直听评分' : '🔴 录音并评分（Gemini 直听 / Azure）'}</button>
                <button class="btn sm ${sState.recognizing?'accent':''}" id="btnVoiceRecog">${sState.recognizing ? '⏹ 停止' : '🎙️ 浏览器语音'}</button>
                <button class="btn sm" id="btnReplayQ">🔊 真人考官重读</button>
              </div>
              <button class="btn dark-cta" id="btnSendSpeak" style="height:38px;font-size:13px">提交回答并继续 →</button>
            </div>
          ` : (latestSession && sState.pairs.length ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button class="btn amber" id="btnGradeSpeak">✨ 用 DeepSeek 生成证据化口语报告</button>
              <button class="btn" id="btnCopySpeakPrompt">📋 一键复制转写 + 考官 Prompt（免费粘贴外部 AI）</button>
            </div>
            <div id="spReportHost">${renderSpeakingReport(sState.lastReport)}</div>
          ` : '')}
        </div>
      `;

      document.getElementById('spTopicSel')?.addEventListener('change', e => { sState.topicId = e.target.value; });
      document.getElementById('btnStartMock')?.addEventListener('click', startMock);
      document.getElementById('btnEndMock')?.addEventListener('click', () => { stopMockTimer(); sState.active = false; renderSpeaking(); });
      document.getElementById('btnP2SpeakTimer')?.addEventListener('click', () => startMockTimer(120, 'Part 2 陈述'));
      document.getElementById('spInput')?.addEventListener('input', e => { sState.inputDraft = e.target.value; });
      document.getElementById('btnSendSpeak')?.addEventListener('click', submitUserTurn);
      document.getElementById('btnReplayQ')?.addEventListener('click', () => {
        const lastEx = [...sState.messages].reverse().find(m => m.role === 'examiner');
        if(lastEx) speakExaminer(lastEx.text);
      });
      document.getElementById('btnWavPron')?.addEventListener('click', async () => {
        if(!sState.wavRecording){
          try{
            await App.Recorder.start();
            sState.wavRecording = true;
            sState.lastPron = null;
            renderSpeaking();
            App.toast('🎙️ 正在录制 16kHz 高清语音，说完请点「停止录音并评分」');
          }catch(err){
            App.toast('麦克风权限获取失败：' + err.message);
          }
        }else{
          const btn = document.getElementById('btnWavPron');
          if(btn){ btn.disabled = true; btn.textContent = '⏳ 正在分析音素与流利度...'; }
          const wavBlob = await App.Recorder.stop();
          sState.wavRecording = false;
          if(wavBlob){
            if(sState.lastAudioUrl) URL.revokeObjectURL(sState.lastAudioUrl);
            sState.lastAudioUrl = URL.createObjectURL(wavBlob);
            try{
              const lastEx = [...sState.messages].reverse().find(m => m.role === 'examiner');
              const res = await App.Cloud.assessPronunciation(wavBlob, lastEx ? lastEx.text : '');
              if(res.mode === 'azure'){
                sState.lastPron = res;
                if(res.transcript) sState.inputDraft = res.transcript;
                App.toast(`✅ Azure 发音评估完成：准确度 ${res.accuracy} · 流利度 ${res.fluency} · 语调 ${res.prosody}`);
              }else if(res.mode === 'gemini'){
                sState.lastPron = res;
                if(res.transcript) sState.inputDraft = res.transcript;
                App.toast(`✅ Gemini 原生直听评分完成：估算 Band ${res.overall_band || '—'}`);
              }else{
                sState.lastPron = null;
                if(res.transcript) sState.inputDraft = res.transcript;
                App.toast(`✅ 免费云端 Whisper 转写完成（${res.wordCount || 0} 词），点右侧提交给考官！`);
              }
            }catch(err){
              App.toast(err.message);
            }
          }
          renderSpeaking();
        }
      });
      document.getElementById('btnVoiceRecog')?.addEventListener('click', () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if(!SR){ App.toast('当前浏览器不支持原生语音识别，请直接按键盘 Win + H 语音输入！'); return; }
        if(sState.recognizing && sState.recogObj){
          sState.recogObj.stop(); sState.recognizing = false; renderSpeaking(); return;
        }
        const rec = new SR();
        rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = false;
        rec.onresult = ev => {
          for(let i = ev.resultIndex; i < ev.results.length; i++){
            if(ev.results[i].isFinal){
              sState.inputDraft = (sState.inputDraft + ' ' + ev.results[i][0].transcript).trim();
              const ta = document.getElementById('spInput');
              if(ta) ta.value = sState.inputDraft;
            }
          }
        };
        rec.onerror = () => { sState.recognizing = false; App.toast('语音识别受限，推荐用 Windows 自带 Win + H'); renderSpeaking(); };
        rec.onend = () => { sState.recognizing = false; renderSpeaking(); };
        sState.recogObj = rec; sState.recognizing = true; rec.start(); renderSpeaking();
      });

      document.getElementById('btnCopySpeakPrompt')?.addEventListener('click', () => {
        const lines = sState.pairs.map((p, i) => `Q${i+1} (${p.part}): ${p.q}\nMy Answer: ${p.a}`).join('\n\n');
        App.copyText(`请作为资深雅思考官，忽略语音转写的标点小错，按 FC/LR/GRA 评估我的口语模考表现，必须引用我的原话作为证据，并给 3 句更地道的 Band 7.5+ 口语升级：\n\n话题：${topic.title}\n\n${lines}`, '已复制完整口语转写与考官 Prompt');
      });

      document.getElementById('btnGradeSpeak')?.addEventListener('click', async () => {
        if(!App.Store.getApiKey()){ App.openApiModal(); App.toast('请先填 DeepSeek Key（或点右侧免费复制给外部 AI）'); return; }
        const btn = document.getElementById('btnGradeSpeak');
        btn.disabled = true; btn.textContent = '⏳ 生成证据化报告中...';
        try{
          const rep = await App.AI.gradeSpeaking(topic.title, sState.pairs);
          sState.lastReport = rep;
          if(st.speakingHistory[0]) st.speakingHistory[0].report = rep;
          App.Store.save();
          renderSpeaking();
          App.toast('口语报告已生成并归档');
        }catch(err){ App.toast('生成失败：' + err.message); }
        finally{ btn.disabled = false; btn.textContent = '✨ 用 DeepSeek 生成证据化口语报告'; }
      });

      const cs = document.getElementById('spChatStream');
      if(cs) cs.scrollTop = cs.scrollHeight;
    }

    else if(sState.tab === 'history'){
      body.innerHTML = st.speakingHistory.length ? st.speakingHistory.map(h => `
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <div>
              <strong>${esc(h.topic)}</strong>
              <span class="tag speaking" style="margin-left:6px">${(h.pairs||[]).length} 轮问答</span>
              ${h.report?.overall_band ? `<span class="tag green">Band ${esc(h.report.overall_band)}</span>` : ''}
            </div>
            <span style="font-size:12px;color:var(--ink-3)">${new Date(h.date).toLocaleString()}</span>
          </div>
          ${(h.pairs||[]).map((p,i) => `
            <div style="padding:8px 10px;background:var(--ground);border-radius:6px;margin-bottom:6px;font-size:13px">
              <div style="color:var(--ink-3);font-size:12px"><strong>Q${i+1} (${esc(p.part)}):</strong> ${esc(p.q)}</div>
              <div style="font-family:var(--font-reading);margin-top:2px">${esc(p.a)}</div>
            </div>
          `).join('')}
          ${h.report ? renderSpeakingReport(h.report) : ''}
        </div>
      `).join('') : '<div class="empty">还没有口语模考记录，完成一次 Part 1→2→3 连续模考后会自动存档在这里。</div>';
    }

    else if(sState.tab === 'vault'){
      const q = sState.tplSearch.trim().toLowerCase();
      const list = st.templates.filter(t => {
        if(sState.tplCat !== 'ALL' && t.cat !== sState.tplCat) return false;
        if(q && !`${t.name} ${t.source} ${t.bone} ${t.use} ${t.egEn}`.toLowerCase().includes(q)) return false;
        return true;
      });
      body.innerHTML = `
        <div class="panel" style="padding:12px 14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <input class="q-input" id="spTplSearch" placeholder="搜索 26 个白猫骨架、英文壳或场景..." value="${esc(sState.tplSearch)}" style="max-width:340px;font-family:var(--font-ui)">
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            ${['ALL','A','B','C','D','E','F'].map(c => `<button class="btn sm ${sState.tplCat===c?'accent':''}" data-spcat="${c}">${c==='ALL'?'全部':c+' 类'}</button>`).join('')}
          </div>
        </div>
        <div class="grid-2">
          ${list.map(t => `
            <div class="panel" style="padding:16px;margin-bottom:0;border-left:${t.mastery===2?'3px solid var(--accent)':'1px solid var(--line)'}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <div><strong>${esc(t.name)}</strong> <span class="tag">${esc(t.source)}</span></div>
                <div style="display:flex;gap:4px">
                  <button class="btn sm" data-copy-bone="${esc(t.uid)}">📋 复制</button>
                  <button class="btn sm ${t.mastery===2?'accent':''}" data-toggle-m="${esc(t.uid)}">${t.mastery===2?'✓ 已掌握':'标掌握'}</button>
                </div>
              </div>
              <div class="bone" style="margin-bottom:8px">${esc(t.bone).replace(/_{2,}/g, '<span class="blank-slot">____</span>')}</div>
              <div style="font-size:12.5px;color:var(--ink-3);margin-bottom:6px">适用：${esc(t.use)}</div>
              <div style="font-family:var(--font-reading);font-size:13.5px;color:var(--ink)">${esc(t.egEn)}</div>
            </div>
          `).join('')}
        </div>
      `;
      document.getElementById('spTplSearch').addEventListener('input', e => { sState.tplSearch = e.target.value; renderSpeaking(); });
      body.querySelectorAll('[data-spcat]').forEach(b => b.addEventListener('click', () => { sState.tplCat = b.dataset.spcat; renderSpeaking(); }));
      body.querySelectorAll('[data-copy-bone]').forEach(b => b.addEventListener('click', () => {
        const t = st.templates.find(x => x.uid === b.dataset.copyBone);
        if(t) App.copyText(t.bone, '已复制英文骨架');
      }));
      body.querySelectorAll('[data-toggle-m]').forEach(b => b.addEventListener('click', () => {
        const t = st.templates.find(x => x.uid === b.dataset.toggleM);
        if(t){ t.mastery = t.mastery === 2 ? 0 : 2; App.Store.save(); renderSpeaking(); }
      }));
    }

    else if(sState.tab === 'days'){
      const set = new Set(st.days);
      body.innerHTML = `
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div><h3 style="font-size:16px">30 天每日开口打卡墙</h3><div style="font-size:12.5px;color:var(--ink-3)">点击格子标记当天完成（10分钟输入 + 5分钟出声）</div></div>
            <span class="tag green">已完成 ${set.size} / 30 天</span>
          </div>
          <div class="day-grid">
            ${Array.from({length:30}, (_,i) => {
              const d = i + 1;
              const done = set.has(d);
              const cyc = d <= 27 ? ['精读','复盘','拼装'][(d-1)%3] : '模考';
              return `<button class="day-cell ${done?'done':''}" data-day="${d}"><span>D${d}</span><small>${done?'✓':cyc}</small></button>`;
            }).join('')}
          </div>
        </div>
      `;
      body.querySelectorAll('[data-day]').forEach(c => c.addEventListener('click', () => {
        const d = Number(c.dataset.day);
        const idx = st.days.indexOf(d);
        if(idx >= 0) st.days.splice(idx, 1); else st.days.push(d);
        st.days.sort((a,b) => a - b);
        App.Store.save(); renderSpeaking();
      }));
    }
  }

  App.renderSpeaking = renderSpeaking;
})(window.IeltsApp);
