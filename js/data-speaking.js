/* Speaking Vault Data (26 templates + 10 sample answers) & 4-Skill Concise Guides */
window.IeltsApp = window.IeltsApp || {};

window.IeltsApp.SPEAKING_CATEGORIES = {
  A: 'A · 表态 + 让步（观点题开场，先立后转）',
  B: 'B · 分类列举（“群体/人们”类问题，防止大脑空白）',
  C: 'C · 对比与取舍（比“我觉得”高级得多的论证）',
  D: 'D · 因果与解释（“为什么”类问题的多种打法）',
  E: 'E · 时间与趋势（“变化”类问题专用）',
  F: 'F · 细节润色（让答案有质感，不空）',
  CUSTOM: '自建 · 我的专项语料与套路'
};

window.IeltsApp.DEFAULT_TEMPLATES = [
  {uid:'t01',cat:'A',name:'现实反差',source:'套路 01',bone:"We might like to imagine that ____, but that's far from the case. ____",use:'凡是“大家都以为…其实不然”的题。教育、习惯、社会现象',egEn:"We might like to imagine that the earlier a child starts learning a language, the better, but that's far from the case.",egCn:'动机和师资比“早”重要得多。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t02',cat:'A',name:'过犹不及',source:'套路 14',bone:'Admittedly, ____. It is still important to know that too much of anything is bad, even broccoli. So if ____, the risks probably outweigh any benefits.',use:'评价某习惯/现象的好坏，或 A/B 选择题的“都不极端”',egEn:'Admittedly, taking photos in public is usually harmless. It is still important to know that too much of anything is bad, even broccoli.',egCn:'不看场合地拍，风险就超过好处。',note:'',fav:true,mastery:0,custom:false},
  {uid:'t03',cat:'A',name:'意义升华',source:'套路 43',bone:"When I ____, I'm not just ____, but ____. That's how I ____.",use:'任何“这事有什么意义”的题。最高频的加分结构，把行为拔高一层',egEn:"When I stick to a daily routine, I'm not just managing my time, but cultivating self-discipline. That's how I minimize procrastination.",egCn:'把普通行为从表面抬升到深层意义。',note:'',fav:true,mastery:0,custom:false},
  {uid:'t04',cat:'A',name:'本质归因',source:'句型 29',bone:'Perhaps the real ____ lies not in ____, but in ____.',use:'Part 3 深水区。问“根本原因/解决之道是什么”时用，立刻显得有思想',egEn:'Perhaps the solution lies not in perfect harmony, but in learning to navigate dissonance.',egCn:'否定浅层归因，提出更深层本质。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t05',cat:'B',name:'三类人',source:'套路 21',bone:"____ could be busy with a variety of things. Some ____, others ____, and still others ____. Whatever ____, it's important to ____.",use:'What do people usually… / Why do some people…。Part 3 出现率最高的题眼',egEn:'Some become addicts as a way to self-medicate depression; others to cope with stressful jobs; still others to ward off the pain of aimlessness.',egCn:'把一群人拆成三拨，防大脑空白。',note:'',fav:true,mastery:0,custom:false},
  {uid:'t06',cat:'B',name:'两大类细分',source:'套路 42',bone:'a variety of ____ ranging from A like ____ and ____, to B like ____ and ____',use:'What kinds of… / What do you usually…。比“三类人”更省时间，词汇要求更高',egEn:'I do a variety of things in my spare time ranging from indoor activities like reading novels, to outdoor ones like hiking.',egCn:'两极范围列举，自然展现词汇广度。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t07',cat:'B',name:'因人而异',source:'万金油 19',bone:'It is hard to make a generalization on ____, since it can vary based on ____. Some tend to ____, while others ____. Ultimately, it depends heavily on ____.',use:'任何“人们会怎样反应/怎么选”的题。万能兜底，永远有话说',egEn:'It is hard to make a generalization on how people react when they get lost, since it can vary based on their personality.',egCn:'拒绝以偏概全，自然引出分类讨论。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t08',cat:'B',name:'各有优势',source:'套路 35',bone:"I don't have a strong preference for either ____ or ____. Both have their advantages. ____ offers ____. However, ____ provides ____. Ultimately, my choice depends on ____.",use:'A or B 二选一，且你两边都想说。比硬选一边更安全',egEn:'Both have their advantages. A personal garden offers privacy and comfort. However, a public one provides the chance to meet people.',egCn:'中立平衡结构，适合对比类问题。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t09',cat:'C',name:'并列互补',source:'套路（中立派）',bone:"Both A and B are equally crucial. It's not a matter of one being more important than the other, but rather how they complement each other. A is essential because ____. On the other hand, B is equally vital as it ____. They work in tandem, each fulfilling a unique and irreplaceable role.",use:'“A 和 B 哪个更重要”。专门为二元对立题开发的高分结构',egEn:"It's not a matter of one being more important than the other, but rather how they complement each other.",egCn:'用 work in tandem 替代简单并列。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t10',cat:'C',name:'以长补短',source:'句型 04',bone:'____ may lack in ____, but it makes up for in ____.',use:'新旧对比（纸质书 vs 电子书、线下 vs 线上）。先认短板再翻盘，逻辑最漂亮',egEn:'A paper map may lack in real-time updates, but it makes up for in reliability.',egCn:'精准让步并反杀。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t11',cat:'C',name:'轻重两极',source:'句型 27',bone:'For ____, ____ is, at best, ____, and at worst, ____.',use:'论证某事的必要性/危害。一句话给出最好与最坏两种后果',egEn:'Not preparing is, at best, a missed opportunity, and at worst, a recipe for a stressful and confusing experience.',egCn:'at best / at worst 极强表达张力。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t12',cat:'C',name:'艰难选择',source:'套路 33',bone:"It's a tough choice, honestly. But if I had to pick just one, I'd say ____.",use:'Part 1 让你二选一，但你两个都喜欢。拖延 2 秒换思考时间，且显得真诚',egEn:"I love doing so many things. But if I had to pick just one, I'd say reading a book.",egCn:'口语感极强的自然过渡。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t13',cat:'D',name:'创伤回避',source:'套路（一朝被蛇咬）',bone:'One significant reason why ____ can be a past traumatic experience like ____. This experience has created a mental link between ____ and negative emotions. The thought of ____ brings back those emotions, making it seem daunting.',use:"Why don't some people like…。心理机制型解释，比“因为没时间”高级一档",egEn:'This experience has created a mental link between social interactions and negative emotions such as anxiety.',egCn:'用心理联结解释回避行为。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t14',cat:'D',name:'心流',source:'套路（克拉申演讲）',bone:"____ is compelling, extremely interesting. So interesting ____ forget that there's anything else going on in the world. When ____, ____ is in a state of flow: the sense of time diminishes, the sense of self diminishes, only the activity counts.",use:'描述热爱/爱好/专注的人。Part 2 描述人物或活动的高级素材',egEn:'When taking care of the plants, he is in a state of flow. Only the activity counts.',egCn:'极富画面感的沉浸式描述。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t15',cat:'D',name:'长期主义',source:'套路 07',bone:'A ____ is very patient and ____ one step at a time. S/he knows that to ____, s/he has to work for it bit by bit — more of a marathon runner than a sprinter. The reward comes not through speed but through stamina.',use:'描述成功者/学习者/创业者。Part 2 人物题的骨架',egEn:'A good language learner builds mastery one step at a time — more of a marathon runner than a sprinter.',egCn:'马拉松 vs 短跑选手的绝佳隐喻。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t16',cat:'D',name:'挤占时间',source:'套路 11',bone:'____ takes time away from ____. It goes without saying that the more ____, the less ____. This may lead to ____.',use:'论证某行为的隐性代价。拍照、刷手机、加班都能套',egEn:'The more time tourists spend framing shots, the less time they have to simply be present.',egCn:'机会成本视角，切中要害。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t17',cat:'E',name:'通常 + 例外',source:'句型 19',bone:"I don't typically ____, but occasionally, when ____, I might ____. Generally, though, I ____.",use:'How often / Do you often…。答案立刻脱离 “yes I do” 的平庸区',egEn:"I don't typically go to bed late, but occasionally, when a deadline approaches, I might stay up past midnight.",egCn:'先说常态再给例外，回答更真实。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t18',cat:'E',name:'不及当年',source:'套路 37',bone:"While I don't ____ as ____ as I did ____, I still make an effort to ____.",use:'过去 vs 现在。承认变化但保留态度，比“现在没时间了”有分寸',egEn:"While I don't send messages as constantly as I did in my teens, I still make an effort to text my close circle.",egCn:'优雅衔接过去时与现在时。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t19',cat:'E',name:'鲜明对比',source:'句型 14',bone:'____, which starkly contrast with ____.',use:'今昔对比。一个词 starkly 就把画面拉出来了',egEn:'The mornings of my childhood were filled with simplicity, which starkly contrast with the hustle of my mornings now.',egCn:'非限制性定语从句 + 高级副词。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t20',cat:'E',name:'趋势兴起',source:'句型 25',bone:'____ has become extremely common with the rise of ____.',use:'Is … popular in your country? 科技、消费、生活方式类必背',egEn:'Sending text messages has become extremely common with the rise of smartphones.',egCn:'现象 + 时代驱动力。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t21',cat:'E',name:'迟早',source:'句型 09',bone:'It is only a matter of time before ____.',use:'预测类。语言消失、行业变化、习惯消亡',egEn:'It is only a matter of time before some of the less-spoken languages disappear.',egCn:'地道预测句式。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t22',cat:'E',name:'反问强调',source:'句型 24',bone:'What better way to ____ than to ____?',use:'表达偏爱。比 “I like it very much” 强一个档',egEn:'What better way to start a childhood morning than to enjoy some cartoons?',egCn:'修辞反问拉升语调表现力。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t23',cat:'F',name:'定性',source:'句型 13',bone:'It is the kind of ____ that ____.',use:'解释某物为何让你舒服/上瘾',egEn:'It is the kind of relaxed activity that allows me to shut out the outside world.',egCn:'精准定义体验质感。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t24',cat:'F',name:'目的',source:'句型 11',bone:'____ so as not to ____.',use:'解释某个行为的分寸感。比 “because” 更书面',egEn:'I often delay my response so as not to break my focus.',egCn:'简练的目的状语结构。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t25',cat:'F',name:'区别所在',source:'句型 30',bone:'____ is an area where A really distinguishes themselves from B.',use:'论证某能力的价值（求职、留学、跨文化）',egEn:'Cultural awareness is an area where a bilingual candidate really distinguishes themselves from their peers.',egCn:'突出竞争优势的精准句型。',note:'',fav:false,mastery:0,custom:false},
  {uid:'t26',cat:'F',name:'随情境而异',source:'句型 23',bone:'____ can vary greatly depending on ____. If ____, ____. But if ____, ____.',use:'Is … the same…? / 比较类。工作日 vs 周末、线上 vs 线下',egEn:"My morning routine can vary greatly depending on whether it's a weekday or a weekend.",egCn:'条件分叉，自然拉长回答长度。',note:'',fav:false,mastery:0,custom:false}
];

