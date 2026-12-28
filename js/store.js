/* Unified LocalStorage Store (ielts_studio_v3) with lossless migration from v1/v2 */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const KEY_V3 = 'ielts_studio_v3';
  const KEY_V2 = 'ielts_studio_v2';
  const KEY_V1 = 'ielts_baimao_vault_v1';
  const THEME_KEY = 'ielts_baimao_theme';
  const API_KEY_STORAGE = 'ielts_deepseek_key';

  function clone(o){ return JSON.parse(JSON.stringify(o)); }

  function defaultExamDate(){
    const d = new Date(Date.now() + 45 * 86400000);
    return d.toISOString().slice(0, 10);
  }

  function createDefaultState(){
    return {
      version: 3,
      goal: { targetBand: 7.0, examDate: defaultExamDate(), weeklyTarget: 5 },
      templates: clone(App.DEFAULT_TEMPLATES),
      answers: clone(App.DEFAULT_ANSWERS),
      days: [],
      attempts: [],          // Reading & Listening history
      mistakes: [],          // 3-color mistakes (red/blue/green)
      vocab: clone(App.DEFAULT_VOCAB).map(v => ({ ...v, nextReview: 0, createdAt: Date.now() })),
      drafts: [],            // Writing history + optional DeepSeek 4-criterion report
      speakingHistory: [],   // Speaking Part 1->2->3 mock sessions + drilling transcripts + report
      tutorNotes: [],        // Saved AI Personal Tutor weekly diagnoses
      highlights: {}         // Reading passage highlights persisted per setId: { [setId]: [{pid, text, cls}] }
    };
  }

  function loadState(){
    try{
      const def = createDefaultState();
      const rawV3 = localStorage.getItem(KEY_V3);
      if(rawV3){
        const p = JSON.parse(rawV3);
        return {
          ...def,
          ...p,
          goal: { ...def.goal, ...(p.goal || {}) },
          templates: Array.isArray(p.templates) ? p.templates : def.templates,
          answers: Array.isArray(p.answers) ? p.answers : def.answers,
          days: Array.isArray(p.days) ? p.days : [],
          attempts: Array.isArray(p.attempts) ? p.attempts : [],
          mistakes: Array.isArray(p.mistakes) ? p.mistakes : [],
          vocab: Array.isArray(p.vocab) ? p.vocab : def.vocab,
          drafts: Array.isArray(p.drafts) ? p.drafts : [],
          speakingHistory: Array.isArray(p.speakingHistory) ? p.speakingHistory : [],
          tutorNotes: Array.isArray(p.tutorNotes) ? p.tutorNotes : [],
          highlights: (p.highlights && typeof p.highlights === 'object') ? p.highlights : {}
        };
      }
      // Migrate from v2 or v1 losslessly
      const rawPrev = localStorage.getItem(KEY_V2) || localStorage.getItem(KEY_V1);
      if(rawPrev){
        const prev = JSON.parse(rawPrev);
        if(Array.isArray(prev.templates)) def.templates = prev.templates;
        if(Array.isArray(prev.answers)) def.answers = prev.answers;
        if(Array.isArray(prev.days)) def.days = prev.days;
        if(Array.isArray(prev.attempts)) def.attempts = prev.attempts;
        if(Array.isArray(prev.mistakes)) def.mistakes = prev.mistakes;
        if(Array.isArray(prev.vocab)) def.vocab = prev.vocab;
        if(Array.isArray(prev.drafts)) def.drafts = prev.drafts;
        localStorage.setItem(KEY_V3, JSON.stringify(def));
      }
      return def;
    }catch(e){
      return createDefaultState();
    }
  }

  const Store = {
    state: loadState(),
    listeners: [],
    subscribe(fn){ this.listeners.push(fn); },
    notify(){ this.listeners.forEach(fn => { try{ fn(this.state); }catch(e){} }); },
    save(){
      try{ localStorage.setItem(KEY_V3, JSON.stringify(this.state)); }
      catch(e){ App.toast && App.toast('本地存储已满，请先导出 JSON 备份'); }
      this.notify();
    },
    reset(){ this.state = createDefaultState(); this.save(); },
    uid(prefix){ return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,6); },
    getApiKey(){ return localStorage.getItem(API_KEY_STORAGE) || ''; },
    setApiKey(k){
      if(k && k.trim()) localStorage.setItem(API_KEY_STORAGE, k.trim());
      else localStorage.removeItem(API_KEY_STORAGE);
    },
    getTheme(){ return localStorage.getItem(THEME_KEY) || 'light'; },
    setTheme(t){ localStorage.setItem(THEME_KEY, t); },
    addMistake(item){
      const ex = this.state.mistakes.find(m => m.setTitle === item.setTitle && m.qNum === item.qNum && !m.mastered);
      if(ex){ ex.userAns = item.userAns; ex.date = item.date; }
      else{ this.state.mistakes.unshift({ id: this.uid('m'), color: 'blue', note: '', mastered: false, ...item }); }
    },
    addVocab(word, meaning, context, tag){
      const w = (word || '').trim();
      if(!w) return false;
      const ex = this.state.vocab.find(v => v.word.toLowerCase() === w.toLowerCase());
      if(ex){
        if(context && !ex.context.includes(context)) ex.context = context;
        this.save();
        return 'updated';
      }
      this.state.vocab.unshift({
        id: this.uid('v'), word: w,
        meaning: (meaning || '待补充释义').trim(),
        context: (context || '').trim(),
        tag: tag || '划词收藏', level: 0, nextReview: 0, createdAt: Date.now()
      });
      this.save();
      return 'added';
    }
  };

  App.Store = Store;
})(window.IeltsApp);
