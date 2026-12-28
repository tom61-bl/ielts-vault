/* View: Personal Tutor & Goal Coach (Cathoven 4-Skill Hub + Joe Speaking Goal Coach & External AI Bridge) */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const esc = s => App.esc(s);

  function renderTutor(){
    const root = document.getElementById('view-tutor');
    if(!root) return;
    const st = App.Store.state;

    const daysLeft = Math.max(0, Math.ceil((new Date(st.goal.examDate) - Date.now()) / 86400000));
    const rAtt = st.attempts.filter(a => a.skill === 'reading');
    const lAtt = st.attempts.filter(a => a.skill === 'listening');
    const avg = arr => arr.length ? Math.round(arr.reduce((s, a) => s + (a.score / a.total) * 100, 0) / arr.length) + '%' : '待开启';
    const isFreshUser = !st.attempts.length && !st.drafts.length && !st.speakingHistory.length;
    const rMistakes = st.mistakes.filter(m => m.skill === 'reading' && !m.mastered).length;
    const lMistakes = st.mistakes.filter(m => m.skill === 'listening' && !m.mastered).length;
    const masteredTpl = st.templates.filter(t => t.mastery === 2).length;
    const dueVocab = st.vocab.filter(v => !v.nextReview || v.nextReview <= Date.now()).length;

    const latestTutor = st.tutorNotes[0];

    root.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="kicker">Personal AI Tutor · Goal Coach · 4-Skill Hub</div>
          <h1>你的雅思个人导师工作台 · <em>只留四科与真实进度</em></h1>
          <p class="sub">每科独立刷题并沉淀历史记录；总控台汇总你的四科错题、作文与口语转写，一键复制喂给外部 AI（ChatGPT / Claude / 豆包 / Kimi）或直连 DeepSeek 生成证据化周报。</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn dark-cta" id="btnCopyWeeklyPrompt">📋 一键复制本周学习摘要 / 错题与作文（含 Prompt）</button>
          <button class="btn amber" id="btnRunDeepSeekTutor">✨ DeepSeek 站内诊断</button>
        </div>
      </div>

      <!-- Goal Coach Banner -->
      <div class="goal-banner">
        <div class="goal-pills">
          <div class="goal-stat">
            <span class="val amber">Band ${esc(st.goal.targetBand)}</span>
            <span class="lbl">目标总分</span>
          </div>
          <div class="goal-stat">
            <span class="val">${daysLeft} 天</span>
            <span class="lbl">距考试 (${esc(st.goal.examDate)})</span>
          </div>
          <div class="goal-stat">
            <span class="val">${st.days.length}/30</span>
            <span class="lbl">30天开口打卡</span>
          </div>
          <div class="goal-stat">
            <span class="val">${st.mistakes.filter(m => !m.mastered).length}</span>
            <span class="lbl">待攻克三色错题</span>
          </div>
          <div class="goal-stat">
            <span class="val">${dueVocab}</span>
            <span class="lbl">待复习语境生词</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <label style="font-size:12px;color:var(--ink-3)">目标分</label>
          <select id="goalBandSel" class="btn sm" style="width:72px">
            ${[6.0, 6.5, 7.0, 7.5, 8.0].map(b => `<option value="${b}" ${Number(st.goal.targetBand)===b?'selected':''}>${b.toFixed(1)}</option>`).join('')}
          </select>
          <label style="font-size:12px;color:var(--ink-3)">考试日</label>
          <input type="date" id="goalDateInput" class="btn sm" value="${esc(st.goal.examDate)}" style="width:136px">
        </div>
      </div>

      <!-- Beginner 3-Step Starter Path (shown when fresh) -->
      ${isFreshUser ? `
      <div class="panel" style="margin-bottom:18px;border-left:3px solid var(--cta-amber);padding:14px 18px">
        <div style="font-size:12px;font-weight:700;color:var(--cta-amber);margin-bottom:6px">👋 第一次来？推荐 3 步快速上手（约 25 分钟）</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <button class="btn sm" data-quick-go="reading">1. 先做 1 篇阅读热身（划词/高亮）</button>
          <span style="color:var(--ink-3)">→</span>
          <button class="btn sm" data-quick-go="listening">2. 再听 1 节听力（抓改口诱饵）</button>
          <span style="color:var(--ink-3)">→</span>
          <button class="btn sm" data-quick-go="speaking">3. 试 1 轮口语模考（自动追问）</button>
        </div>
      </div>` : ''}

      <!-- 4-Skill Cards -->
      <div class="sec-head">
        <h2>四科备考工作台（点击进入刷题与本科历史记录）</h2>
        <span style="font-size:12.5px;color:var(--ink-3)">底部「📚 生词本」全站随时可用</span>
      </div>
      <div class="grid-4">
        <div class="skill-card" data-go="listening">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div class="skill-icon listening">🎧</div>
            <span class="tag listening">Listening</span>
          </div>
          <h3>听力精听 <span>→</span></h3>
          <div class="skill-metric">${avg(lAtt)}</div>
          <div class="skill-sub">已练 ${lAtt.length} 次 · 待攻克错题 ${lMistakes} 道 · 三遍精听/本地 MP3</div>
        </div>

        <div class="skill-card" data-go="reading">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div class="skill-icon reading">📖</div>
            <span class="tag reading">Reading</span>
          </div>
          <h3>阅读真题卷 <span>→</span></h3>
          <div class="skill-metric">${avg(rAtt)}</div>
          <div class="skill-sub">已练 ${rAtt.length} 次 · 待攻克错题 ${rMistakes} 道 · 划词高亮/收生词</div>
        </div>

        <div class="skill-card" data-go="writing">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div class="skill-icon writing">✍️</div>
            <span class="tag writing">Writing</span>
          </div>
          <h3>写作思辨台 <span>→</span></h3>
          <div class="skill-metric">${st.drafts.length} 篇</div>
          <div class="skill-sub">Task 1/2 计时字数 · 模板抽屉 · DeepSeek 四维证据批改</div>
        </div>

        <div class="skill-card" data-go="speaking">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div class="skill-icon speaking">🗣️</div>
            <span class="tag speaking">Speaking</span>
          </div>
          <h3>口语模考 & 骨架 <span>→</span></h3>
          <div class="skill-metric">${st.speakingHistory.length} 次模考</div>
          <div class="skill-sub">Part 1→2→3 动态追问 · 白猫骨架掌握 ${masteredTpl}/${st.templates.length}</div>
        </div>
      </div>

      <!-- Personal Tutor Output Area -->
      <div class="sec-head">
        <h2>个人导师诊断报告（证据化复盘）</h2>
        <span style="font-size:12px;color:var(--ink-3)">免 API 可一键复制到外部 AI，或填入 DeepSeek Key 站内直出</span>
      </div>
      <div id="tutorReportArea">
        ${latestTutor ? renderTutorReportCard(latestTutor) : `
          <div class="panel">
            <p style="font-size:14px;color:var(--ink-2);margin-bottom:10px">还没有生成过站内周报。你可以直接点击<strong>上方</strong> <strong>「📋 一键复制本周学习摘要」</strong>，把四科数据免费粘贴到 <strong>ChatGPT / Claude / 豆包 / Kimi / DeepSeek</strong> 获取深度诊断；或者点<strong>右上角</strong> <code>☁️ 云同步/口令</code> 填入 DeepSeek Key 后点击 <strong>「✨ DeepSeek 站内诊断」</strong>。</p>
            <details style="margin-top:8px">
              <summary style="cursor:pointer;font-size:12.5px;color:var(--accent);font-weight:600">预览当前将被复制的学习档案 Prompt</summary>
              <pre style="margin-top:10px;padding:12px;background:var(--ground);border:1px solid var(--line);border-radius:8px;font-family:var(--font-mono);font-size:11.5px;white-space:pre-wrap;max-height:260px;overflow-y:auto">${esc(App.AI.buildWeeklyPrompt())}</pre>
            </details>
          </div>
        `}
      </div>
    `;

    // Bind events
    root.querySelectorAll('.skill-card').forEach(el => {
      el.addEventListener('click', () => App.navigate(el.dataset.go));
    });
    root.querySelectorAll('[data-quick-go]').forEach(el => {
      el.addEventListener('click', () => App.navigate(el.dataset.quickGo));
    });

    document.getElementById('goalBandSel').addEventListener('change', e => {
      st.goal.targetBand = Number(e.target.value);
      App.Store.save();
      renderTutor();
      App.toast('已更新目标分数');
    });

    document.getElementById('goalDateInput').addEventListener('change', e => {
      if(e.target.value){
        st.goal.examDate = e.target.value;
        App.Store.save();
        renderTutor();
        App.toast('已更新考试日期');
      }
    });

    document.getElementById('btnCopyWeeklyPrompt').addEventListener('click', () => {
      const md = App.AI.buildWeeklyPrompt();
      App.copyText(md, '✅ 已复制本周学习摘要与考官 Prompt，直接粘贴给外部 AI 即可！');
    });

    document.getElementById('btnRunDeepSeekTutor').addEventListener('click', async () => {
      if(!App.Store.getApiKey()){
        App.openApiModal();
        App.toast('请先填写 DeepSeek API Key（或直接点左侧按钮免费复制给外部 AI）');
        return;
      }
      const btn = document.getElementById('btnRunDeepSeekTutor');
      btn.disabled = true;
      btn.textContent = '⏳ 导师分析中...';
      try{
        const rep = await App.AI.runPersonalTutor();
        st.tutorNotes.unshift({ id: App.Store.uid('tn'), date: new Date().toLocaleString(), report: rep });
        App.Store.save();
        renderTutor();
        App.toast('个人导师周报已生成');
      }catch(err){
        App.toast('诊断失败：' + err.message);
      }finally{
        btn.disabled = false;
        btn.textContent = '✨ DeepSeek 站内诊断';
      }
    });
  }

  function renderTutorReportCard(item){
    const r = item.report || {};
    if(r._rawFallback){
      return `<div class="panel"><div class="tag">原始返回</div><pre style="margin-top:8px;white-space:pre-wrap;font-size:13px">${esc(r._rawFallback)}</pre></div>`;
    }
    return `
      <div class="report-card">
        <div class="band-hero">
          <div>
            <div class="tag speaking" style="margin-bottom:6px">个人导师诊断 · ${esc(item.date)}</div>
            <h3 style="font-size:18px;font-weight:700">${esc(r.headline || '本周学习复盘')}</h3>
          </div>
          <div style="text-align:right">
            <div class="tag green">${esc(r.estimated_readiness || '持续推进中')}</div>
          </div>
        </div>
        <div class="summary-cols">
          <div class="summary-box well">
            <h4>DOING WELL · 保持优势</h4>
            <ul style="padding-left:16px">${(r.doing_well || []).map(x => `<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ul>
          </div>
          <div class="summary-box next">
            <h4>WORK ON NEXT · 核心短板</h4>
            <ul style="padding-left:16px">${(r.work_on_next || []).map(x => `<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ul>
          </div>
        </div>
        ${(r.next_3_days_plan && r.next_3_days_plan.length) ? `
          <div style="margin-top:12px">
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-3);margin-bottom:6px;font-weight:700">NEXT 3 DAYS ACTION PLAN</div>
            ${r.next_3_days_plan.map(p => `<div class="hist-row" style="margin-bottom:6px;font-size:13px">${esc(p)}</div>`).join('')}
          </div>` : ''}
      </div>`;
  }

  App.renderTutor = renderTutor;
})(window.IeltsApp);
