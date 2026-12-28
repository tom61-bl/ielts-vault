/* Views: Reading (BurningVocab Paper Preview + Split-Pane + Highlighter/Vocab) & Listening (3-Pass TTS/MP3) + Per-Skill History & 3-Color Mistakes */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const esc = s => App.esc(s);

  const rState = { tab: 'papers', activeSetId: null, answers: {}, submitted: false, timerSec: 0, timerId: null };
  const lState = { tab: 'papers', activeSetId: null, answers: {}, submitted: false, showScript: false, rate: 1.0, speakingIdx: -1, audioUrl: null };

  function fmtTime(sec){
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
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
      ${atts.length ? atts.slice(0, 10).map(a => `
        <div class="hist-row">
          <div>
            <strong>${esc(a.title)}</strong>
            <div style="font-size:12px;color:var(--ink-3)">${new Date(a.date).toLocaleString()}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <span class="tag ${a.score/a.total >= 0.75 ? 'green' : 'red'}">${a.score} / ${a.total} (${Math.round(a.score/a.total*100)}%)</span>
          </div>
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
        if(act === 'color'){ m.color = el.dataset.c; App.Store.save(); rerender(); }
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

  function renderReading(){
    const root = document.getElementById('view-reading');
    if(!root) return;

    if(rState.activeSetId){
      renderReadingExam(root);
      return;
    }
    stopReadingTimer();

    const rAtt = App.Store.state.attempts.filter(a => a.skill === 'reading');
    const rMistakes = App.Store.state.mistakes.filter(m => m.skill === 'reading' && !m.mastered).length;

    root.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="kicker">Reading Studio · BurningVocab Paper Experience</div>
          <h1>📖 雅思阅读真题工作台</h1>
          <p class="sub">采用燃烧词汇式原卷排版与机考左右分屏：阅读时选中任意单词可<strong>荧光笔高亮</strong>或<strong>一键收入左下角生词本（自动带原句）</strong>，交卷后自动判分并沉淀三色错题。</p>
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
          <div style="margin-top:auto;padding-top:6px"><button class="btn dark-cta" style="height:36px;font-size:13px;padding:0 18px">开始模拟试卷 →</button></div>
        </div>
      `).join('')}</div>`;
      body.querySelectorAll('[data-open-r]').forEach(c => c.addEventListener('click', () => {
        const set = App.READING_SETS.find(x => x.id === c.dataset.openR);
        rState.activeSetId = set.id;
        rState.answers = {};
        rState.submitted = false;
        rState.timerSec = set.minutes * 60;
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

  function startReadingTimer(){
    stopReadingTimer();
    rState.timerId = setInterval(() => {
      if(rState.timerSec > 0){
        rState.timerSec--;
        const el = document.getElementById('rTimerDisp');
        if(el) el.textContent = fmtTime(rState.timerSec);
      }else{
        stopReadingTimer();
        App.toast('⏰ 阅读计时结束！建议交卷核对');
      }
    }, 1000);
  }

  function renderReadingExam(root){
    const set = App.READING_SETS.find(x => x.id === rState.activeSetId);
    const allQs = set.groups.flatMap(g => g.questions);

    root.innerHTML = `
      <div class="exam-bar">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <button class="btn sm" id="btnExitR">← 返回试卷列表</button>
          <strong style="font-size:14px">${esc(set.title)}</strong>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="exam-timer" id="rTimerDisp">${fmtTime(rState.timerSec)}</span>
          ${rState.submitted
            ? `<button class="btn sm" id="btnRetryR">↺ 重新刷题</button>`
            : `<button class="btn amber" id="btnSubmitR" style="height:34px">交卷自动判分</button>`}
        </div>
      </div>

      <div style="font-size:12.5px;color:var(--warm);background:var(--warm-soft);padding:8px 12px;border-radius:8px;margin-bottom:12px">
        💡 ${esc(set.tip)} &nbsp;|&nbsp; <strong>划词提示</strong>：在左侧文章选中任意英文词，可一键高亮或收入左下角「生词本」。
      </div>

      <div class="split-pane">
        <div class="pane" id="readingPassagePane">
          <div class="passage-title">${esc(set.title)}</div>
          ${set.paragraphs.map(p => `<p class="passage-para" data-pid="${esc(p.id)}"><span class="p-lbl">${esc(p.id)}</span>${esc(p.text)}</p>`).join('')}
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
                <div class="q-item ${cls}" data-qid="${esc(q.id)}">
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

    document.getElementById('btnExitR').addEventListener('click', () => {
      stopReadingTimer(); rState.activeSetId = null; renderReading();
    });
    document.getElementById('btnRetryR')?.addEventListener('click', () => {
      rState.answers = {}; rState.submitted = false; rState.timerSec = set.minutes * 60;
      startReadingTimer(); renderReading();
    });
    document.getElementById('btnSubmitR')?.addEventListener('click', () => {
      stopReadingTimer();
      rState.submitted = true;
      let score = 0;
      const now = new Date().toISOString();
      allQs.forEach(q => {
        const ua = (rState.answers[q.id] || '').trim();
        const ok = q.answer.some(a => a.toLowerCase() === ua.toLowerCase());
        if(ok) score++;
        else App.Store.addMistake({ skill:'reading', setTitle:set.title, qNum:q.num, stem:q.stem, userAns:ua, rightAns:q.answer[0], exp:q.exp, date:now });
      });
      App.Store.state.attempts.unshift({ id: App.Store.uid('att'), skill:'reading', setId:set.id, title:set.title, score, total:allQs.length, date:now });
      App.Store.save();
      renderReading();
      App.toast(`交卷完成：${score} / ${allQs.length}，错题已自动存入本科错题本`);
    });

    root.querySelectorAll('[data-rinput]').forEach(inp => {
      inp.addEventListener('input', e => { rState.answers[inp.dataset.rinput] = e.target.value; });
    });
    root.querySelectorAll('[data-ropt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if(rState.submitted) return;
        rState.answers[btn.dataset.ropt] = btn.dataset.val;
        const wrap = btn.closest('.q-options');
        wrap.querySelectorAll('.q-opt').forEach(b => b.classList.toggle('selected', b === btn));
      });
    });

    // Enable BurningVocab-style text selection popover on passage pane
    App.attachSelectionPopover(document.getElementById('readingPassagePane'));
  }

  /* ==================== LISTENING VIEW ==================== */
  function stopSpeech(){
    try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){}
    lState.speakingIdx = -1;
  }

  function speakTranscriptFrom(lines, startIdx){
    if(!window.speechSynthesis){ App.toast('当前浏览器不支持原生语音合成，请拖入本地 MP3 音频'); return; }
    stopSpeech();
    const voices = window.speechSynthesis.getVoices();
    const ukVoice = voices.find(v => /en-GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
    let idx = startIdx;
    function next(){
      if(idx >= lines.length){ lState.speakingIdx = -1; updateTranscriptHighlight(); return; }
      lState.speakingIdx = idx;
      updateTranscriptHighlight();
      const u = new SpeechSynthesisUtterance(lines[idx]);
      if(ukVoice) u.voice = ukVoice;
      u.lang = ukVoice ? ukVoice.lang : 'en-GB';
      u.rate = lState.rate;
      u.onend = () => { if(lState.speakingIdx === idx){ idx++; next(); } };
      window.speechSynthesis.speak(u);
    }
    next();
  }

  function updateTranscriptHighlight(){
    document.querySelectorAll('.t-line').forEach(el => {
      el.classList.toggle('speaking', Number(el.dataset.lidx) === lState.speakingIdx);
    });
  }

  function renderListening(){
    const root = document.getElementById('view-listening');
    if(!root) return;

    if(lState.activeSetId){
      renderListeningExam(root);
      return;
    }
    stopSpeech();

    const lAtt = App.Store.state.attempts.filter(a => a.skill === 'listening');
    const lMistakes = App.Store.state.mistakes.filter(m => m.skill === 'listening' && !m.mastered).length;

    root.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="kicker">Listening Studio · Three-Pass Intensive Method</div>
          <h1>🎧 雅思听力精听工作台</h1>
          <p class="sub">落实「1.0x 盲听做题 → 逐句精听跟读 → 1.25x 倍速磨耳朵」三遍闭环。支持英音 TTS 零依赖朗读与<strong>本地 MP3/M4A 音频挂载</strong>，严格校验单复数零容错。</p>
        </div>
        <span class="tag listening">已练 ${lAtt.length} 次 · 待攻克错题 ${lMistakes}</span>
      </div>

      <div class="subtabs">
        <button class="subtab ${lState.tab==='papers'?'active':''}" data-ltab="papers">精听题库 (${App.LISTENING_SETS.length} 节 · 30 题)</button>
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
          <div style="margin-top:auto;padding-top:8px"><button class="btn dark-cta" style="height:36px;font-size:13px;padding:0 16px">进入精听模式 →</button></div>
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
      <div class="exam-bar">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <button class="btn sm" id="btnExitL">← 返回听力列表</button>
          <strong style="font-size:14px">${esc(set.title)}</strong>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="btn sm" id="btnToggleScript">${lState.showScript ? '🙈 隐藏原文（盲听）' : '📄 显示原文（精听划词）'}</button>
          ${lState.submitted
            ? `<button class="btn sm" id="btnRetryL">↺ 重做</button>`
            : `<button class="btn amber" id="btnSubmitL" style="height:34px">交卷判分</button>`}
        </div>
      </div>

      <div class="audio-strip">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="btn accent sm" id="btnPlayTTS">▶ 英音朗读全文</button>
          <button class="btn sm" id="btnStopTTS">⏹ 停止</button>
          <span style="font-size:12px;color:var(--ink-3)">倍速：</span>
          ${[0.75, 1.0, 1.25].map(r => `<button class="btn sm ${lState.rate===r?'accent':''}" data-rate="${r}">${r}x</button>`).join('')}
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <label class="btn sm" style="cursor:pointer">📂 挂载本地 MP3/M4A<input type="file" id="localAudioInput" accept="audio/*" style="display:none"></label>
          ${lState.audioUrl ? `<audio id="localAudioEl" controls src="${lState.audioUrl}" style="height:32px"></audio>` : ''}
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
              <div class="q-item ${cls}">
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
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--sk-listening-fg);font-weight:700;margin-bottom:8px">点击任意一句从该句开始精听 · 划词可一键收入生词本</div>
            ${set.transcript.map((line, i) => `<div class="t-line ${lState.speakingIdx===i?'speaking':''}" data-lidx="${i}">${esc(line)}</div>`).join('')}
          </div>
        ` : ''}
      </div>
    `;

    document.getElementById('btnExitL').addEventListener('click', () => {
      stopSpeech(); lState.activeSetId = null; renderListening();
    });
    document.getElementById('btnToggleScript').addEventListener('click', () => {
      lState.showScript = !lState.showScript; renderListening();
    });
    document.getElementById('btnPlayTTS').addEventListener('click', () => speakTranscriptFrom(set.transcript, 0));
    document.getElementById('btnStopTTS').addEventListener('click', () => { stopSpeech(); updateTranscriptHighlight(); });
    root.querySelectorAll('[data-rate]').forEach(b => b.addEventListener('click', () => {
      lState.rate = Number(b.dataset.rate);
      const audioEl = document.getElementById('localAudioEl');
      if(audioEl) audioEl.playbackRate = lState.rate;
      renderListening();
    }));
    document.getElementById('localAudioInput').addEventListener('change', e => {
      const f = e.target.files[0];
      if(f){ lState.audioUrl = URL.createObjectURL(f); renderListening(); App.toast('已挂载本地音频：' + f.name); }
    });
    document.getElementById('btnRetryL')?.addEventListener('click', () => {
      lState.answers = {}; lState.submitted = false; renderListening();
    });
    document.getElementById('btnSubmitL')?.addEventListener('click', () => {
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
        else App.Store.addMistake({ skill:'listening', setTitle:set.title, qNum:q.num, stem:q.stem, userAns:ua, rightAns:q.answer[0], exp:q.exp, date:now });
      });
      App.Store.state.attempts.unshift({ id: App.Store.uid('att'), skill:'listening', setId:set.id, title:set.title, score, total:set.questions.length, date:now });
      App.Store.save();
      renderListening();
      App.toast(`听力得分：${score} / ${set.questions.length}，已自动展开原文方便精听`);
    });

    root.querySelectorAll('[data-linput]').forEach(inp => {
      inp.addEventListener('input', e => { lState.answers[inp.dataset.linput] = e.target.value; });
    });
    root.querySelectorAll('[data-lopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if(lState.submitted) return;
        lState.answers[btn.dataset.lopt] = btn.dataset.val;
        btn.closest('.q-options').querySelectorAll('.q-opt').forEach(b => b.classList.toggle('selected', b === btn));
      });
    });
    root.querySelectorAll('.t-line').forEach(el => {
      el.addEventListener('click', () => speakTranscriptFrom(set.transcript, Number(el.dataset.lidx)));
    });
    const sp = document.getElementById('listeningScriptPane');
    if(sp) App.attachSelectionPopover(sp);
  }

  App.renderReading = renderReading;
  App.renderListening = renderListening;
  App.stopListeningTTS = stopSpeech;
})(window.IeltsApp);