window.IeltsApp.DEFAULT_ANSWERS = [
  {uid:'a01',part:'Part 3',topic:'喜欢拍照的人',qEn:'How do you feel when strangers accidentally walk into your photo?',qCn:'别人走进镜头，你怎么看？',recipes:['t01'],body:"We might like to imagine that people would get annoyed immediately when someone photobombs their shot, but that's far from the case. Most of the time, in a busy public space, it's totally understandable. In fact, a passerby smiling awkwardly can sometimes make the photo feel even more authentic and memorable.",note:'结构：套路 01 反差开场 + 正面举例。',fav:false},
  {uid:'a02',part:'Part 3',topic:'喜欢拍照的人',qEn:'Why do tourists love taking photos when they travel?',qCn:'游客为什么爱拍照？',recipes:['t03'],body:"When tourists snap photos at a landmark, they're not just capturing a pretty view, but preserving a fleeting emotion they never want to forget. That's how they turn a brief trip into a lasting personal story they can revisit years later.",note:'结构：套路 43 意义升华。',fav:true},
  {uid:'a03',part:'Part 3',topic:'喜欢拍照的人',qEn:'Is it acceptable to take photos everywhere?',qCn:'到处拍照都可以吗？',recipes:['t02'],body:"Admittedly, taking photos in public is usually harmless and helps us document daily life. However, it is still important to know that too much of anything is bad, even broccoli. So if people photograph everywhere without reading the situation—like in hospitals or private ceremonies—the risks to others' privacy probably outweigh any benefits.",note:'结构：套路 14 过犹不及。',fav:true},
  {uid:'a04',part:'Part 3',topic:'喜欢拍照的人',qEn:'What kinds of photos do people usually take?',qCn:'人们常拍什么照片？',recipes:['t06'],body:"People take a variety of photos in daily life ranging from casual everyday moments like meals and pets, to major milestones like graduations and family reunions.",note:'结构：套路 42 两大类细分。',fav:false},
  {uid:'a05',part:'Part 3',topic:'喜欢拍照的人',qEn:'Why are some people obsessed with taking pictures?',qCn:'为什么有人热衷拍照？',recipes:['t04'],body:"Perhaps the real appeal of photography lies not in owning a perfect image, but in the sense of control it gives us over passing time. It lets people feel that a good moment won't simply slip away.",note:'结构：句型 29 本质归因。',fav:false},
  {uid:'a06',part:'Part 3',topic:'喜欢拍照的人',qEn:'What are the downsides of taking photos constantly?',qCn:'不停拍照有什么坏处？',recipes:['t16'],body:"Constantly looking through a lens takes time away from actually experiencing the moment. It goes without saying that the more time tourists spend framing shots, the less time they have to simply be present. This may lead to a strange paradox where they have hundreds of pictures but very few genuine memories.",note:'结构：套路 11 挤占时间。',fav:false},
  {uid:'a07',part:'护理健康',topic:'护理 / 老人',qEn:'Why do some elderly people refuse help from others?',qCn:'为什么有些老人拒绝别人帮忙？',recipes:['t13'],body:"One significant reason why some seniors resist assistance can be a past traumatic experience, such as a bad fall or a long hospital stay. This experience has created a mental link between being cared for and losing their independence. So the very thought of accepting help brings back that fear of helplessness, making it seem daunting.",note:'专业迁移：创伤回避解释跌倒后的自主性丧失焦虑。',fav:true},
  {uid:'a08',part:'护理健康',topic:'护理 / 职业素养',qEn:'Is it important for nurses to be patient?',qCn:'耐心对护士来说重要吗？',recipes:['t03'],body:"Absolutely. When a nurse slows down to listen to an anxious patient, they're not just waiting for an answer, but giving that person the space to preserve their dignity. That's how genuine trust is built in a clinical setting.",note:'专业迁移：套路 43 意义升华。',fav:true},
  {uid:'a09',part:'护理健康',topic:'护理 / 养老',qEn:'Should families or institutions take care of the elderly?',qCn:'养老应该靠家庭还是机构？',recipes:['t09'],body:"Both families and professional institutions are equally crucial. It's not a matter of one being more important than the other, but rather how they complement each other. Families are essential because they provide emotional continuity and a sense of belonging. On the other hand, institutions are equally vital as they offer round-the-clock medical safety and specialized care. They work in tandem, each fulfilling a unique and irreplaceable role.",note:'专业迁移：并列互补 work in tandem。',fav:false},
  {uid:'a10',part:'护理健康',topic:'健康意识',qEn:'Do people today take better care of their health than in the past?',qCn:'现代人比过去更注重健康吗？',recipes:['t02'],body:"Admittedly, public health awareness has improved dramatically, and more people exercise and monitor their diets. Still, it is important to know that too much of anything is bad, even broccoli. If people become obsessed with every minor symptom or undergo unnecessary check-ups out of anxiety, the psychological stress probably outweighs any physical benefits.",note:'专业迁移：套路 14 过犹不及。',fav:false}
];

