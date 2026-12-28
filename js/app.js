/* App Shell: Router, Selection Popover (Highlight + Add to Vocab), DeepSeek BYOK Modal, Data Backup, Theme */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  let currentView = 'tutor';
  let selContext = { word: '', sentence: '', range: null };

  App.esc = function(str){
    return String(str == null ? '' : str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  };

  let toastTimer = null;
  App.toast = function(msg){
    const el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  };

  App.copyText = async function(text, msg = '已复制到剪贴板'){
    try{
      await navigator.clipboard.writeText(text);
      App.toast(msg);
    }catch{
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      App.toast(msg);
    }
  };

  /* ---------- Navigation (5 Minimal Topbar Tabs) ---------- */
  App.navigate = function(view){
    if(currentView === 'listening' && view !== 'listening' && App.stopListeningTTS){
      App.stopListeningTTS();
    }
    if(view !== 'reading' && view !== 'listening' && App.clearBottomDock){
      App.clearBottomDock();
    }
    currentView = view;
    hideSelPop();
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    if(view === 'tutor') App.renderTutor();
    if(view === 'listening') App.renderListening();
    if(view === 'reading') App.renderReading();
    if(view === 'writing') App.renderWriting();
    if(view === 'speaking') App.renderSpeaking();
    App.VocabDrawer.updateFabCount();
  };

  /* ---------- BurningVocab-Style Selection Popover ---------- */
  function hideSelPop(){
    const pop = document.getElementById('selPop');
    if(pop) pop.classList.remove('show');
    selContext = { word: '', sentence: '', range: null };
  }

  function extractSentence(fullText, word){
    const sents = String(fullText || '').split(/(?<=[.!?])\s+/);
    const match = sents.find(s => s.toLowerCase().includes(word.toLowerCase()));
    return (match || fullText || '').trim().slice(0, 220);
  }

  App.attachSelectionPopover = function(container){
    if(!container) return;
    container.addEventListener('mouseup', () => {
      const sel = window.getSelection();
      if(!sel || sel.isCollapsed) { hideSelPop(); return; }
      const word = sel.toString().trim();
      if(!word || word.length > 80) { hideSelPop(); return; }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if(!rect.width) { hideSelPop(); return; }

      const parentPara = range.commonAncestorContainer.nodeType === 3
        ? range.commonAncestorContainer.parentElement
        : range.commonAncestorContainer;
      const sentence = extractSentence(parentPara ? parentPara.innerText : '', word);
      selContext = { word, sentence, range: range.cloneRange() };

      const pop = document.getElementById('selPop');
      const left = Math.max(12, Math.min(window.innerWidth - 260, rect.left + rect.width / 2 - 110));
      const top = Math.max(12, rect.top - 46);
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
      pop.classList.add('show');
    });

    // Click existing <mark> to remove highlight
    container.addEventListener('click', e => {
      if(e.target.tagName === 'MARK' && e.target.classList.contains('user-hl')){
        const text = document.createTextNode(e.target.textContent);
        e.target.replaceWith(text);
        if(App.onHighlightChanged) App.onHighlightChanged();
      }
    });
  };

  /* ---------- Modals ---------- */
  function openModal(id){ document.getElementById(id)?.classList.add('open'); }
  function closeModal(id){ document.getElementById(id)?.classList.remove('open'); }

  App.openApiModal = function(){
    const inp = document.getElementById('apiKeyInput');
    if(inp) inp.value = App.Store.getApiKey();
    const pc = document.getElementById('passcodeInput');
    if(pc) pc.value = App.Cloud.getPasscode();
    const ak = document.getElementById('azureKeyInput');
    if(ak) ak.value = App.Cloud.getAzureKey();
    const ar = document.getElementById('azureRegionInput');
    if(ar) ar.value = App.Cloud.getAzureRegion();

    const h = App.Cloud.getHealth();
    const stEl = document.getElementById('cloudStatusBox');
    if(stEl){
      stEl.innerHTML = h.ok
        ? `Cloudflare 边缘后端：<strong style="color:var(--accent)">● 在线</strong> ｜ Supabase 数据库：<strong>${h.features.supabase?'● 已连接':'○ 未配置'}</strong> ｜ Azure 语音：<strong>${(h.features.azure||App.Cloud.getAzureKey())?'● 就绪':'○ 待填Key'}</strong> ｜ DeepSeek：<strong>${(h.features.deepseek||App.Store.getApiKey())?'● 就绪':'○ 待填Key'}</strong>`
        : `当前为纯静态模式（本地 / GitHub Pages）。部署到 Cloudflare Workers 后将自动激活 Supabase 云同步与 Azure 真人语音评分。`;
    }
    openModal('modalApi');
  };

  function openDataModal(){
    const st = App.Store.state;
    document.getElementById('dataSummary').innerHTML =
      `阅读/听力刷题记录：${st.attempts.length} 次<br>` +
      `三色错题本：${st.mistakes.length} 道（未攻克 ${st.mistakes.filter(m=>!m.mastered).length}）<br>` +
      `写作历史草稿：${st.drafts.length} 篇 ｜ 口语模考：${st.speakingHistory.length} 次<br>` +
      `语境生词本：${st.vocab.length} 词 ｜ 口语打卡：${st.days.length}/30 天<br>` +
      `<span style="color:var(--accent)">🔒 安全说明：导出 JSON 备份绝不包含你的 DeepSeek API Key</span>`;
    openModal('modalData');
  }

  /* ---------- Theme ---------- */
  function applyTheme(t){
    if(t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    const btn = document.getElementById('btnTheme');
    if(btn) btn.textContent = t === 'dark' ? '☀️' : '🌓';
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(App.Store.getTheme());

    document.getElementById('brandHome').addEventListener('click', () => App.navigate('tutor'));
    document.getElementById('navTabs').addEventListener('click', e => {
      const btn = e.target.closest('.nav-tab');
      if(btn) App.navigate(btn.dataset.view);
    });

    document.getElementById('btnTheme').addEventListener('click', () => {
      const next = App.Store.getTheme() === 'dark' ? 'light' : 'dark';
      App.Store.setTheme(next); applyTheme(next);
    });
    document.getElementById('btnCloud').addEventListener('click', App.openApiModal);
    document.getElementById('btnData').addEventListener('click', openDataModal);

    // Vocab FAB & Drawer
    document.getElementById('vocabFab').addEventListener('click', () => App.VocabDrawer.open());
    document.getElementById('vocabBackdrop').addEventListener('click', () => App.VocabDrawer.close());
    document.getElementById('btnCloseVocab').addEventListener('click', () => App.VocabDrawer.close());

    // Selection Popover Actions
    document.getElementById('btnSelHl').addEventListener('click', () => {
      try{
        if(selContext.range){
          const mark = document.createElement('mark');
          const cls = App.currentHlClass || 'yellow';
          mark.className = 'user-hl ' + cls;
          selContext.range.surroundContents(mark);
          if(App.onHighlightCreated) App.onHighlightCreated(mark);
        }
      }catch(e){ App.toast('跨段落选区请分段高亮'); }
      window.getSelection()?.removeAllRanges();
      hideSelPop();
    });
    document.getElementById('btnSelVocab').addEventListener('click', () => {
      if(selContext.word){
        App.Store.addVocab(selContext.word, '待补充释义（来自阅读/听力划词）', selContext.sentence, '划词收藏');
        App.VocabDrawer.updateFabCount();
        App.toast(`已收入生词本：${selContext.word}`);
      }
      window.getSelection()?.removeAllRanges();
      hideSelPop();
    });
    document.getElementById('btnSelCopy').addEventListener('click', () => {
      if(selContext.word) App.copyText(selContext.word, '已复制选中词句');
      hideSelPop();
    });

    // Cloud Sync & Keys Modal
    document.getElementById('btnSaveApiKey').addEventListener('click', async () => {
      App.Cloud.setPasscode(document.getElementById('passcodeInput').value);
      App.Store.setApiKey(document.getElementById('apiKeyInput').value);
      App.Cloud.setAzure(document.getElementById('azureKeyInput').value, document.getElementById('azureRegionInput').value);
      App.Cloud.updateCloudBadge();
      closeModal('modalApi');
      App.toast('已保存口令与 API 配置（仅存本机浏览器）');
      if(App.Cloud.getHealth().ok && App.Cloud.getPasscode()){
        try{
          const r = await App.Cloud.pull();
          if(r.pulled){ App.navigate(currentView); App.toast('☁️ 已从 Supabase 云端同步最新进度'); }
          else{ await App.Cloud.push(); App.toast('☁️ 已将本地进度初始化同步至 Supabase'); }
        }catch(err){ App.toast('云同步提示：' + err.message); }
      }
    });
    document.getElementById('btnCloudPull').addEventListener('click', async () => {
      App.Cloud.setPasscode(document.getElementById('passcodeInput').value);
      try{
        const r = await App.Cloud.pull();
        if(r.pulled){ App.navigate(currentView); App.toast('☁️ 已拉取 Supabase 最新数据'); }
        else App.toast('云端暂无该口令的存档，可先点「推送到云端」');
      }catch(err){ App.toast(err.message); }
    });
    document.getElementById('btnCloudPush').addEventListener('click', async () => {
      App.Cloud.setPasscode(document.getElementById('passcodeInput').value);
      try{
        await App.Cloud.push();
        App.toast('☁️ 已将当前全部学习进度推送到 Supabase');
      }catch(err){ App.toast(err.message); }
    });

    // Data Export / Import / Reset
    document.getElementById('btnExportJson').addEventListener('click', () => {
      // Strictly export ONLY study state (NEVER API key)
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...App.Store.state }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `ielts-studio-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click(); URL.revokeObjectURL(url);
      App.toast('已导出安全备份 JSON（不含 API Key）');
    });
    document.getElementById('btnImportJson').addEventListener('click', () => document.getElementById('fileImportJson').click());
    document.getElementById('fileImportJson').addEventListener('change', e => {
      const f = e.target.files[0]; if(!f) return;
      const r = new FileReader();
      r.onload = () => {
        try{
          const p = JSON.parse(r.result);
          if(!Array.isArray(p.templates)) throw new Error('无效的备份文件');
          if(confirm('确定导入备份并覆盖当前本地进度吗？')){
            App.Store.state = { ...App.Store.state, ...p, version: 3 };
            App.Store.save();
            App.navigate(currentView);
            closeModal('modalData');
            App.toast('备份已成功恢复');
          }
        }catch(err){ alert('导入失败：' + err.message); }
        finally{ e.target.value = ''; }
      };
      r.readAsText(f);
    });
    document.getElementById('btnFactoryReset').addEventListener('click', () => {
      if(confirm('确定重置所有本地数据吗？（建议先导出 JSON 备份）')){
        App.Store.reset(); App.navigate(currentView); closeModal('modalData');
        App.toast('已恢复默认状态');
      }
    });

    // Close modals
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
    document.querySelectorAll('.modal-backdrop').forEach(bg => bg.addEventListener('click', e => { if(e.target === bg) closeModal(bg.id); }));
    document.addEventListener('keydown', e => {
      if(e.key === 'Escape'){
        document.querySelectorAll('.modal-backdrop.open').forEach(m => closeModal(m.id));
        App.VocabDrawer.close();
        hideSelPop();
      }
    });

    App.Store.subscribe(() => {
      App.VocabDrawer.updateFabCount();
      App.Cloud.schedulePush();
    });
    App.navigate('tutor');
    App.Cloud.checkHealth().then(async h => {
      if(h.ok && h.features?.supabase && App.Cloud.getPasscode()){
        try{
          const r = await App.Cloud.pull();
          if(r.pulled) App.navigate(currentView);
        }catch(e){}
      }
    });
  });
})(window.IeltsApp);
