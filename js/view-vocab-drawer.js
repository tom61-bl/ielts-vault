/* BurningVocab-Style Bottom-Left Floating Vocab Drawer:
   - List + Add/Delete + Pronunciation 🔊
   - SRS Flip Flashcards (Again / Hard / Mastered)
   - Listening Spelling Dictation (with char-by-char diff highlight!)
*/
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const esc = s => App.esc(s);

  const vState = {
    open: false,
    tab: 'list',
    search: '',
    cardIdx: 0,
    flipped: false,
    dictIdx: 0,
    dictInput: '',
    dictFeedback: null
  };

  function speakWord(w){
    try{
      if(!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(w);
      u.lang = 'en-GB'; u.rate = 0.92;
      window.speechSynthesis.speak(u);
    }catch(e){}
  }

  function updateFabCount(){
    const el = document.getElementById('vocabFabCount');
    if(el) el.textContent = App.Store.state.vocab.length;
  }

  function openDrawer(tab){
    if(tab) vState.tab = tab;
    vState.open = true;
    document.getElementById('vocabBackdrop').classList.add('open');
    document.getElementById('vocabDrawer').classList.add('open');
    renderDrawer();
  }

  function closeDrawer(){
    vState.open = false;
    document.getElementById('vocabBackdrop').classList.remove('open');
    document.getElementById('vocabDrawer').classList.remove('open');
  }

  function renderDrawer(){
    updateFabCount();
    const body = document.getElementById('vocabDrawerBody');
    if(!body) return;
    const vocab = App.Store.state.vocab;

    body.innerHTML = `
      <div class="subtabs" style="width:100%;justify-content:space-between">
        <button class="subtab ${vState.tab==='list'?'active':''}" data-vtab="list">词表 (${vocab.length})</button>
        <button class="subtab ${vState.tab==='flash'?'active':''}" data-vtab="flash">SRS 闪卡</button>
        <button class="subtab ${vState.tab==='dict'?'active':''}" data-vtab="dict">拼写听写</button>
      </div>
      <div id="vocabInner"></div>
    `;

    body.querySelectorAll('[data-vtab]').forEach(b => b.addEventListener('click', () => {
      vState.tab = b.dataset.vtab;
      vState.flipped = false;
      vState.dictFeedback = null;
      renderDrawer();
    }));

    const inner = document.getElementById('vocabInner');

    if(vState.tab === 'list'){
      const q = vState.search.trim().toLowerCase();
      const list = vocab.filter(v => !q || `${v.word} ${v.meaning} ${v.context} ${v.tag}`.toLowerCase().includes(q));
      inner.innerHTML = `
        <div style="display:flex;gap:6px;margin-bottom:10px">
          <input class="q-input" id="vSearchInp" placeholder="搜索生词或同义替换..." value="${esc(vState.search)}" style="font-family:var(--font-ui)">
          <button class="btn sm accent" id="btnQuickAddV">+ 加词</button>
        </div>
        <div id="vAddForm" style="display:none;padding:10px;background:var(--ground);border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
          <input class="q-input" id="vNewWord" placeholder="英文单词/搭配 *" style="margin-bottom:6px">
          <input class="q-input" id="vNewMean" placeholder="中文释义 / 同义替换" style="margin-bottom:6px;font-family:var(--font-ui)">
          <input class="q-input" id="vNewCtx" placeholder="原句语境（可选）" style="margin-bottom:6px;font-family:var(--font-ui)">
          <button class="btn sm accent" id="btnSaveNewV">保存生词</button>
        </div>
        ${list.map(v => `
          <div style="padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--ground);margin-bottom:8px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <div>
                <strong style="font-family:var(--font-reading);font-size:15px">${esc(v.word)}</strong>
                <span class="tag" style="margin-left:6px">${esc(v.tag)}</span>
              </div>
              <div style="display:flex;gap:4px">
                <button class="btn sm" data-vspeak="${esc(v.word)}">🔊</button>
                <button class="btn sm danger" data-vdel="${esc(v.id)}">✕</button>
              </div>
            </div>
            <div style="font-size:13px;color:var(--accent);margin-top:3px">${esc(v.meaning)}</div>
            ${v.context ? `<div style="font-family:var(--font-reading);font-size:12px;color:var(--ink-3);margin-top:3px;font-style:italic">${esc(v.context)}</div>` : ''}
          </div>
        `).join('')}
      `;
      document.getElementById('vSearchInp').addEventListener('input', e => { vState.search = e.target.value; renderDrawer(); });
      document.getElementById('btnQuickAddV').addEventListener('click', () => {
        const f = document.getElementById('vAddForm');
        f.style.display = f.style.display === 'none' ? 'block' : 'none';
      });
      document.getElementById('btnSaveNewV').addEventListener('click', () => {
        const w = document.getElementById('vNewWord').value.trim();
        if(!w) return;
        App.Store.addVocab(w, document.getElementById('vNewMean').value, document.getElementById('vNewCtx').value, '手动添加');
        renderDrawer(); App.toast('已收入生词本');
      });
      inner.querySelectorAll('[data-vspeak]').forEach(b => b.addEventListener('click', () => speakWord(b.dataset.vspeak)));
      inner.querySelectorAll('[data-vdel]').forEach(b => b.addEventListener('click', () => {
        App.Store.state.vocab = App.Store.state.vocab.filter(x => x.id !== b.dataset.vdel);
        App.Store.save(); renderDrawer();
      }));
    }

    else if(vState.tab === 'flash'){
      if(!vocab.length){ inner.innerHTML = '<div class="empty">生词本为空</div>'; return; }
      const item = vocab[vState.cardIdx % vocab.length];
      inner.innerHTML = `
        <div style="font-size:12px;color:var(--ink-3);display:flex;justify-content:space-between">
          <span>卡片 ${(vState.cardIdx % vocab.length) + 1} / ${vocab.length}</span>
          <span>掌握等级：Lv.${item.level || 0}</span>
        </div>
        <div class="flashcard" id="vFlashCard">
          <span class="tag">${esc(item.tag)}</span>
          <div class="word">${esc(item.word)}</div>
          ${item.context ? `<div class="ctx">“${esc(item.context)}”</div>` : ''}
          ${vState.flipped
            ? `<div class="meaning">${esc(item.meaning)}</div>`
            : `<div style="font-size:12px;color:var(--ink-3)">点击卡片翻转看释义</div>`}
        </div>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
          <button class="btn sm" id="btnFlashSpeak">🔊 发音</button>
          <button class="btn sm danger" data-srs="0">生疏（重来）</button>
          <button class="btn sm" data-srs="1">模糊（+1天）</button>
          <button class="btn sm accent" data-srs="2">已掌握（+3天）</button>
        </div>
      `;
      document.getElementById('vFlashCard').addEventListener('click', () => { vState.flipped = !vState.flipped; renderDrawer(); });
      document.getElementById('btnFlashSpeak').addEventListener('click', () => speakWord(item.word));
      inner.querySelectorAll('[data-srs]').forEach(b => b.addEventListener('click', () => {
        const s = Number(b.dataset.srs);
        const days = s === 0 ? 0 : (s === 1 ? 1 : 3);
        item.level = s === 0 ? 0 : Math.min(3, (item.level || 0) + 1);
        item.nextReview = Date.now() + days * 86400000;
        App.Store.save();
        vState.cardIdx++; vState.flipped = false; renderDrawer();
      }));
    }

    else if(vState.tab === 'dict'){
      const spellPool = vocab.filter(v => !v.word.includes(' ')) ;
      const pool = spellPool.length ? spellPool : vocab;
      if(!pool.length){ inner.innerHTML = '<div class="empty">暂无单词</div>'; return; }
      const item = pool[vState.dictIdx % pool.length];
      inner.innerHTML = `
        <div class="panel" style="padding:16px;text-align:center">
          <div class="tag listening" style="margin-bottom:8px">听力拼写默写 · ${(vState.dictIdx % pool.length)+1}/${pool.length}</div>
          <div style="font-size:15px;font-weight:700;margin-bottom:10px">${esc(item.meaning)}</div>
          <button class="btn amber" id="btnDictSpeak" style="margin-bottom:12px">🔊 播放英文发音</button>
          <input class="q-input" id="vDictInput" placeholder="盲拼输入英文，按 Enter 校验..." value="${esc(vState.dictInput)}" style="text-align:center;font-size:15px;height:40px">
          <div style="display:flex;justify-content:center;gap:8px;margin-top:10px">
            <button class="btn sm accent" id="btnDictCheck">校验拼写</button>
            <button class="btn sm" id="btnDictNext">下一词 →</button>
          </div>
          ${vState.dictFeedback ? `<div style="margin-top:12px;font-size:14px">${vState.dictFeedback}</div>` : ''}
        </div>
      `;
      document.getElementById('btnDictSpeak').addEventListener('click', () => speakWord(item.word));
      const inp = document.getElementById('vDictInput');
      inp.focus();
      const doCheck = () => {
        const val = inp.value.trim();
        vState.dictInput = val;
        if(val.toLowerCase() === item.word.toLowerCase()){
          vState.dictFeedback = `<span style="color:var(--accent);font-weight:700">✅ 完全正确！${esc(item.word)}</span>`;
        }else{
          // Char-by-char diff highlight
          let diffHtml = '';
          const target = item.word;
          for(let i = 0; i < Math.max(target.length, val.length); i++){
            const tc = target[i] || '';
            const uc = val[i] || '';
            if(tc.toLowerCase() === uc.toLowerCase()) diffHtml += `<span style="color:var(--accent)">${esc(tc)}</span>`;
            else diffHtml += `<span style="color:var(--danger);text-decoration:underline;font-weight:700">${esc(tc || '·')}</span>`;
          }
          vState.dictFeedback = `<div>❌ 正确拼写：<span style="font-family:var(--font-mono);font-size:16px">${diffHtml}</span></div>`;
        }
        renderDrawer();
      };
      document.getElementById('btnDictCheck').addEventListener('click', doCheck);
      inp.addEventListener('keydown', e => { if(e.key === 'Enter') doCheck(); });
      document.getElementById('btnDictNext').addEventListener('click', () => {
        vState.dictIdx++; vState.dictInput = ''; vState.dictFeedback = null; renderDrawer();
        speakWord(pool[vState.dictIdx % pool.length].word);
      });
    }
  }

  App.VocabDrawer = { open: openDrawer, close: closeDrawer, updateFabCount };
})(window.IeltsApp);
