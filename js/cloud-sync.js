/* Cloud Sync (Supabase via Cloudflare Worker) + Azure Neural TTS & Pronunciation Assessment Client */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const PASSCODE_KEY = 'ielts_studio_passcode';
  const AZ_KEY_STORAGE = 'ielts_azure_key';
  const AZ_REGION_STORAGE = 'ielts_azure_region';

  let pushTimer = null;
  let health = { ok: false, features: { supabase: false, deepseek: false, azure: false, passcodeRequired: false } };

  const Cloud = {
    getPasscode(){ return localStorage.getItem(PASSCODE_KEY) || ''; },
    setPasscode(p){
      if(p && p.trim()) localStorage.setItem(PASSCODE_KEY, p.trim());
      else localStorage.removeItem(PASSCODE_KEY);
    },
    getAzureKey(){ return localStorage.getItem(AZ_KEY_STORAGE) || ''; },
    getAzureRegion(){ return localStorage.getItem(AZ_REGION_STORAGE) || 'eastasia'; },
    setAzure(key, region){
      if(key && key.trim()) localStorage.setItem(AZ_KEY_STORAGE, key.trim());
      else localStorage.removeItem(AZ_KEY_STORAGE);
      if(region && region.trim()) localStorage.setItem(AZ_REGION_STORAGE, region.trim());
    },
    headers(extra = {}){
      const h = { ...extra };
      if(this.getPasscode()) h['X-Studio-Passcode'] = this.getPasscode();
      if(App.Store.getApiKey()) h['X-DeepSeek-Key'] = App.Store.getApiKey();
      if(this.getAzureKey()) h['X-Azure-Key'] = this.getAzureKey();
      if(this.getAzureRegion()) h['X-Azure-Region'] = this.getAzureRegion();
      return h;
    },
    getHealth(){ return health; },
    async checkHealth(){
      try{
        const res = await fetch('/api/health');
        if(res.ok && res.headers.get('content-type')?.includes('application/json')){
          health = await res.json();
        }
      }catch(e){
        health = { ok: false, features: { supabase: false, deepseek: false, azure: false, passcodeRequired: false } };
      }
      this.updateCloudBadge();
      return health;
    },
    updateCloudBadge(){
      const el = document.getElementById('btnCloud');
      if(!el) return;
      if(!health.ok){
        el.textContent = '☁️ 本地模式';
        return;
      }
      el.textContent = this.getPasscode() ? '☁️ 已连接云端' : '☁️ 云同步/口令';
    },
    async pull(){
      if(!health.ok || !health.features?.supabase) return { skipped: true };
      const res = await fetch('/api/sync/pull', { headers: this.headers() });
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || '云拉取失败');
      if(data.found && data.state){
        App.Store.state = { ...App.Store.state, ...data.state, version: 3 };
        localStorage.setItem('ielts_studio_v3', JSON.stringify(App.Store.state));
        App.Store.notify();
        return { pulled: true, updatedAt: data.updated_at };
      }
      return { pulled: false };
    },
    async push(){
      if(!health.ok || !health.features?.supabase || !this.getPasscode()) return;
      const res = await fetch('/api/sync/push', {
        method: 'POST',
        headers: this.headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ state: App.Store.state })
      });
      if(!res.ok){
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || '云同步失败');
      }
      return res.json();
    },
    schedulePush(){
      if(!health.ok || !health.features?.supabase || !this.getPasscode()) return;
      clearTimeout(pushTimer);
      pushTimer = setTimeout(() => {
        this.push().catch(() => {});
      }, 2200);
    },
    async speakExaminerReal(text, voice = 'en-GB-SoniaNeural'){
      if(health.ok && (health.features?.azure || health.features?.workersAI || this.getAzureKey())){
        try{
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: this.headers({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ text, voice })
          });
          if(res.ok && res.headers.get('content-type')?.includes('audio/')){
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const audio = new Audio(url);
            audio.onended = () => URL.revokeObjectURL(url);
            await audio.play();
            return res.headers.get('X-TTS-Provider') || 'cloud';
          }
        }catch(e){}
      }
      // Graceful fallback to browser en-GB speechSynthesis
      if(window.speechSynthesis){
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const uk = voices.find(v => /en-GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
        if(uk) u.voice = uk;
        u.lang = uk ? uk.lang : 'en-GB';
        u.rate = 0.98;
        window.speechSynthesis.speak(u);
      }
      return 'browser';
    },
    async transcribeFree(wavBlob){
      if(!health.ok) throw new Error('当前非 Cloudflare 云端环境');
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: this.headers({ 'Content-Type': 'audio/wav' }),
        body: wavBlob
      });
      const data = await res.json();
      if(!res.ok) throw new Error(data.message || data.error || '免费云端转写失败');
      return data;
    },
    async assessPronunciation(wavBlob, referenceText = ''){
      if(!health.ok) throw new Error('当前非 Cloudflare 云端环境，无法调用发音评估接口');
      // 1. Azure phoneme-level pronunciation (if configured)
      if(health.features?.azure || this.getAzureKey()){
        const res = await fetch('/api/pronunciation', {
          method: 'POST',
          headers: this.headers({
            'Content-Type': 'audio/wav',
            'X-Reference-Text': encodeURIComponent(referenceText || '')
          }),
          body: wavBlob
        });
        const data = await res.json();
        if(res.ok) return { mode: 'azure', ...data };
      }
      // 2. Gemini native multimodal audio listening (fluency, prosody, pronunciation issues, grammar!)
      if(health.features?.gemini){
        const res = await fetch('/api/gemini-speaking', {
          method: 'POST',
          headers: this.headers({
            'Content-Type': 'audio/wav',
            'X-Reference-Text': encodeURIComponent(referenceText || '')
          }),
          body: wavBlob
        });
        const data = await res.json();
        if(res.ok) return { mode: 'gemini', ...data };
        throw new Error(data.message || data.error || 'Gemini 音频评估失败');
      }
      // 3. Free Cloudflare Workers AI Whisper Large V3 Turbo fallback
      if(health.features?.workersAI){
        const stt = await this.transcribeFree(wavBlob);
        return { mode: 'workers-ai', transcript: stt.transcript, wordCount: stt.wordCount, provider: stt.provider };
      }
      throw new Error('未检测到可用的语音识别服务，请配置 Gemini / Azure Key 或开启 Workers AI');
    }
  };

  App.Cloud = Cloud;
})(window.IeltsApp);
