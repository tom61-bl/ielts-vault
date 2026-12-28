/* BurningVocab-Grade Silky Reading & Listening Experience:
   - Fixed 58px bottom dock (Play/Pause, Progress bar, Speed cycle, Transcript toggle, Instant Check Answer, Question jump dots)
   - Multi-color highlighter (Yellow / Green / Blue / Red / Underline) + Undo + Reading Zoom (- / 100% / +)
   - Zero-scroll-hunt inline ergonomics + smooth selection-to-vocab popover
*/
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const esc = s => App.esc(s);

  const rState = { tab: 'papers', activeSetId: null, answers: {}, submitted: false, timerSec: 0, timerId: null, zoom: 100, hlColor: 'yellow' };
  const lState = { tab: 'papers', activeSetId: null, answers: {}, submitted: false, showScript: false, rate: 1.0, speakingIdx: -1, isPlaying: false, audioUrl: null };
  let hlUndoStack = [];

  function fmtTime(sec){
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function setDockActive(on){
    document.body.classList.toggle('has-bv-dock', !!on);
    if(!on){
      const old = document.getElementById('bvBottomDock');
      if(old) old.remove();
    }
  }

  function mountDock(html){
    setDockActive(true);
    let dock = document.getElementById('bvBottomDock');
    if(!dock){
      dock = document.createElement('div');
      dock.id = 'bvBottomDock';
      dock.className = 'bv-bottom-dock';
      document.body.appendChild(dock);
    }
    dock.innerHTML = html;
    return dock;
  }

  function saveHighlightsForSet(setId){
    const pane = document.getElementById('readingPassagePane');
    if(!pane || !setId) return;
    const saved = [];
    pane.querySelectorAll('p.passage-para[data-pid]').forEach(p => {
      const pid = p.dataset.pid;
      p.querySelectorAll('mark.user-hl').forEach(m => {
        const cls = ['yellow','green','blue','red','underline'].find(c => m.classList.contains(c)) || 'yellow';
        const text = (m.textContent || '').trim();
        if(text) saved.push({ pid, text, cls });
      });
    });
    App.Store.state.highlights = App.Store.state.highlights || {};
    App.Store.state.highlights[setId] = saved;
    App.Store.save();
  }

  function restoreHighlightsForSet(setId){
    const pane = document.getElementById('readingPassagePane');
    const saved = (App.Store.state.highlights && App.Store.state.highlights[setId]) || [];
    if(!pane || !saved.length) return;
    saved.forEach(({ pid, text, cls }) => {
      const p = pane.querySelector(`p.passage-para[data-pid="${pid}"]`);
      if(!p || !text) return;
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let node;
      while((node = walker.nextNode())){
        if(node.parentElement && node.parentElement.tagName === 'MARK') continue;
        if(node.parentElement && node.parentElement.classList.contains('p-lbl')) continue;
        const idx = node.nodeValue.indexOf(text);
        if(idx >= 0){
          const range = document.createRange();
          range.setStart(node, idx);
          range.setEnd(node, idx + text.length);
          const mark = document.createElement('mark');
          mark.className = 'user-hl ' + (cls || 'yellow');
          mark.title = '点击可取消高亮';
          try{ range.surroundContents(mark); }catch(e){}
          break;
        }
      }
    });
  }

  function renderSkillMistakes(skill){
    const st = App.Store.state;
    const atts = st.attempts.filter(a => a.skill === skill);
    const ms = st.mistakes.filter(m => m.skill === skill);
    const colorBtns = [
      {k:'red', lbl:'🔴 没听清/没读懂'},
      {k:'blue', lbl:'🔵 陷阱/改口'},
      {k:'green', lbl:'🟢 同义替换'}
    ];
    return `
      <div class="sec-head" style="margin-top:6px">
        <h2>本科刷题历史记录（${atts.length} 次）</h2>
      </div>
      ${atts.length ? atts.slice(0, 12).map(a => `
        <div class="hist-row">
          <div>
            <strong>${esc(a.title)}</strong>
            <div style="font-size:12px;color:var(--ink-3)">${new Date(a.date).toLocaleString()}</div>
          </div>
          <span class="tag ${a.score/a.total >= 0.75 ? 'green' : 'red'}">${a.score} / ${a.total} (${Math.round(a.score/a.total*100)}%)</span>
        </div>
      `).join('') : '<div class="empty">还没有交卷记录，完成一套练习后会自动记录在这里。</div>'}
      <div class="sec-head">
        <h2>本科三色错题本（未攻克 ${ms.filter(x => !x.mastered).length} / 共 ${ms.length}）</h2>
      </div>
      ${ms.length ? ms.map(m => `
        <div class="panel" style="padding:14px 16px;opacity:${m.mastered ? '0.6' : '1'}" data-mid="${esc(m.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
            <span class="tag ${skill}">${esc(m.setTitle)} · Q${esc(m.qNum)}</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              <button class="btn sm" data-mact="jump" title="回到原卷并定位到这道题">↩ ${skill==='reading'?'回到原文':'回到精听'}</button>
              ${colorBtns.map(cb => `<button class="btn sm" data-mact="color" data-c="${cb.k}" style="${m.color===cb.k?'border-color:var(--ink);font-weight:700;background:var(--surface-2)':''}">${cb.lbl}</button>`).join('')}
              <button class="btn sm ${m.mastered?'accent':''}" data-mact="toggle">${m.mastered ? '✓ 已攻克' : '标记攻克'}</button>
            </div>
          </div>
          <div style="font-family:var(--font-reading);font-size:14px;margin-bottom:6px">${esc(m.stem)}</div>
          <div style="font-size:12.5px;margin-bottom:6px">
            我的答案：<span style="color:var(--danger);text-decoration:line-through">${esc(m.userAns || '未作答')}</span>
            &nbsp;&nbsp;|&nbsp;&nbsp;
            正确答案：<strong style="color:var(--accent)">${esc(m.rightAns)}</strong>
          </div>
          <div style="font-size:12.5px;color:var(--ink-2);margin-bottom:8px">解析：${esc(m.exp)}</div>
          <div style="display:flex;gap:6px">
            <input class="q-input" data-mact="note-input" placeholder="写一句复盘笔记（为什么掉坑？）..." value="${esc(m.note || '')}" style="height:30px;font-family:var(--font-ui);font-size:12.5px">
            <button class="btn sm" data-mact="save-note">保存笔记</button>
          </div>
        </div>
      `).join('') : '<div class="empty">暂无错题！交卷后答错的题目会自动沉淀到这里。</div>'}
    `;
  }

  function bindMistakeEvents(container, rerender){
    container.querySelectorAll('[data-mact]').forEach(el => {
      if(el.dataset.mact === 'note-input') return;
      el.addEventListener('click', () => {
        const panel = el.closest('[data-mid]');
        const m = App.Store.state.mistakes.find(x => x.id === panel.dataset.mid);
        if(!m) return;
        const act = el.dataset.mact;
        if(act === 'jump'){
          if(m.skill === 'reading'){
            const set = App.READING_SETS.find(x => x.id === m.setId || x.title === m.setTitle);
            if(!set){ App.toast('未找到对应阅读试卷'); return; }
            rState.activeSetId = set.id;
            rState.answers = {};
            rState.submitted = false;
            rState.timerSec = set.minutes * 60;
            startReadingTimer();
            renderReading();
            setTimeout(() => {
              const qObj = set.groups.flatMap(g => g.questions).find(q => q.id === m.qId || q.num === m.qNum);
              const card = qObj && document.getElementById('qcard_' + qObj.id);
              if(card){ card.scrollIntoView({ behavior:'smooth', block:'center' }); card.classList.add('flash-focus'); }
            }, 80);
          }else{
            const set = App.LISTENING_SETS.find(x => x.id === m.setId || x.title === m.setTitle);
            if(!set){ App.toast('未找到对应听力节次'); return; }
            lState.activeSetId = set.id;
            lState.answers = {};
            lState.submitted = false;
            lState.showScript = true;
            renderListening();
            setTimeout(() => {
              const qObj = set.questions.find(q => q.id === m.qId || q.num === m.qNum);
              const card = qObj && document.getElementById('lcard_' + qObj.id);
              if(card){ card.scrollIntoView({ behavior:'smooth', block:'center' }); card.classList.add('flash-focus'); }
            }, 80);
          }
        }
        else if(act === 'color'){ m.color = el.dataset.c; App.Store.save(); rerender(); }
        else if(act === 'toggle'){ m.mastered = !m.mastered; App.Store.save(); rerender(); }
        else if(act === 'save-note'){
          m.note = panel.querySelector('[data-mact="note-input"]').value.trim();
          App.Store.save(); App.toast('已保存错题复盘笔记');
        }
      });
    });
  }

  /* ==================== READING VIEW ==================== */
  function stopReadingTimer(){
    if(rState.timerId){ clearInterval(rState.timerId); rState.timerId = null; }
  }

  function startReadingTimer(){
    stopReadingTimer();
    rState.timerId = setInterval(() => {
      if(rState.timerSec > 0){
        rState.timerSec--;
        const el = document.getElementById('rTimerDisp');
        if(el) el.textContent = fmtTime(rState.timerSec);
      }else{
        stopReadingTimer();
        App.toast('⏰ 阅读计时结束！点右下角「查答案」核对');
      }
    }, 1000);
  }

  function updateReadingDots(set){
    const allQs = set.groups.flatMap(g => g.questions);
    let answered = 0;
    allQs.forEach(q => {
      const dot = document.querySelector(`.bv-qdot[data-jump-q="${q.id}"]`);
      const ua = (rState.answers[q.id] || '').trim();
      if(ua) answered++;
      if(!dot) return;
      dot.className = 'bv-qdot';
      if(rState.submitted){
        const ok = q.answer.some(a => a.toLowerCase() === ua.toLowerCase());
        dot.classList.add(ok ? 'ok' : 'bad');
      }else if(ua){
        dot.classList.add('done');
      }
    });
    const cntEl = document.getElementById('rAnsweredCnt');
    if(cntEl) cntEl.textContent = `${answered}/${allQs.length}`;
  }

  function renderReading(){
    const root = document.getElementById('view-reading');
    if(!root) return;

    if(rState.activeSetId){
      renderReadingExam(root);
      return;
    }
    stopReadingTimer();
    setDockActive(false);

    const rAtt = App.Store.state.attempts.filter(a => a.skill === 'reading');
    const rMistakes = App.Store.state.mistakes.filter(m => m.skill === 'reading' && !m.mastered).length;

    root.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="kicker">Reading Studio · 沉浸双栏真题模式</div>
          <h1>📖 雅思阅读真题工作台</h1>
          <p class="sub"><strong>多色荧光笔 + 下划线 + 一键撤销（自动保存高亮痕迹）+ 字号缩放 + 底部题号跳板与查答案条</strong>，选中任意词自动收进生词本。</p>
        </div>
        <span class="tag reading">已练 ${rAtt.length} 次 · 待攻克错题 ${rMistakes}</span>
      </div>
      <div class="subtabs">
        <button class="subtab ${rState.tab==='papers'?'active':''}" data-rtab="papers">真题试卷 (${App.READING_SETS.length} 套)</button>
        <button class="subtab ${rState.tab==='history'?'active':''}" data-rtab="history">历史记录与错题 (${rMistakes})</button>
        <button class="subtab ${rState.tab==='guide'?'active':''}" data-rtab="guide">一遍过与 YNNG 攻略</button>
      </div>
      <div id="readingBody"></div>
    `;

    root.querySelectorAll('[data-rtab]').forEach(b => b.addEventListener('click', () => {
      rState.tab = b.dataset.rtab; renderReading();
    }));

    const body = document.getElementById('readingBody');
    if(rState.tab === 'papers'){
      body.innerHTML = `<div class="grid-2">${App.READING_SETS.map(set => `
        <div class="paper-card" data-open-r="${esc(set.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span class="tag reading">${esc(set.level)}</span>
            <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3)">⏱ ${set.minutes} min</span>
          </div>
          <h3 style="font-size:16px;font-weight:700">${esc(set.title)}</h3>
          <div class="paper-preview"><strong>A</strong> ${esc(set.paragraphs[0].text)}</div>
          <div style="font-size:12.5px;color:var(--ink-2)">💡 ${esc(set.tip)}</div>
          <div style="margin-top:auto;padding-top:6px"><button class="btn dark-cta" style="height:36px;font-size:13px;padding:0 18px">进入沉浸原卷 →</button></div>
        </div>
      `).join('')}</div>`;
      body.querySelectorAll('[data-open-r]').forEach(c => c.addEventListener('click', () => {
        const set = App.READING_SETS.find(x => x.id === c.dataset.openR);
        rState.activeSetId = set.id;
        rState.answers = {};
        rState.submitted = false;
        rState.timerSec = set.minutes * 60;
        hlUndoStack = [];
        startReadingTimer();
        renderReading();
      }));
    }else if(rState.tab === 'history'){
      body.innerHTML = renderSkillMistakes('reading');
      bindMistakeEvents(body, renderReading);
    }else{
      body.innerHTML = `<div class="grid-2">${App.GUIDES.reading.cards.map(c => `
        <div class="panel"><h3 style="font-size:15px;margin-bottom:6px;color:var(--sk-reading-fg)">${esc(c.h)}</h3><p style="font-size:13.5px;color:var(--ink-2)">${esc(c.b)}</p></div>
      `).join('')}</div>`;
    }
  }

  function renderReadingExam(root){
    const set = App.READING_SETS.find(x => x.id === rState.activeSetId);
    const allQs = set.groups.flatMap(g => g.questions);

    root.innerHTML = `
      <div class="exam-tool-strip">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="btn sm" id="btnExitR">← 返回列表</button>
          <strong style="font-size:13.5px">${esc(set.title)}</strong>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span style="font-size:11.5px;color:var(--ink-3)">画笔：</span>
          ${['yellow','green','blue','red'].map(c => `<button class="hl-swatch hl-${c} ${rState.hlColor===c?'active':''}" data-hlc="${c}" title="高亮颜色：${c}"></button>`).join('')}
          <button class="btn sm ${rState.hlColor==='underline'?'accent':''}" data-hlc="underline" title="下划线模式">U̲</button>
          <button class="btn sm" id="btnHlUndo" title="撤销上一次高亮 (Ctrl+Z)">↩ 撤销</button>
          <button class="btn sm" id="btnHlClear" title="清空本篇全部高亮">清空</button>
          <span style="color:var(--line-strong)">|</span>
          <span class="tool-zoom-group">
            <button class="btn sm" id="btnZoomOut">A-</button>
            <span style="font-family:var(--font-mono);font-size:11.5px;min-width:36px;text-align:center">${rState.zoom}%</span>
            <button class="btn sm" id="btnZoomIn">A+</button>
          </span>
        </div>
      </div>

      <div class="split-pane">
        <div class="pane" id="readingPassagePane" style="font-size:${(15.5 * rState.zoom / 100).toFixed(1)}px">
          <div class="passage-title">${esc(set.title)}</div>
          ${set.paragraphs.map(p => `<p class="passage-para" style="font-size:1em" data-pid="${esc(p.id)}"><span class="p-lbl">${esc(p.id)}</span>${esc(p.text)}</p>`).join('')}
        </div>

        <div class="pane" id="readingQuestionsPane">
          ${set.groups.map(g => `
            <div class="q-group-head">${esc(g.title)}</div>
            <div style="font-size:12px;color:var(--ink-3);margin-bottom:10px">${esc(g.instruction)}</div>
            ${g.questions.map(q => {
              const ua = (rState.answers[q.id] || '').trim();
              const isOk = rState.submitted && q.answer.some(a => a.toLowerCase() === ua.toLowerCase());
              const cls = rState.submitted ? (isOk ? 'correct' : 'wrong') : '';
              return `
                <div class="q-item ${cls}" id="qcard_${esc(q.id)}" data-qid="${esc(q.id)}">
                  <div class="q-stem"><strong>${q.num}.</strong> ${esc(q.stem)}</div>
                  ${g.type === 'input' ? `
                    <input class="q-input" data-rinput="${esc(q.id)}" value="${esc(ua)}" placeholder="输入答案..." ${rState.submitted?'disabled':''}>
                  ` : `
                    <div class="q-options">
                      ${(q.options || g.options).map(opt => {
                        const val = g.type === 'mcq' ? opt.slice(0,1) : opt;
                        const sel = ua.toUpperCase() === val.toUpperCase();
                        return `<button class="q-opt ${sel?'selected':''}" data-ropt="${esc(q.id)}" data-val="${esc(val)}" ${rState.submitted?'disabled':''}>${esc(opt)}</button>`;
                      }).join('')}
                    </div>
                  `}
                  ${rState.submitted ? `<div class="q-exp"><strong>${isOk ? '✅ 正确' : '❌ 正解：' + esc(q.answer[0])}</strong> · ${esc(q.exp)}</div>` : ''}
                </div>`;
            }).join('')}
          `).join('')}
        </div>
      </div>
    `;

    // Mount BurningVocab-style fixed bottom dock
    const dock = mountDock(`
      <div style="display:flex;align-items:center;gap:8px">
        <span class="exam-timer" id="rTimerDisp" style="font-size:14px">${fmtTime(rState.timerSec)}</span>
        <span class="tag" id="rAnsweredCnt" title="已作答题数">0/${allQs.length}</span>
      </div>
      <div class="bv-qdots">
        ${allQs.map(q => `<button class="bv-qdot" data-jump-q="${q.id}" title="跳到第 ${q.num} 题">${q.num}</button>`).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        ${rState.submitted
          ? `<button class="btn sm" id="btnDockRetryR">↺ 重做</button>`
          : `<button class="btn amber" id="btnDockSubmitR" style="height:36px">查答案</button>`}
      </div>
    `);
    updateReadingDots(set);

    document.getElementById('btnExitR').addEventListener('click', () => { stopReadingTimer(); setDockActive(false); rState.activeSetId = null; renderReading(); });
    document.getElementById('btnZoomOut').addEventListener('click', () => { rState.zoom = Math.max(85, rState.zoom - 10); renderReading(); });
    document.getElementById('btnZoomIn').addEventListener('click', () => { rState.zoom = Math.min(130, rState.zoom + 10); renderReading(); });
    root.querySelectorAll('[data-hlc]').forEach(b => b.addEventListener('click', () => {
      rState.hlColor = b.dataset.hlc;
      App.currentHlClass = rState.hlColor;
      root.querySelectorAll('[data-hlc]').forEach(x => x.classList.toggle('active', x === b && x.classList.contains('hl-swatch')));
      const uBtn = root.querySelector('[data-hlc="underline"]');
      if(uBtn) uBtn.classList.toggle('accent', rState.hlColor === 'underline');
    }));
    App.currentHlClass = rState.hlColor;
    document.getElementById('btnHlUndo').addEventListener('click', () => {
      const last = hlUndoStack.pop();
      if(last && last.parentNode){
        last.replaceWith(document.createTextNode(last.textContent));
        saveHighlightsForSet(set.id);
      }else{
        App.toast('没有可撤销的高亮');
      }
    });
    document.getElementById('btnHlClear').addEventListener('click', () => {
      document.querySelectorAll('#readingPassagePane mark.user-hl').forEach(m => m.replaceWith(document.createTextNode(m.textContent)));
      hlUndoStack = [];
      saveHighlightsForSet(set.id);
      App.toast('已清空本篇高亮');
    });

    dock.querySelectorAll('[data-jump-q]').forEach(d => d.addEventListener('click', () => {
      const card = document.getElementById('qcard_' + d.dataset.jumpQ);
      if(card){
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('flash-focus');
        void card.offsetWidth;
        card.classList.add('flash-focus');
      }
    }));
    document.getElementById('btnDockRetryR')?.addEventListener('click', () => {
      rState.answers = {}; rState.submitted = false; rState.timerSec = set.minutes * 60;
      startReadingTimer(); renderReading();
    });
    document.getElementById('btnDockSubmitR')?.addEventListener('click', () => {
      stopReadingTimer();
      rState.submitted = true;
      let score = 0;
      const now = new Date().toISOString();
      allQs.forEach(q => {
        const ua = (rState.answers[q.id] || '').trim();
        const ok = q.answer.some(a => a.toLowerCase() === ua.toLowerCase());
        if(ok) score++;
        else App.Store.addMistake({ skill:'reading', setId:set.id, qId:q.id, setTitle:set.title, qNum:q.num, stem:q.stem, userAns:ua, rightAns:q.answer[0], exp:q.exp, date:now });
      });
      App.Store.state.attempts.unshift({ id: App.Store.uid('att'), skill:'reading', setId:set.id, title:set.title, score, total:allQs.length, date:now });
      App.Store.save();
      renderReading();
      App.toast(`查答案完成：${score} / ${allQs.length}，错题已自动入库`);
    });

    const rInputs = Array.from(root.querySelectorAll('[data-rinput]'));
    rInputs.forEach((inp, idx) => {
      inp.addEventListener('input', e => {
        rState.answers[inp.dataset.rinput] = e.target.value;
        updateReadingDots(set);
      });
      inp.addEventListener('keydown', e => {
        if(e.key === 'Enter' && rInputs[idx + 1]){
          e.preventDefault();
          rInputs[idx + 1].focus();
          rInputs[idx + 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
    root.querySelectorAll('[data-ropt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if(rState.submitted) return;
        rState.answers[btn.dataset.ropt] = btn.dataset.val;
        btn.closest('.q-options').querySelectorAll('.q-opt').forEach(b => b.classList.toggle('selected', b === btn));
        updateReadingDots(set);
      });
    });

    const passagePane = document.getElementById('readingPassagePane');
    restoreHighlightsForSet(set.id);
    App.onHighlightCreated = markEl => { markEl.title = '点击可取消高亮'; hlUndoStack.push(markEl); saveHighlightsForSet(set.id); };
    App.onHighlightChanged = () => saveHighlightsForSet(set.id);
    App.attachSelectionPopover(passagePane);
  }

  /* ==================== LISTENING VIEW ==================== */
  function stopSpeech(){
    try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){}
    const audioEl = document.getElementById('localAudioEl');
    if(audioEl){ try{ audioEl.pause(); }catch(e){} }
    lState.speakingIdx = -1;
    lState.isPlaying = false;
  }

  function speakTranscriptFrom(lines, startIdx){
    if(!window.speechSynthesis){ App.toast('请挂载本地 MP3 音频'); return; }
    stopSpeech();
    const voices = window.speechSynthesis.getVoices();
    const ukVoice = voices.find(v => /en-GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
    let idx = startIdx;
    lState.isPlaying = true;
    const playBtn = document.getElementById('bvListenPlayBtn');
    if(playBtn) playBtn.textContent = '⏸';

    function next(){
      if(!lState.isPlaying || idx >= lines.length){
        lState.speakingIdx = -1; lState.isPlaying = false;
        const pb = document.getElementById('bvListenPlayBtn');
        if(pb) pb.textContent = '▶';
        updateTranscriptHighlight(lines.length);
        return;
      }
      lState.speakingIdx = idx;
      updateTranscriptHighlight(lines.length);
      const u = new SpeechSynthesisUtterance(lines[idx]);
      if(ukVoice) u.voice = ukVoice;
      u.lang = ukVoice ? ukVoice.lang : 'en-GB';
      u.rate = lState.rate;
      u.onend = () => { if(lState.isPlaying && lState.speakingIdx === idx){ idx++; next(); } };
      window.speechSynthesis.speak(u);
    }
    next();
  }

  function updateTranscriptHighlight(total){
    document.querySelectorAll('.t-line').forEach(el => {
      const isActive = Number(el.dataset.lidx) === lState.speakingIdx;
      el.classList.toggle('speaking', isActive);
      if(isActive) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    const prog = document.getElementById('bvListenFill');
    const lbl = document.getElementById('bvListenProgress');
    if(prog && total){
      const pct = lState.speakingIdx >= 0 ? Math.round(((lState.speakingIdx + 1) / total) * 100) : 0;
      prog.style.width = pct + '%';
    }
    if(lbl && total){
      lbl.textContent = lState.speakingIdx >= 0 ? `${lState.speakingIdx + 1}/${total}句` : `0/${total}句`;
    }
  }

  function renderListening(){
    const root = document.getElementById('view-listening');
    if(!root) return;

    if(lState.activeSetId){
      renderListeningExam(root);
      return;
    }
    stopSpeech();
    setDockActive(false);

    const lAtt = App.Store.state.attempts.filter(a => a.skill === 'listening');
    const lMistakes = App.Store.state.mistakes.filter(m => m.skill === 'listening' && !m.mastered).length;

    root.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="kicker">Listening Studio · 精听播放器模式</div>
          <h1>🎧 雅思听力精听工作台</h1>
          <p class="sub">底部常驻播放条（上一句 / 播放 / 下一句 / <strong>可点击进度条</strong> / 倍速循环 / 原文分屏），内置英音朗读开箱即用，支持键盘 <code>Space / ← / →</code> 盲听与挂载本地 MP3。</p>
        </div>
        <span class="tag listening">已练 ${lAtt.length} 次 · 待攻克错题 ${lMistakes}</span>
      </div>
      <div class="subtabs">
        <button class="subtab ${lState.tab==='papers'?'active':''}" data-ltab="papers">精听题库 (${App.LISTENING_SETS.length} 节 · ${App.LISTENING_SETS.reduce((s,x)=>s+x.questions.length,0)} 题)</button>
        <button class="subtab ${lState.tab==='history'?'active':''}" data-ltab="history">历史记录与错题 (${lMistakes})</button>
        <button class="subtab ${lState.tab==='guide'?'active':''}" data-ltab="guide">滚雪球与三色精听攻略</button>
      </div>
      <div id="listeningBody"></div>
    `;

    root.querySelectorAll('[data-ltab]').forEach(b => b.addEventListener('click', () => {
      lState.tab = b.dataset.ltab; renderListening();
    }));

    const body = document.getElementById('listeningBody');
    if(lState.tab === 'papers'){
      body.innerHTML = `<div class="grid-3">${App.LISTENING_SETS.map(set => `
        <div class="paper-card" data-open-l="${esc(set.id)}">
          <span class="tag listening">${set.questions.length} 题</span>
          <h3 style="font-size:15.5px;font-weight:700">${esc(set.title)}</h3>
          <p style="font-size:12.5px;color:var(--ink-2)">${esc(set.instruction)}</p>
          <div style="margin-top:auto;padding-top:8px"><button class="btn dark-cta" style="height:36px;font-size:13px;padding:0 16px">▶ 进入精听做题</button></div>
        </div>
      `).join('')}</div>`;
      body.querySelectorAll('[data-open-l]').forEach(c => c.addEventListener('click', () => {
        lState.activeSetId = c.dataset.openL;
        lState.answers = {};
        lState.submitted = false;
        lState.showScript = false;
        lState.audioUrl = null;
        renderListening();
      }));
    }else if(lState.tab === 'history'){
      body.innerHTML = renderSkillMistakes('listening');
      bindMistakeEvents(body, renderListening);
    }else{
      body.innerHTML = `<div class="grid-2">${App.GUIDES.listening.cards.map(c => `
        <div class="panel"><h3 style="font-size:15px;margin-bottom:6px;color:var(--sk-listening-fg)">${esc(c.h)}</h3><p style="font-size:13.5px;color:var(--ink-2)">${esc(c.b)}</p></div>
      `).join('')}</div>`;
    }
  }

  function renderListeningExam(root){
    const set = App.LISTENING_SETS.find(x => x.id === lState.activeSetId);

    root.innerHTML = `
      <div class="exam-tool-strip">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="btn sm" id="btnExitL">← 返回列表</button>
          <strong style="font-size:13.5px">${esc(set.title)}</strong>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span style="font-size:11.5px;color:var(--ink-3)">内置英音开箱即用，也可</span>
          <label class="btn sm" style="cursor:pointer">📂 挂载本地 MP3/M4A<input type="file" id="localAudioInput" accept="audio/*" style="display:none"></label>
          ${lState.audioUrl ? `<audio id="localAudioEl" controls src="${lState.audioUrl}" style="height:28px"></audio>` : ''}
        </div>
      </div>

      <div class="${lState.showScript ? 'split-pane' : ''}">
        <div class="${lState.showScript ? 'pane' : 'panel'}">
          <div style="font-size:12.5px;color:var(--ink-3);margin-bottom:12px">${esc(set.instruction)}</div>
          ${set.questions.map(q => {
            const ua = (lState.answers[q.id] || '').trim();
            const norm = ua.toLowerCase().replace(/\s+/g, ' ');
            const isOk = lState.submitted && q.answer.some(a => a.toLowerCase() === norm);
            const cls = lState.submitted ? (isOk ? 'correct' : 'wrong') : '';
            return `
              <div class="q-item ${cls}" id="lcard_${esc(q.id)}">
                <div class="q-stem"><strong>${q.num}.</strong> ${esc(q.stem)}</div>
                ${q.type === 'input' ? `
                  <input class="q-input" data-linput="${esc(q.id)}" value="${esc(ua)}" placeholder="输入单词/数字（注意单复数）..." ${lState.submitted?'disabled':''}>
                ` : `
                  <div class="q-options">
                    ${q.options.map(opt => {
                      const val = opt.slice(0,1);
                      const sel = ua.toUpperCase() === val.toUpperCase();
                      return `<button class="q-opt ${sel?'selected':''}" data-lopt="${esc(q.id)}" data-val="${esc(val)}" ${lState.submitted?'disabled':''}>${esc(opt)}</button>`;
                    }).join('')}
                  </div>
                `}
                ${lState.submitted ? `<div class="q-exp"><strong>${isOk ? '✅ 正确' : '❌ 正解：' + esc(q.answer[0])}</strong> · ${esc(q.exp)}</div>` : ''}
              </div>`;
          }).join('')}
        </div>

        ${lState.showScript ? `
          <div class="pane" id="listeningScriptPane">
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--sk-listening-fg);font-weight:700;margin-bottom:8px">点击任意一句从该句精听 · 划词可收入左下角生词本</div>
            ${set.transcript.map((line, i) => `<div class="t-line ${lState.speakingIdx===i?'speaking':''}" data-lidx="${i}">${esc(line)}</div>`).join('')}
          </div>
        ` : ''}
      </div>
    `;

    const updateListenCount = () => {
      const cnt = set.questions.filter(q => (lState.answers[q.id] || '').trim()).length;
      const el = document.getElementById('lAnsweredCnt');
      if(el) el.textContent = `${cnt}/${set.questions.length}`;
    };

    // Mount BurningVocab-style bottom audio dock
    mountDock(`
      <div style="display:flex;align-items:center;gap:6px">
        <button class="bv-step-btn" id="bvListenPrev" title="上一句 (←)">⏮</button>
        <button class="bv-play-btn" id="bvListenPlayBtn" title="播放/暂停听力 (空格)">${lState.isPlaying ? '⏸' : '▶'}</button>
        <button class="bv-step-btn" id="bvListenNext" title="下一句 (→)">⏭</button>
        <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-2);min-width:50px;margin-left:4px" id="bvListenProgress">${lState.speakingIdx>=0 ? (lState.speakingIdx+1)+'/'+set.transcript.length+'句' : '0/'+set.transcript.length+'句'}</span>
      </div>
      <div class="bv-progress-wrap">
        <div class="bv-progress-track" id="bvListenTrack" title="点击进度条任意位置跳转精听"><div class="bv-progress-fill" id="bvListenFill" style="width:${lState.speakingIdx>=0 ? Math.round((lState.speakingIdx+1)/set.transcript.length*100) : 0}%"></div></div>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="tag" id="lAnsweredCnt" title="已填写题数">0/${set.questions.length}</span>
        <button class="btn sm" id="bvRateCycle" title="点击切换倍速">${lState.rate}x</button>
        <button class="btn sm ${lState.showScript?'accent':''}" id="bvScriptToggle">听力原文</button>
        ${lState.submitted
          ? `<button class="btn sm" id="bvListenRetry">↺ 重做</button>`
          : `<button class="btn amber" id="bvListenCheck" style="height:36px">查答案</button>`}
      </div>
    `);
    updateListenCount();

    document.getElementById('btnExitL').addEventListener('click', () => { stopSpeech(); setDockActive(false); lState.activeSetId = null; renderListening(); });
    document.getElementById('bvListenPlayBtn').addEventListener('click', () => {
      if(lState.isPlaying) stopSpeech();
      else speakTranscriptFrom(set.transcript, Math.max(0, lState.speakingIdx));
      document.getElementById('bvListenPlayBtn').textContent = lState.isPlaying ? '⏸' : '▶';
    });
    document.getElementById('bvListenPrev').addEventListener('click', () => {
      const target = Math.max(0, (lState.speakingIdx <= 0 ? 0 : lState.speakingIdx - 1));
      speakTranscriptFrom(set.transcript, target);
    });
    document.getElementById('bvListenNext').addEventListener('click', () => {
      const target = Math.min(set.transcript.length - 1, Math.max(0, lState.speakingIdx + 1));
      speakTranscriptFrom(set.transcript, target);
    });
    document.getElementById('bvListenTrack').addEventListener('click', e => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const idx = Math.min(set.transcript.length - 1, Math.floor(ratio * set.transcript.length));
      speakTranscriptFrom(set.transcript, idx);
    });
    document.getElementById('bvRateCycle').addEventListener('click', () => {
      const rates = [0.75, 1.0, 1.25, 1.5];
      lState.rate = rates[(rates.indexOf(lState.rate) + 1) % rates.length];
      const audioEl = document.getElementById('localAudioEl');
      if(audioEl) audioEl.playbackRate = lState.rate;
      document.getElementById('bvRateCycle').textContent = lState.rate + 'x';
      App.toast(`已切换播放倍速：${lState.rate}x`);
    });
    document.getElementById('bvScriptToggle').addEventListener('click', () => { lState.showScript = !lState.showScript; renderListening(); });
    document.getElementById('localAudioInput').addEventListener('change', e => {
      const f = e.target.files[0];
      if(f){ lState.audioUrl = URL.createObjectURL(f); renderListening(); App.toast('已挂载本地音频：' + f.name); }
    });
    document.getElementById('bvListenRetry')?.addEventListener('click', () => { lState.answers = {}; lState.submitted = false; renderListening(); });
    document.getElementById('bvListenCheck')?.addEventListener('click', () => {
      stopSpeech();
      lState.submitted = true;
      lState.showScript = true;
      let score = 0;
      const now = new Date().toISOString();
      set.questions.forEach(q => {
        const ua = (lState.answers[q.id] || '').trim();
        const norm = ua.toLowerCase().replace(/\s+/g, ' ');
        const ok = q.answer.some(a => a.toLowerCase() === norm);
        if(ok) score++;
        else App.Store.addMistake({ skill:'listening', setId:set.id, qId:q.id, setTitle:set.title, qNum:q.num, stem:q.stem, userAns:ua, rightAns:q.answer[0], exp:q.exp, date:now });
      });
      App.Store.state.attempts.unshift({ id: App.Store.uid('att'), skill:'listening', setId:set.id, title:set.title, score, total:set.questions.length, date:now });
      App.Store.save();
      renderListening();
      App.toast(`听力得分：${score} / ${set.questions.length}，已自动展开原文方便精听`);
    });

    const lInputs = Array.from(root.querySelectorAll('[data-linput]'));
    lInputs.forEach((inp, idx) => {
      inp.addEventListener('input', e => {
        lState.answers[inp.dataset.linput] = e.target.value;
        updateListenCount();
      });
      inp.addEventListener('keydown', e => {
        if(e.key === 'Enter' && lInputs[idx + 1]){
          e.preventDefault();
          lInputs[idx + 1].focus();
          lInputs[idx + 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
    root.querySelectorAll('[data-lopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if(lState.submitted) return;
        lState.answers[btn.dataset.lopt] = btn.dataset.val;
        btn.closest('.q-options').querySelectorAll('.q-opt').forEach(b => b.classList.toggle('selected', b === btn));
        updateListenCount();
      });
    });
    root.querySelectorAll('.t-line').forEach(el => {
      el.addEventListener('click', () => speakTranscriptFrom(set.transcript, Number(el.dataset.lidx)));
    });
    const sp = document.getElementById('listeningScriptPane');
    if(sp) App.attachSelectionPopover(sp);
  }

  // Global keyboard shortcuts when inside Reading / Listening exam
  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || '';
    if(tag === 'INPUT' || tag === 'TEXTAREA') return;
    if(lState.activeSetId && document.getElementById('view-listening')?.classList.contains('active')){
      const set = App.LISTENING_SETS.find(x => x.id === lState.activeSetId);
      if(!set) return;
      if(e.code === 'Space'){
        e.preventDefault();
        document.getElementById('bvListenPlayBtn')?.click();
      }else if(e.key === 'ArrowLeft'){
        e.preventDefault();
        document.getElementById('bvListenPrev')?.click();
      }else if(e.key === 'ArrowRight'){
        e.preventDefault();
        document.getElementById('bvListenNext')?.click();
      }
    }else if(rState.activeSetId && document.getElementById('view-reading')?.classList.contains('active')){
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'){
        e.preventDefault();
        document.getElementById('btnHlUndo')?.click();
      }
    }
  });

  App.renderReading = renderReading;
  App.renderListening = renderListening;
  App.stopListeningTTS = () => { stopSpeech(); setDockActive(false); };
  App.clearBottomDock = () => setDockActive(false);
})(window.IeltsApp);