window.IeltsApp.GUIDES = {
  reading: {
    title: '阅读 · 一遍过做题法 & YNNG 攻略',
    cards: [
      {h:'先顺后乱 + 平行收割（只读一遍）', b:'绝不先做“段落信息匹配”！先花 20 秒圈出匹配题每题 1–2 个名词，然后拿第 1 道顺序题（填空/判断/单选）从 A 段读起。每精读完一段：先做命中本段的顺序题，再趁记忆热乎用 5 秒扫一眼匹配关键词顺手收割。'},
      {h:'YES / NO / NOT GIVEN 判定红线', b:'YNNG 考作者观点（答题卡必须写 YES/NO/NOT GIVEN，别写成 TRUE/FALSE）。反证法分清 NO 和 NG：把题干改成反话，原文能直接打脸 → NO；原文没提或没做比较/因果关联 → NOT GIVEN。'},
      {h:'雅思 vs 六级阅读核心差异', b:'六级考合理推断（常识能帮你排除）；雅思严禁脑补，常识是最大陷阱。哪怕题干说的是地球人都知道的道理，原文没写就是 NOT GIVEN。'},
      {h:'严格 60 分钟配速', b:'Passage 1：15–17 min ｜ Passage 2：20 min ｜ Passage 3：22–23 min。单题卡超过 90 秒果断标记跳过；纸笔考每做完一篇立刻涂答题卡。'}
    ]
  },
  listening: {
    title: '听力 · 滚雪球审题 & 三色精听法',
    cards: [
      {h:'雅思 vs 六级听力核心差异', b:'六级全选且纯美音；雅思含大量填空（漏 -s、拼错、超字数直接 0 分）、英澳美多口音混杂、强同义替换与频繁改口诱饵（sorry / actually / wait）。'},
      {h:'Part 1–4 分部打法', b:'Part 1 保 9–10 分（防数字/改口）；Part 2 地图找起点标东南西北、笔尖跟移位动词；Part 3 标记说话人等最终共识，防全选项念一遍；Part 4 用小标题和路标词（Now moving on to...）防跟丢。'},
      {h:'滚雪球抢读题时间', b:'开头读 Example 时立刻看 Part 1 前 4 题；每个 Part 结束后 30 秒检查时间，直接翻页去划下一个 Part（尤其是 Part 3 长选择题）的关键词！'},
      {h:'三色归因 + 四步精听', b:'🔴 没听清/连读 → 逐句听写（最多听3遍）+ 红笔对照原文 + 1.2x 跟读；🔵 掉陷阱 → 复盘改口与排除词；🟢 同义替换卡壳 → 收入本工作台生词本。'}
    ]
  },
  writing: {
    title: '写作 · 四大评分标准 & Task 1/2 核心框架',
    cards: [
      {h:'Task 1 图表 3 条硬规则', b:'① 严禁写个人观点或脑补原因；② Overview 总体特征段是生死线（不写具体数字，概括极值与最大趋势）；③ 按特征分组（动态图写趋势、静态图写占比倍数、流程图用被动、地图用方位与拆除/改建）。'},
      {h:'Task 2 四大题型开头公式', b:'① 观点同意：改写 + 让步一句 + 70/30 鲜明立场；② 双边讨论：引出 A/B + 开头即亮明偏向；③ 利弊权衡：承认弊端 + 明确回答利大于弊；④ 问题解决：重述现象 + 点出原因与对策路线图。'},
      {h:'PEEL 因果链 + 让步边界', b:'宁可写深 1 个论点，不要列 3 个干瘪口号。主体段用 Point → Explain(A→B→C) → Example → Link，并用 Admittedly... Yet without [条件]... 展现 7.5+ 思辨深度。'},
      {h:'最后 3 分钟 5 条语法红线', b:'① 查逗号粘连流水句；② 可数名词不裸奔（a/the/-s）；③ Although 后绝不加 but；④ There be 后不直接跟动词原形；⑤ 介词固定搭配（cope with 别写 cope up with）。'}
    ]
  },
  speaking: {
    title: '口语 · 有限骨架 × 无限题目',
    cards: [
      {h:'30 天三天一循环法', b:'Day 1 精读 1 个骨架并套 3 题出声录音；Day 2 回听找卡顿词再换 3 题说顺；Day 3 把 2 个骨架拼成 40 秒 Part 3 完整回答。'},
      {h:'Part 3 黄金 OREP 结构', b:'Opinion（直接表态）→ Reason（深层原因）→ Example（具体观察/个人专业细节）→ Balance（补充边界或另一面），控制在 35–45 秒。'},
      {h:'三个避坑提醒', b:'① 当天必须开口录音；② 一条答案最多拼 2 个骨架，拼 4 个会像念稿掉流利度分；③ 结合你的护理专业真实细节最易拿高分。'}
    ]
  }
};
