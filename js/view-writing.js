/* View: Writing Studio (Task 1/2 Timer + Word Count + Reference Drawer + DeepSeek 4-Criterion Evidence Report + History) */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const esc = s => App.esc(s);

  const wState = {
    tab: 'studio',
    promptId: 'w1',
    text: '',
    timerSec: 2400,
    timerId: null,
    showRef: true,
    lastReport: null
  };

  function countWords(str){
    return (str || '').trim().split(/\s+/).filter(Boolean).length;
  }
  function fmtTime(sec){
    return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  }
  function stopTimer(){
    if(wState.timerId){ clearInterval(wState.timerId); wState.timerId = null; }
  }

  function renderEvidenceReport(r){
    if(!r) return '';
    if(r._rawFallback){
      return `<div class="report-card"><div class="tag writing">DeepSeek 原始返回</div><pre style="margin-top:8px;white-space:pre-wrap;font-size:13px">${esc(r._rawFallback)}</pre></div>`;
    }
    const cr = r.criteria || {};
    const keys = [
      ['TR_TA', '任务回应 (TR/TA)'],
      ['CC', '连贯衔接 (CC)'],
      ['LR', '词汇资源 (LR)'],
      ['GRA', '语法范围 (GRA)']
    ];
    return `
      <div class="report-card">
        <div class="band-hero">
          <div>
            <div class="tag writing" style="margin-bottom:6px">WRITING EVIDENCE REPORT · CEFR ${esc(r.cefr || 'B2')}</div>
            <h3 style="font-size:17px">四维官方标准证据化诊断</h3>
          </div>
          <div style="text-align:right">
            <div class="band-big">${esc(r.overall_band || '6.5')}</div>
            <div style="font-size:11px;color:var(--ink-3)">AI 估算参考分（重原句纠错，轻分数绝对值）</div>
          </div>
        </div>

        <div class="summary-cols">
          <div class="summary-box well">
            <h4>DOING WELL</h4>
            <ul style="padding-left:16px">${(r.doing_well || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>
          <div class="summary-box next">
            <h4>WORK ON NEXT</h4>
            <ul style="padding-left:16px">${(r.work_on_next || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>
        </div>

        ${keys.map(([k, lbl]) => {
          const item = cr[k] || {};
          const pct = Math.min(100, Math.round(((Number(item.band) || 6) / 9) * 100));
          return `
            <div style="margin-bottom:12px;padding:10px 12px;background:var(--ground);border:1px solid var(--line);border-radius:8px">
              <div class="ladder-row" style="margin-bottom:4px">
                <strong>${lbl}</strong>
                <div class="ladder-bar"><div class="ladder-fill" style="width:${pct}%"></div></div>
                <strong style="font-family:var(--font-mono);color:var(--accent)">${esc(item.band || '—')}</strong>
              </div>
              ${item.evidence ? `<div style="font-family:var(--font-reading);font-size:12.5px;color:var(--ink-3);margin-bottom:3px">原句证据：“${esc(item.evidence)}”</div>` : ''}
              <div style="font-size:12.5px;color:var(--ink-2)">${esc(item.advice || '')}</div>
            </div>`;
        }).join('')}

        ${(r.sentence_fixes && r.sentence_fixes.length) ? `
          <div style="margin-top:14px">
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-3);font-weight:700;margin-bottom:8px">SENTENCE UPGRADES（原句 → 7.5+ 升级）</div>
            ${r.sentence_fixes.map(f => `
              <div style="padding:10px 12px;border-left:3px solid var(--sk-writing-fg);background:var(--ground);border-radius:0 8px 8px 0;margin-bottom:8px;font-size:13px">
                <div style="color:var(--danger);text-decoration:line-through;font-family:var(--font-reading)">${esc(f.original)}</div>
                <div style="color:var(--accent);font-weight:600;font-family:var(--font-reading);margin:3px 0">→ ${esc(f.improved)}</div>
                <div style="font-size:12px;color:var(--ink-2)">${esc(f.reason)}</div>
              </div>`).join('')}
          </div>` : ''}
      </div>`;
  }

  function renderWriting(){
    const root = document.getElementById('view-writing');
    if(!root) return;

    const pObj = App.WRITING_PROMPTS.find(p => p.id === wState.promptId) || App.WRITING_PROMPTS[0];
    const wc = countWords(wState.text);
    const meets = wc >= pObj.minWords;
    const drafts = App.Store.state.drafts;

    root.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="kicker">Writing Studio · Evidence-Based Feedback</div>
          <h1>✍️ 雅思写作思辨工作台</h1>
          <p class="sub">支持 Task 1 (20m/150词) 与 Task 2 (40m/250词) 计时写作、侧边模板与搭配速查，以及 <strong>DeepSeek 四维带原句证据批改</strong> / 一键复制给外部 AI。</p>
        </div>
        <span class="tag writing">历史草稿 ${drafts.length} 篇</span>
      </div>

      <div class="subtabs">
        <button class="subtab ${wState.tab==='studio'?'active':''}" data-wtab="studio">写作计时台</button>
        <button class="subtab ${wState.tab==='history'?'active':''}" data-wtab="history">历史草稿与批改记录 (${drafts.length})</button>
      </div>

      <div id="writingBody"></div>
    `;

    root.querySelectorAll('[data-wtab]').forEach(b => b.addEventListener('click', () => {
      wState.tab = b.dataset.wtab; renderWriting();
    }));

    const body = document.getElementById('writingBody');
    if(wState.tab === 'history'){
      body.innerHTML = drafts.length ? drafts.map(d => `
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <div>
              <span class="tag writing">${esc(d.task)}</span>
              <span class="tag">${d.wordCount} 词</span>
              ${d.aiReport?.overall_band ? `<span class="tag green">Band ${esc(d.aiReport.overall_band)}</span>` : ''}
              <span style="font-size:12px;color:var(--ink-3);margin-left:6px">${new Date(d.updatedAt).toLocaleString()}</span>
            </div>
            <div style="display:flex;gap:6px">
              <button class="btn sm" data-load-draft="${esc(d.id)}">载入编辑</button>
              <button class="btn sm danger" data-del-draft="${esc(d.id)}">删除</button>
            </div>
          </div>
          <div style="font-family:var(--font-reading);font-size:13.5px;font-weight:700;margin-bottom:6px">${esc(d.prompt)}</div>
          <div style="font-family:var(--font-reading);font-size:13.5px;color:var(--ink-2);white-space:pre-wrap;max-height:140px;overflow:hidden">${esc(d.text)}</div>
          ${d.aiReport ? renderEvidenceReport(d.aiReport) : ''}
        </div>
      `).join('') : '<div class="empty">还没有保存过作文草稿。在写作计时台写完后点「保存草稿」或「DeepSeek 批改」会自动归档。</div>';

      body.querySelectorAll('[data-load-draft]').forEach(b => b.addEventListener('click', () => {
        const d = drafts.find(x => x.id === b.dataset.loadDraft);
        if(!d) return;
        wState.promptId = d.promptId;
        wState.text = d.text;
        wState.lastReport = d.aiReport || null;
        wState.tab = 'studio';
        renderWriting();
      }));
      body.querySelectorAll('[data-del-draft]').forEach(b => b.addEventListener('click', () => {
        App.Store.state.drafts = App.Store.state.drafts.filter(x => x.id !== b.dataset.delDraft);
        App.Store.save(); renderWriting();
      }));
      return;
    }

    body.innerHTML = `
      <div class="exam-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:260px">
          <div style="display:flex;gap:4px">
            <button class="btn sm ${pObj.task==='Task 2'?'accent':''}" id="btnQuickTask2">Task 2</button>
            <button class="btn sm ${pObj.task==='Task 1'?'accent':''}" id="btnQuickTask1">Task 1 图表</button>
          </div>
          <select id="wPromptSel" class="btn sm" style="max-width:440px;flex:1;text-align:left">
            ${App.WRITING_PROMPTS.map(p => `<option value="${p.id}" ${p.id===wState.promptId?'selected':''}>[${p.task} · ${p.type}] ${p.prompt.slice(0,58)}...</option>`).join('')}
          </select>
          <span class="exam-timer" id="wTimerDisp">${fmtTime(wState.timerSec)}</span>
          <button class="btn sm" id="btnWTimerToggle">${wState.timerId ? '⏸ 暂停' : '▶ 开始计时'}</button>
          <button class="btn sm" id="btnWTimerReset">↺ 重置</button>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="tag ${meets?'green':'speaking'}" id="wWordBadge">词数：${wc} / ${pObj.minWords}</span>
          <button class="btn sm" id="btnToggleWRef">${wState.showRef ? '收起攻略抽屉' : '📖 展开模板速查'}</button>
        </div>
      </div>

      <div class="${wState.showRef ? 'split-pane' : ''}" style="${wState.showRef ? 'grid-template-columns:1.3fr 0.7fr' : ''}">
        <div>
          <div class="panel" style="padding:14px 16px;margin-bottom:12px">
            <div style="margin-bottom:6px"><span class="tag writing">${esc(pObj.task)} · ${esc(pObj.type)}</span></div>
            <div style="font-family:var(--font-reading);font-size:15px;font-weight:700;margin-bottom:6px">${esc(pObj.prompt)}</div>
            <div style="font-size:12.5px;color:var(--ink-2)">💡 思辨立意提示：${esc(pObj.hint)}</div>
          </div>

          <textarea class="writing-area" id="wEditor" placeholder="在这里写下你的英文作文（推荐 4 段式：Intro → Body 1 PEEL → Body 2 让步/双边 → Conclusion）...">${esc(wState.text)}</textarea>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn" id="btnSaveDraft">💾 保存草稿到历史</button>
              <button class="btn" id="btnCopyEssayPrompt">📋 复制作文 + 考官 Prompt</button>
            </div>
            <button class="btn dark-cta" id="btnGradeWriting" style="height:40px;font-size:13.5px">✨ DeepSeek 四维证据批改</button>
          </div>

          <div id="wReportHost">${renderEvidenceReport(wState.lastReport)}</div>
        </div>

        ${wState.showRef ? `
          <div class="pane" style="max-height:660px">
            <h3 style="font-size:14.5px;margin-bottom:10px;color:var(--sk-writing-fg)">📖 写作速查抽屉（防模板化高分要点）</h3>
            ${App.GUIDES.writing.cards.map(c => `
              <div style="padding:10px 12px;background:var(--ground);border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
                <strong style="font-size:13px;display:block;margin-bottom:4px">${esc(c.h)}</strong>
                <div style="font-size:12.5px;color:var(--ink-2);line-height:1.6">${esc(c.b)}</div>
              </div>
            `).join('')}
            <div style="padding:10px 12px;background:var(--warm-soft);border-left:3px solid var(--warm);border-radius:0 8px 8px 0;font-size:12.5px">
              <strong>高分地道搭配：</strong><br>
              play a pivotal role in · pose a serious threat to · strike a balance between A and B · allocate adequate funds to · bridge the gap · cope with（勿加 up）
            </div>
          </div>
        ` : ''}
      </div>
    `;

    document.getElementById('btnQuickTask1')?.addEventListener('click', () => {
      const t1 = App.WRITING_PROMPTS.find(p => p.task === 'Task 1');
      if(t1){ stopTimer(); wState.promptId = t1.id; wState.timerSec = t1.minutes * 60; wState.lastReport = null; renderWriting(); }
    });
    document.getElementById('btnQuickTask2')?.addEventListener('click', () => {
      const t2 = App.WRITING_PROMPTS.find(p => p.task === 'Task 2');
      if(t2){ stopTimer(); wState.promptId = t2.id; wState.timerSec = t2.minutes * 60; wState.lastReport = null; renderWriting(); }
    });
    document.getElementById('wPromptSel').addEventListener('change', e => {
      stopTimer();
      wState.promptId = e.target.value;
      const np = App.WRITING_PROMPTS.find(p => p.id === wState.promptId);
      wState.timerSec = np.minutes * 60;
      wState.lastReport = null;
      renderWriting();
    });
    document.getElementById('wEditor').addEventListener('input', e => {
      wState.text = e.target.value;
      const n = countWords(wState.text);
      const badge = document.getElementById('wWordBadge');
      badge.textContent = `词数：${n} / ${pObj.minWords}`;
      badge.className = `tag ${n >= pObj.minWords ? 'green' : 'speaking'}`;
    });
    document.getElementById('btnWTimerToggle').addEventListener('click', () => {
      if(wState.timerId){ stopTimer(); }
      else{
        wState.timerId = setInterval(() => {
          if(wState.timerSec > 0){
            wState.timerSec--;
            const el = document.getElementById('wTimerDisp');
            if(el) el.textContent = fmtTime(wState.timerSec);
          }else{ stopTimer(); App.toast('⏰ 写作时间到！请留 3 分钟查语法红线'); }
        }, 1000);
      }
      renderWriting();
    });
    document.getElementById('btnWTimerReset').addEventListener('click', () => {
      stopTimer(); wState.timerSec = pObj.minutes * 60; renderWriting();
    });
    document.getElementById('btnToggleWRef').addEventListener('click', () => {
      wState.showRef = !wState.showRef; renderWriting();
    });
    document.getElementById('btnSaveDraft').addEventListener('click', () => {
      if(!wState.text.trim()){ App.toast('请先写点内容再保存'); return; }
      App.Store.state.drafts.unshift({
        id: App.Store.uid('dr'), promptId: pObj.id, task: pObj.task,
        prompt: pObj.prompt, text: wState.text, wordCount: countWords(wState.text),
        updatedAt: new Date().toISOString(), aiReport: wState.lastReport
      });
      App.Store.save();
      App.toast('草稿已保存到写作历史');
    });
    document.getElementById('btnCopyEssayPrompt').addEventListener('click', () => {
      const txt = `请作为资深雅思考官，按 TR/TA、CC、LR、GRA 四维标准批改我的 ${pObj.task} 作文，每项必须引用我的原句作为证据，并给出 3 句 Band 7.5+ 升级改写：\n\n题目：${pObj.prompt}\n\n我的作文（${countWords(wState.text)}词）：\n${wState.text}`;
      App.copyText(txt, '已复制题目、作文与考官 Prompt');
    });
    document.getElementById('btnGradeWriting').addEventListener('click', async () => {
      if(countWords(wState.text) < 20){ App.toast('请至少写 20 个英文词后再批改'); return; }
      if(!App.Store.getApiKey()){ App.openApiModal(); App.toast('请先配置 DeepSeek Key（或点左侧免费复制到外部 AI）'); return; }
      const btn = document.getElementById('btnGradeWriting');
      btn.disabled = true; btn.textContent = '⏳ DeepSeek 批改中...';
      try{
        const rep = await App.AI.gradeWriting(pObj.task, pObj.prompt, wState.text);
        wState.lastReport = rep;
        App.Store.state.drafts.unshift({
          id: App.Store.uid('dr'), promptId: pObj.id, task: pObj.task,
          prompt: pObj.prompt, text: wState.text, wordCount: countWords(wState.text),
          updatedAt: new Date().toISOString(), aiReport: rep
        });
        App.Store.save();
        renderWriting();
        App.toast('批改完成并已存入写作历史');
      }catch(err){
        App.toast('批改失败：' + err.message);
      }finally{
        btn.disabled = false; btn.textContent = '✨ DeepSeek 四维证据批改';
      }
    });
  }

  App.renderWriting = renderWriting;
  App.renderWritingEvidence = renderEvidenceReport;
})(window.IeltsApp);
