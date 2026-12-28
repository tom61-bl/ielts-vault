/* DeepSeek BYOK Client + External AI Read-Only Prompt Exporter (Joe Speaking style) */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';

  function stripCodeFence(text){
    return String(text || '').trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
  }

  async function callDeepSeekJSON(systemPrompt, userPrompt, retry = 1){
    const key = App.Store.getApiKey();
    const useWorkerProxy = App.Cloud && App.Cloud.getHealth().ok && (App.Cloud.getHealth().features?.deepseek || key);

    let raw = '';
    if(useWorkerProxy){
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: App.Cloud.headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ system: systemPrompt, user: userPrompt, temperature: 0.3 })
      });
      const data = await res.json().catch(() => ({}));
      if(!res.ok) throw new Error(data.message || data.error || `API 错误 (${res.status})`);
      raw = data.content || '';
    }else{
      if(!key) throw new Error('NO_KEY');
      const res = await fetch(DEEPSEEK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3
        })
      });
      if(!res.ok){
        const errText = await res.text().catch(() => '');
        throw new Error(`DeepSeek API 错误 (${res.status}): ${errText.slice(0, 160)}`);
      }
      const data = await res.json();
      raw = data?.choices?.[0]?.message?.content || '';
    }
    try{
      return JSON.parse(stripCodeFence(raw));
    }catch(parseErr){
      if(retry > 0){
        return callDeepSeekJSON(systemPrompt + '\nCRITICAL: Return valid JSON only.', userPrompt, retry - 1);
      }
      return { _rawFallback: raw };
    }
  }

  async function gradeWriting(task, prompt, essay){
    const sys = `You are a strict certified IELTS Writing examiner. Grade the essay objectively based on official 4 criteria (TR_TA, CC, LR, GRA).
CRITICAL: For every criterion, quote exact phrases from the student's essay as "evidence". Do NOT invent text not written by the student.
Return JSON strictly matching:
{
  "overall_band": 6.5,
  "cefr": "B2",
  "doing_well": ["bullet 1", "bullet 2"],
  "work_on_next": ["bullet 1", "bullet 2"],
  "criteria": {
    "TR_TA": { "band": 6.5, "evidence": "quote...", "advice": "Chinese advice" },
    "CC":    { "band": 6.5, "evidence": "quote...", "advice": "Chinese advice" },
    "LR":    { "band": 6.0, "evidence": "quote...", "advice": "Chinese advice" },
    "GRA":   { "band": 6.5, "evidence": "quote...", "advice": "Chinese advice" }
  },
  "sentence_fixes": [
    { "original": "exact student sentence", "improved": "Band 7.5+ upgrade", "reason": "Chinese explanation" }
  ]
}`;
    return callDeepSeekJSON(sys, `Task: ${task}\nPrompt: ${prompt}\n\nStudent Essay:\n${essay}`);
  }

  async function getSpeakingDrillFollowUp(part, question, userAnswer){
    // Fallback local smart drilling if no API key
    const key = App.Store.getApiKey();
    const wc = (userAnswer || '').trim().split(/\s+/).filter(Boolean).length;
    if(!key){
      if(wc < 22){
        return {
          needs_drill: true,
          follow_up: part === 'Part 1'
            ? "That's quite brief—could you tell me why you feel that way, and give a specific example from your daily life?"
            : "Could you elaborate a bit more on that? What concrete example or real-life consequence illustrates your point?"
        };
      }
      return { needs_drill: false, follow_up: '' };
    }

    const sys = `You are a realistic IELTS Speaking examiner. Decide if the candidate's answer is too short, vague, or lacks reasoning/examples.
If yes, ask ONE short, natural examiner follow-up question ("Why?", "Can you give an example?", etc.) to drill deeper.
Return JSON: { "needs_drill": true|false, "follow_up": "..." }`;
    try{
      return await callDeepSeekJSON(sys, `Part: ${part}\nQuestion: ${question}\nCandidate Answer (${wc} words): ${userAnswer}`);
    }catch(e){
      return { needs_drill: wc < 22, follow_up: "Why do you think that is? Could you give a concrete example?" };
    }
  }

  async function gradeSpeaking(topicTitle, transcriptPairs){
    const sys = `You are a strict IELTS Speaking examiner inspired by Joe Speaking's evidence-based reports.
Note: The candidate's answers may come from voice-to-text (Win+H or Web Speech), so IGNORE minor punctuation/capitalization issues and focus on Fluency & Coherence (FC), Lexical Resource (LR), Grammatical Range & Accuracy (GRA), and Intelligibility/Phrasing (PRON_EST).
CRITICAL: Cite exact quotes from the candidate's transcript as "evidence".
Return JSON strictly matching:
{
  "overall_band": 6.5,
  "cefr": "B2",
  "doing_well": ["Chinese point 1", "Chinese point 2"],
  "work_on_next": ["Chinese point 1", "Chinese point 2"],
  "criteria": {
    "FC":       { "band": 6.5, "evidence": "quote...", "advice": "Chinese advice" },
    "LR":       { "band": 6.0, "evidence": "quote...", "advice": "Chinese advice" },
    "GRA":      { "band": 6.5, "evidence": "quote...", "advice": "Chinese advice" },
    "PRON_EST": { "band": 6.5, "evidence": "estimated from phrasing/clarity", "advice": "Chinese advice" }
  },
  "sentence_fixes": [
    { "original": "exact candidate sentence", "improved": "Natural Band 7.5+ spoken upgrade", "reason": "Chinese explanation" }
  ]
}`;
    const formatted = transcriptPairs.map((p, i) => `Q${i+1} (${p.part}): ${p.q}\nCandidate: ${p.a}`).join('\n\n');
    return callDeepSeekJSON(sys, `Topic: ${topicTitle}\n\n${formatted}`);
  }

  function buildWeeklyPrompt(){
    const st = App.Store.state;
    const daysLeft = Math.max(0, Math.ceil((new Date(st.goal.examDate) - Date.now()) / 86400000));
    const rAttempts = st.attempts.filter(a => a.skill === 'reading');
    const lAttempts = st.attempts.filter(a => a.skill === 'listening');
    const avg = arr => arr.length ? Math.round(arr.reduce((s, a) => s + (a.score / a.total) * 100, 0) / arr.length) + '%' : '暂无记录';
    const openMistakes = st.mistakes.filter(m => !m.mastered).slice(0, 12);
    const colorMap = { red: '🔴没听清/没读懂', blue: '🔵陷阱/改口', green: '🟢同义替换卡壳' };
    const latestDraft = st.drafts[0];
    const latestSpeak = st.speakingHistory[0];
    const recentVocab = st.vocab.slice(0, 15).map(v => `${v.word}（${v.meaning}）`).join('、');

    let md = `# 我的雅思备考学习档案（请作为我的私人家教深度复盘）\n\n`;
    md += `## 1. 目标与进度（Goal Coach）\n`;
    md += `- 目标分数：Band ${st.goal.targetBand} ｜ 距离考试：${daysLeft} 天（考试日 ${st.goal.examDate}）\n`;
    md += `- 阅读练习：${rAttempts.length} 次（平均正确率 ${avg(rAttempts)}）\n`;
    md += `- 听力练习：${lAttempts.length} 次（平均正确率 ${avg(lAttempts)}）\n`;
    md += `- 写作草稿：${st.drafts.length} 篇 ｜ 口语模考：${st.speakingHistory.length} 次 ｜ 30天打卡：${st.days.length}/30 天\n\n`;

    md += `## 2. 未攻克错题清单（共 ${openMistakes.length} 条）\n`;
    if(openMistakes.length){
      openMistakes.forEach((m, i) => {
        md += `${i+1}. [${m.skill.toUpperCase()} · ${colorMap[m.color] || '🔵'}] ${m.setTitle} Q${m.qNum}：我填了「${m.userAns || '空'}」，正解「${m.rightAns}」｜ 题干：${m.stem}${m.note ? ' ｜ 我的复盘：' + m.note : ''}\n`;
      });
    }else{
      md += `（目前暂无未攻克错题）\n`;
    }

    if(latestDraft){
      md += `\n## 3. 最近一篇写作（${latestDraft.task} · ${latestDraft.wordCount} 词）\n`;
      md += `- 题目：${latestDraft.prompt}\n- 正文：\n${latestDraft.text}\n`;
    }

    if(latestSpeak){
      md += `\n## 4. 最近一次口语模考（${latestSpeak.topic}）\n`;
      (latestSpeak.pairs || []).forEach((p, i) => {
        md += `- Q${i+1} (${p.part}): ${p.q}\n  My Answer: ${p.a}\n`;
      });
    }

    md += `\n## 5. 最近收藏的生词与同义替换\n${recentVocab || '暂无'}\n\n`;
    md += `---\n## 请你作为资深雅思考官与个人导师，严格按以下结构给我诊断：\n`;
    md += `1. **DOING WELL（做得好的地方）**：必须引用我上面的具体数据/错题/原句作为证据。\n`;
    md += `2. **WORK ON NEXT（最拖后腿的 2 个核心短板）**：指出具体是哪类题型、哪种陷阱或哪类语法/搭配习惯在扣分。\n`;
    md += `3. **原句升级（如果有写作或口语）**：挑出 3 句最值得改写的原句，给出 \`原句 → Band 7.5+ 改写 + 原因\`。\n`;
    md += `4. **下周 7 天每日 30 分钟精准纠偏处方**（考虑我时间碎片化，单次任务不超过 25 分钟）。\n`;
    return md;
  }

  async function runPersonalTutor(){
    const promptText = buildWeeklyPrompt();
    const sys = `You are a personal IELTS Coach (inspired by Cathoven Catbot & Joe Speaking). Analyze the student's real 4-skill study data and return JSON:
{
  "headline": "One-sentence Chinese diagnosis",
  "estimated_readiness": "e.g. 6.0 -> 7.0 冲刺期",
  "doing_well": ["evidence-backed point 1", "point 2"],
  "work_on_next": ["specific bottleneck 1", "bottleneck 2"],
  "next_3_days_plan": ["Day 1 (25m): ...", "Day 2 (25m): ...", "Day 3 (25m): ..."]
}`;
    return callDeepSeekJSON(sys, promptText);
  }

  App.AI = {
    gradeWriting,
    getSpeakingDrillFollowUp,
    gradeSpeaking,
    buildWeeklyPrompt,
    runPersonalTutor
  };
})(window.IeltsApp);
