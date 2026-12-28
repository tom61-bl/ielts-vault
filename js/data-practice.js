/* Built-in Reading (4 Passages · 52 Qs), Listening (Full Parts 1–4 · 40 Qs), Writing Prompts (5), and Pre-seeded Vocab Deck */
window.IeltsApp = window.IeltsApp || {};

window.IeltsApp.READING_SETS = [
  {
    id: 'r_set1',
    title: 'Passage 01 · The Illusion of Multitasking in Modern Workplaces',
    level: 'Passage 3 难度 · 13 题',
    minutes: 18,
    tip: '练习“一遍过”：先圈 Q1–5 的核心名词（先不做），拿 Q6 定位词从 A 段读起；每读完一段先做 Q6–13，再顺手收割 Q1–5！',
    paragraphs: [
      {id:'A', text:"For decades, job advertisements have routinely praised candidates who can 'juggle multiple priorities simultaneously.' In open-plan offices and remote teams alike, rapid task-switching—answering an instant message while drafting a report and glancing at a calendar alert—is widely celebrated as a badge of efficiency. Yet cognitive neuroscientists have grown increasingly skeptical of this ideal. Laboratory studies demonstrate that the human brain does not genuinely process two attention-demanding tasks at the exact same moment; instead, it engages in rapid serial switching, repeatedly halting one neural pathway and booting up another."},
      {id:'B', text:"This hidden mental gear-shift carries a measurable price known as 'attention residue.' When an employee leaves Task X unfinished to briefly check an email regarding Task Y, a portion of their cognitive capacity remains anchored to the unresolved email long after they return to the original report. Research led by organizational psychologist Sophie Leroy revealed that workers experiencing high attention residue performed significantly worse on complex analytical assignments than peers who completed one task before opening another. Crucially, participants themselves rarely noticed the decline; in post-experiment surveys, frequent switchers rated their own productivity just as highly as focused workers did."},
      {id:'C', text:"Technology companies have paradoxically marketed digital tools as the cure for the very fragmentation they helped create. A growing wave of software promises 'seamless workflow integration' through unified dashboards and automated notifications. While some corporate consultants claim that centralized alert systems cut down on wasted search time, the writer argues that such interfaces often institutionalize interruption. By turning every minor update into a visual or auditory prompt, modern software trains employees to stay in a state of continuous partial attention—an exhausting condition that leaves little room for deep, uninterrupted reasoning."},
      {id:'D', text:"The consequences extend beyond individual output to long-term skill formation. In traditional apprenticeships, novices developed expertise by observing mentors through sustained, unbroken periods of problem-solving. Today, however, fragmented schedules mean that junior staff frequently receive brief, disconnected bursts of feedback over chat apps. Some economists have suggested that younger professionals adapt faster to fragmented environments because they grew up with smartphones, though empirical evidence comparing long-term career mastery across generations remains inconclusive. What is clear from clinical sleep studies is that workers subjected to constant digital interruptions report higher evening cortisol levels and greater difficulty disengaging from work after hours."},
      {id:'E', text:"Fortunately, several forward-thinking organizations are beginning to redesign workflows around cognitive limits rather than digital speed. Pilot programs in European engineering firms introduced 'quiet blocks'—daily three-hour windows during which internal messaging is muted and non-urgent meetings are banned. Within six months, error rates on technical specifications fell noticeably, without extending total working hours. As these trials suggest, the real breakthrough in workplace productivity lies not in demanding faster human reflexes, but in protecting uninterrupted stretches of attention."}
    ],
    groups: [
      {
        title: 'Questions 1–5 · Paragraph Information Matching',
        instruction: 'Which paragraph (A–E) contains the following information? You may use any letter more than once.',
        type: 'choice',
        options: ['A','B','C','D','E'],
        questions: [
          {id:'r1_q1',num:1,stem:'A physiological indicator of stress observed in employees who face frequent digital disruptions.',answer:['D'],exp:'D 段末句：higher evening cortisol levels（皮质醇升高即压力生理指标）。读 D 段做 Q9 时顺手收割。'},
          {id:'r1_q2',num:2,stem:'A successful workplace trial that reduced mistakes without requiring employees to work longer.',answer:['E'],exp:'E 段：European engineering firms 试行 quiet blocks，error rates fell noticeably, without extending total working hours。'},
          {id:'r1_q3',num:3,stem:'A contrast between how frequent task-switchers perceive their output and their actual test results.',answer:['B'],exp:'B 段末句：高切换者自评生产力很高，但实际复杂分析任务成绩显著更差。做 Q6 时顺手收割。'},
          {id:'r1_q4',num:4,stem:'An explanation of why the human brain cannot genuinely execute two demanding tasks simultaneously.',answer:['A'],exp:'A 段末句：大脑进行的是 rapid serial switching，反复停掉一条神经通路再启动另一条。'},
          {id:'r1_q5',num:5,stem:'A reference to the traditional way inexperienced workers acquired professional competence.',answer:['D'],exp:'D 段第 2 句：traditional apprenticeships 中 novices 通过持续观察导师习得专业能力。'}
        ]
      },
      {
        title: 'Questions 6–10 · YES / NO / NOT GIVEN',
        instruction: 'Do the following statements agree with the claims of the writer?',
        type: 'choice',
        options: ['YES','NO','NOT GIVEN'],
        questions: [
          {id:'r1_q6',num:6,stem:'Employees who switch tasks often are usually unaware that their analytical performance has dropped.',answer:['YES'],exp:'B 段末句：participants themselves rarely noticed the decline → 同义替换 usually unaware。'},
          {id:'r1_q7',num:7,stem:'The writer agrees with corporate consultants that centralized alert systems help reduce wasted time.',answer:['NO'],exp:'C 段：顾问宣称省时间，但 the writer argues that such interfaces often institutionalize interruption，作者观点相反（小心“谁在说话”陷阱）。'},
          {id:'r1_q8',num:8,stem:'Remote employees suffer from higher levels of attention residue than staff working in open-plan offices.',answer:['NOT GIVEN'],exp:'A 段提到远程团队和开放办公室，B 段提到注意力残留，但全文从未比较两者谁更高！'},
          {id:'r1_q9',num:9,stem:'Younger workers have definitely mastered the ability to handle fragmented schedules better than older generations.',answer:['NO'],exp:'D 段：empirical evidence... remains inconclusive（尚无定论），直接打脸 definitely mastered。'},
          {id:'r1_q10',num:10,stem:"Excessive use of instant messaging apps can also damage employees' personal relationships outside the office.",answer:['NOT GIVEN'],exp:'D 段只提下班后难以脱离工作，未提及是否损害私人关系（典型六级常识干扰陷阱）。'}
        ]
      },
      {
        title: 'Questions 11–13 · Summary Completion',
        instruction: 'Choose NO MORE THAN TWO WORDS from the passage for each answer.',
        type: 'input',
        questions: [
          {id:'r1_q11',num:11,stem:'Progressive companies are redesigning workflows around human ________ rather than digital speed.',answer:['cognitive limits'],exp:'E 段首句原词：cognitive limits。'},
          {id:'r1_q12',num:12,stem:'Some European engineering firms tested daily three-hour ________ by muting internal chats.',answer:['quiet blocks'],exp:'E 段第 2 句原词：quiet blocks（注意复数 s）。'},
          {id:'r1_q13',num:13,stem:'After half a year, these trials successfully lowered ________ on technical documents.',answer:['error rates'],exp:'E 段第 3 句原词：error rates。'}
        ]
      }
    ]
  },
  {
    id: 'r_set2',
    title: 'Passage 02 · Why Cities Are Rethinking the 15-Minute Neighbourhood',
    level: 'Passage 3 难度 · 13 题',
    minutes: 18,
    tip: '巩固“一遍过”：先扫 Q14–18 关键词，拿 Q19 从 A 段顺着做到 E 段，平行收割全套 13 题。',
    paragraphs: [
      {id:'A', text:"For much of the twentieth century, urban planners treated speed and distance as virtues, designing sprawling metropolises where residential suburbs sat miles away from offices, hospitals, and supermarkets. The underlying assumption was that affordable cars and expanding highway networks would effortlessly bridge the gap. Today, however, many city authorities are embracing the '15-minute city'—an urban model championed by Franco-Colombian scientist Carlos Moreno, in which essential daily services such as clinics, schools, grocery stores, and parks are reachable within a quarter-hour walk or bicycle ride from every front door."},
      {id:'B', text:"Supporters point to compelling public-health and environmental gains. In Paris, which has aggressively converted car lanes into protected cycle paths and school-street plazas, municipal data show a marked drop in particulate air pollution alongside rising daily physical activity among older residents. Yet critics warn that the concept risks becoming an unintended luxury good. When a historic district is transformed into a tranquil, walkable enclave, property values and commercial rents frequently surge. Unless local governments pair pedestrianization with strict affordable-housing quotas, lower-income service workers—who keep those very cafés and clinics running—can be priced out of the neighbourhoods they serve."},
      {id:'C', text:"A deeper misconception surrounds the idea of self-sufficiency. Some commentators dismiss the 15-minute city as an attempt to trap residents inside rigid neighbourhood boundaries, severing them from the wider metropolis. In reality, Moreno's framework never seeks to restrict long-distance travel or eliminate cross-city transit; rather, it aims to give citizens the choice to meet routine needs locally. Still, the writer cautions that localism has practical limits: specialized hospitals, major universities, and cultural venues cannot—and should not—be duplicated on every street corner, meaning reliable regional rail remains indispensable."},
      {id:'D', text:"Demographic and climatic realities also complicate how the model travels across borders. A compact European capital with mild summers and dense historic streets adapts far more easily than a sprawling desert city where summer temperatures exceed 45°C for months on end. In such climates, expecting commuters to walk fifteen minutes to a bus stop or grocery store without shaded arcades or cooled walkways is unrealistic. Furthermore, aging populations in East Asian cities require different micro-infrastructure—such as step-free pavements, frequent resting benches, and ground-floor community clinics—rather than solely bike lanes aimed at younger commuters."},
      {id:'E', text:"Despite these hurdles, the most enduring lesson of the 15-minute movement may be political rather than architectural. In cities like Melbourne and Portland, pilot projects failed when residents felt changes were imposed top-down without consultation, sparking fierce backlash against traffic filters. By contrast, Barcelona's 'superblock' initiative gained broad acceptance only after local shopkeepers and families co-designed how reclaimed street space would be used. Ultimately, building humane cities depends less on copying a single blueprint than on matching urban design to local climate, income diversity, and genuine community voice."}
    ],
    groups: [
      {
        title: 'Questions 14–18 · Paragraph Information Matching',
        instruction: 'Which paragraph (A–E) contains the following information?',
        type: 'choice',
        options: ['A','B','C','D','E'],
        questions: [
          {id:'r2_q14',num:14,stem:'Examples of specific street features needed to support elderly residents in certain regions.',answer:['D'],exp:'D 段末句：step-free pavements, frequent resting benches, ground-floor community clinics。'},
          {id:'r2_q15',num:15,stem:'Evidence that reducing space for cars can simultaneously improve air quality and encourage exercise.',answer:['B'],exp:'B 段巴黎案例：drop in particulate air pollution + rising daily physical activity。'},
          {id:'r2_q16',num:16,stem:'A contrast between top-down urban projects that provoked resistance and a collaborative alternative.',answer:['E'],exp:'E 段：Melbourne/Portland 自上而下引发反对 vs Barcelona 共同设计赢得接受。'},
          {id:'r2_q17',num:17,stem:'The original twentieth-century belief that private vehicles and roads would solve urban distance.',answer:['A'],exp:'A 段第 2 句：affordable cars and expanding highway networks would effortlessly bridge the gap。'},
          {id:'r2_q18',num:18,stem:'An explanation of why certain major public facilities still require city-wide transport connections.',answer:['C'],exp:'C 段末句：专科医院、大学、文化场馆不能每条街复制，因此区域轨道交通不可或缺。'}
        ]
      },
      {
        title: 'Questions 19–23 · YES / NO / NOT GIVEN',
        instruction: 'Do the following statements agree with the claims of the writer?',
        type: 'choice',
        options: ['YES','NO','NOT GIVEN'],
        questions: [
          {id:'r2_q19',num:19,stem:'Pedestrianizing a neighbourhood can unintentionally push out lower-paid workers if housing rules are absent.',answer:['YES'],exp:'B 段末句：如果没有保障房配额，低收入服务业员工会被高房价挤出（priced out）。'},
          {id:'r2_q20',num:20,stem:"Carlos Moreno's 15-minute model is intended to stop residents from travelling across different parts of a city.",answer:['NO'],exp:'C 段明确反驳：never seeks to restrict long-distance travel or eliminate cross-city transit。'},
          {id:'r2_q21',num:21,stem:'The writer believes that every neighbourhood should eventually build its own specialized hospital and university.',answer:['NO'],exp:'C 段末句：cannot—and should not—be duplicated on every street corner。'},
          {id:'r2_q22',num:22,stem:'Hot desert cities will never be able to adopt any form of walkable urban planning.',answer:['NO'],exp:'D 段说的是“没有遮阳拱廊或降温步道时”不现实，并非永远无法采用任何步行规划（绝对词打脸）。'},
          {id:'r2_q23',num:23,stem:"Barcelona's 'superblock' program proved more expensive to construct than the pilot projects in Portland.",answer:['NOT GIVEN'],exp:'E 段只对比了居民接受度，完全没提造价比较！'}
        ]
      },
      {
        title: 'Questions 24–26 · Multiple Choice',
        instruction: 'Choose the correct letter, A, B, C, or D.',
        type: 'mcq',
        questions: [
          {id:'r2_q24',num:24,stem:'Why does the writer mention Melbourne and Portland in Paragraph E?',options:['A. To show drivers refuse public transit','B. To illustrate how ignoring residents’ input can trigger opposition','C. To argue 15-minute cities only work in Europe','D. To compare the cost of traffic filters'],answer:['B'],exp:'E 段：自上而下不协商引发强烈抵制（sparking fierce backlash）。'},
          {id:'r2_q25',num:25,stem:'According to Paragraph D, what is a limitation of relying only on bicycle lanes in East Asian cities?',options:['A. Bicycle lanes increase summer heat','B. Older residents have specific mobility needs beyond cycling','C. Shopkeepers lose delivery access','D. Public transit already covers short trips'],answer:['B'],exp:'D 段末句：东亚老龄化人口需要无台阶人行道、休息长椅和一楼社区诊所，而非仅有自行车道。'},
          {id:'r2_q26',num:26,stem:"What is the writer's overall conclusion about the 15-minute city model?",options:['A. It should be abandoned for highways','B. Its success relies on adapting to local conditions and involving residents','C. Architectural design matters more than politics','D. It automatically lowers property prices'],answer:['B'],exp:'E 段末句：取决于匹配当地气候、收入多样性与真实社区声音。'}
        ]
      }
    ]
  },
  {
    id: 'r_set3',
    title: 'Passage 03 · How Bioacoustic Sensors Are Transforming Wildlife Conservation',
    level: 'Passage 2 难度 · 13 题',
    minutes: 18,
    tip: '高频环保科技题材：先划掉 T/F/NG 题干里的绝对词（always / completely），重点关注研究人员对声学数据的局限性评价。',
    paragraphs: [
      {id:'A', text:"For generations, field biologists relied on direct visual sightings and camera traps to track endangered species across rainforests, oceans, and alpine meadows. While effective for large mammals moving along predictable trails, visual surveys routinely miss elusive nocturnal creatures, tiny amphibians, and canopy-dwelling birds. In recent years, conservationists have turned instead to bioacoustics—the automated recording and analysis of natural soundscapes—using low-cost, weatherproof microphones strapped to tree trunks or suspended beneath buoys."},
      {id:'B', text:"Modern solar-powered audio recorders can operate unattended for up to twelve months, gathering thousands of hours of forest noise without disturbing local wildlife. Because every bird species, frog call, and whale song possesses a distinctive acoustic fingerprint, analysts can estimate biodiversity simply by measuring the richness of overlapping frequencies. Importantly, soundscapes also betray human intrusion: the unmistakable buzz of an illegal chainsaw or the rumble of a poaching vehicle registers long before rangers reach the clearing."},
      {id:'C', text:"The sheer volume of recordings once overwhelmed small research teams, who spent months manually listening to audio files through headphones. Today, machine-learning classifiers trained on verified wildlife libraries scan a year's worth of recordings in a single afternoon. In a landmark trial across Borneo, automated detection identified rare orangutan calls with over 90 per cent accuracy, allowing local patrols to map shifting nesting zones far faster than traditional foot transects ever could."},
      {id:'D', text:"Nevertheless, bioacoustic monitoring is not a universal replacement for ecological fieldwork. Heavy tropical rainfall, howling winds, and swarms of cicadas frequently mask faint animal vocalizations, generating both missed detections and false alarms. Moreover, microphones reveal little about an animal's physical health, age structure, or exact population count—a single vocal male calling repeatedly across a valley can easily trick software into overestimating local abundance."},
      {id:'E', text:"Consequently, leading ecologists advocate pairing acoustic networks with targeted ground surveys and community stewardship. In coastal Kenya, fishermen trained to interpret simplified mangrove sound dashboards help verify when juvenile fish stocks rebound after seasonal closures. By turning raw environmental noise into actionable local evidence, sound-based conservation shifts monitoring from a distant academic exercise into a shared responsibility."}
    ],
    groups: [
      {
        title: 'Questions 1–5 · Paragraph Information Matching',
        instruction: 'Which paragraph (A–E) contains the following information?',
        type: 'choice',
        options: ['A','B','C','D','E'],
        questions: [
          {id:'r3_q1',num:1,stem:'An example of local residents collaborating with scientists to interpret acoustic monitoring results.',answer:['E'],exp:'E 段：coastal Kenya 渔民协助验证红树林鱼群恢复数据。'},
          {id:'r3_q2',num:2,stem:'A reason why automated sound analysis may miscalculate the true number of animals in an area.',answer:['D'],exp:'D 段末句：一只反复鸣叫的雄性可能让软件高估种群数量。'},
          {id:'r3_q3',num:3,stem:'How bioacoustic tools can alert authorities to unlawful human activities inside protected forests.',answer:['B'],exp:'B 段末句：非法电锯声和偷猎车辆轰鸣会被记录。'},
          {id:'r3_q4',num:4,stem:'A limitation of traditional camera-based methods when observing certain types of animals.',answer:['A'],exp:'A 段第 2 句：视觉调查经常漏掉夜行动物、小型两栖类和树冠鸟类。'},
          {id:'r3_q5',num:5,stem:'A speed comparison between manual audio review and modern AI-assisted screening.',answer:['C'],exp:'C 段：过去人工听数月 vs 现在机器学习一下午扫描一年录音。'}
        ]
      },
      {
        title: 'Questions 6–10 · TRUE / FALSE / NOT GIVEN',
        instruction: 'Do the following statements agree with the information given in the passage?',
        type: 'choice',
        options: ['TRUE','FALSE','NOT GIVEN'],
        questions: [
          {id:'r3_q6',num:6,stem:'Solar-powered recorders can run continuously for a full year without needing human maintenance.',answer:['TRUE'],exp:'B 段首句：operate unattended for up to twelve months。'},
          {id:'r3_q7',num:7,stem:'Machine-learning classifiers in Borneo achieved complete perfection in detecting orangutan calls.',answer:['FALSE'],exp:'C 段：over 90 per cent accuracy，并非完全完美（complete perfection）。'},
          {id:'r3_q8',num:8,stem:'Bioacoustic sensors can accurately determine the exact age and health condition of each animal recorded.',answer:['FALSE'],exp:'D 段：microphones reveal little about an animal’s physical health, age structure...'},
          {id:'r3_q9',num:9,stem:'Installing acoustic microphones in tropical forests is significantly cheaper than buying satellite imagery.',answer:['NOT GIVEN'],exp:'全文未对比声学设备与卫星图像的价格。'},
          {id:'r3_q10',num:10,stem:'Heavy rain and insect noise can reduce the reliability of bioacoustic recordings.',answer:['TRUE'],exp:'D 段：rainfall, howling winds, and swarms of cicadas frequently mask faint animal vocalizations。'}
        ]
      },
      {
        title: 'Questions 11–13 · Summary Completion',
        instruction: 'Choose NO MORE THAN TWO WORDS from the passage for each answer.',
        type: 'input',
        questions: [
          {id:'r3_q11',num:11,stem:'Every species produces a unique ________ that helps analysts estimate biodiversity.',answer:['acoustic fingerprint'],exp:'B 段原词：acoustic fingerprint。'},
          {id:'r3_q12',num:12,stem:'Traditional surveys on foot are referred to as ________ in the Borneo trial.',answer:['foot transects'],exp:'C 段末句原词：foot transects。'},
          {id:'r3_q13',num:13,stem:'Ecologists recommend combining acoustic networks with ground checks and ________.',answer:['community stewardship'],exp:'E 段首句原词：community stewardship。'}
        ]
      }
    ]
  },
  {
    id: 'r_set4',
    title: 'Passage 04 · The Hidden Economics of Repairing Everyday Electronics',
    level: 'Passage 3 难度 · 13 题',
    minutes: 18,
    tip: '议论文难度：注意区分“制造商的说法”、“消费者行为”与“作者自己的立场”。',
    paragraphs: [
      {id:'A', text:"A decade ago, replacing a cracked smartphone screen or a failing laptop battery was a routine neighbourhood errand. Today, however, millions of consumers discard otherwise functional gadgets simply because fixing them costs nearly as much as buying a newer model. Economists note that this shift is not purely accidental: product design choices—such as gluing batteries directly to frames and using proprietary screws—have steadily pushed repair outside the reach of independent workshops."},
      {id:'B', text:"Manufacturers defend sealed architectures by claiming they enable thinner profiles, improved water resistance, and better internal safety against electrical hazards. Yet 'Right to Repair' advocates argue that these same designs conveniently accelerate replacement cycles, boosting recurring hardware sales. Comparative teardowns by independent engineers suggest that water-resistant seals can in fact be engineered alongside modular, replaceable batteries, challenging the notion that durability and compactness are mutually exclusive."},
      {id:'C', text:"The hidden cost extends well beyond household budgets. Electronic waste is now the fastest-growing municipal waste stream globally, containing precious metals such as cobalt, gold, and palladium alongside toxic lead and flame retardants. While recycling schemes recover some raw materials, smelting and chemical extraction consume significant energy and leave large fractions unrecovered. Extending the average lifespan of a laptop by just two years yields far greater carbon savings than recycling it efficiently at the end of a short life."},
      {id:'D', text:"In response, lawmakers in the European Union and several North American states have begun enacting rules requiring companies to supply spare parts, diagnostic manuals, and standardized tools for up to seven years after a device leaves the market. Early assessments indicate a modest revival in local repair cafés and certified refurbishing businesses, though critics caution that legislation alone cannot alter consumer psychology shaped by aggressive seasonal marketing."},
      {id:'E', text:"Ultimately, a durable repair culture hinges on making maintenance effortless rather than heroic. Simple repairability labels displayed at the point of purchase—similar to energy-efficiency stickers on refrigerators—empower shoppers to reward resilient engineering with their wallets. When consumers can immediately see which products are built to last, market incentives begin to align naturally with environmental restraint."}
    ],
    groups: [
      {
        title: 'Questions 1–5 · Paragraph Information Matching',
        instruction: 'Which paragraph (A–E) contains the following information?',
        type: 'choice',
        options: ['A','B','C','D','E'],
        questions: [
          {id:'r4_q1',num:1,stem:'Environmental benefits of keeping a device in use longer compared with recycling it early.',answer:['C'],exp:'C 段末句：笔记本电脑多用两年的减碳收益远大于高效回收。'},
          {id:'r4_q2',num:2,stem:'A retail labeling proposal modeled on an existing appliance rating system.',answer:['E'],exp:'E 段：similar to energy-efficiency stickers on refrigerators。'},
          {id:'r4_q3',num:3,stem:'Physical design tactics that make independent servicing harder.',answer:['A'],exp:'A 段末句：gluing batteries 和 proprietary screws。'},
          {id:'r4_q4',num:4,stem:'New government regulations obligating manufacturers to keep spare parts available.',answer:['D'],exp:'D 段：supply spare parts, diagnostic manuals, and standardized tools for up to seven years。'},
          {id:'r4_q5',num:5,stem:'Technical evidence questioning whether waterproof devices must sacrifice repairability.',answer:['B'],exp:'B 段末句：independent engineers 拆解证明防水密封可以和模块化电池共存。'}
        ]
      },
      {
        title: 'Questions 6–10 · YES / NO / NOT GIVEN',
        instruction: 'Do the following statements agree with the claims of the writer?',
        type: 'choice',
        options: ['YES','NO','NOT GIVEN'],
        questions: [
          {id:'r4_q6',num:6,stem:'Gluing batteries inside devices only serves safety purposes and has no commercial effect.',answer:['NO'],exp:'B 段：advocates argue designs accelerate replacement cycles，反驳“只出于安全目的”。'},
          {id:'r4_q7',num:7,stem:'Recycling electronic waste recovers 100 per cent of the valuable metals inside discarded devices.',answer:['NO'],exp:'C 段：leave large fractions unrecovered（仍有大部分未能回收）。'},
          {id:'r4_q8',num:8,stem:'Repair legislation by itself is guaranteed to change how consumers shop for new electronics.',answer:['NO'],exp:'D 段末句：legislation alone cannot alter consumer psychology...'},
          {id:'r4_q9',num:9,stem:'Younger shoppers care more about repairability labels than older buyers do.',answer:['NOT GIVEN'],exp:'E 段未比较不同年龄段消费者的关注度。'},
          {id:'r4_q10',num:10,stem:'Visible repairability ratings at stores can help shift market rewards toward longer-lasting products.',answer:['YES'],exp:'E 段末句：让市场激励自然与环保克制对齐。'}
        ]
      },
      {
        title: 'Questions 11–13 · Multiple Choice',
        instruction: 'Choose the correct letter, A, B, C, or D.',
        type: 'mcq',
        questions: [
          {id:'r4_q11',num:11,stem:'Why do independent engineers criticize the argument that sealed designs are unavoidable?',options:['A. Users dislike thin devices','B. Water resistance can coexist with replaceable modular batteries','C. Screws are cheaper than glue','D. Refurbishers ban waterproof phones'],answer:['B'],exp:'B 段末句原意。'},
          {id:'r4_q12',num:12,stem:'What does Paragraph C suggest about recycling vs. lifespan extension?',options:['A. Recycling is always greener than repair','B. Electronic waste contains no hazardous substances','C. Using a laptop two years longer saves more carbon than recycling it','D. Smelting uses almost no electricity'],answer:['C'],exp:'C 段末句原意。'},
          {id:'r4_q13',num:13,stem:'What is the writer’s main message in Paragraph E?',options:['A. Shoppers should repair circuit boards themselves','B. Clear repairability labels make choosing durable products straightforward','C. Governments should ban seasonal advertising','D. Refrigerators waste too much energy'],answer:['B'],exp:'E 段中心句：让维护变得轻松而不是英雄主义，靠清晰的维修性标签。'}
        ]
      }
    ]
  }
];

window.IeltsApp.LISTENING_SETS = [
  {
    id: 'l_part1',
    title: 'Part 1 · Riverside Sports Centre Membership (10 题填空)',
    instruction: 'Write ONE WORD AND/OR A NUMBER for each answer. 注意改口诱饵与拼写！',
    transcript: [
      "Receptionist: Good morning, Riverside Sports Centre. How can I help you?",
      "Claire: Hi, I'd like to sign up for a monthly membership. My name is Claire—that's Claire Bellamy, spelt B-E-L-L-A-M-Y.",
      "Receptionist: Great, and a contact number? Is it 07784 912-305?",
      "Claire: Oh, that's my old work number. Please put 07784 651-829 instead.",
      "Receptionist: Got it. And your address? 48 Oakwood Avenue?",
      "Claire: Almost—it's 48 Chestnut Avenue. C-H-E-S-T-N-U-T.",
      "Receptionist: Right. Now we have Peak and Off-peak memberships. Off-peak lets you use facilities until 4:30 pm on weekdays—actually, sorry, we extended it last month, so it's 5:00 pm now. And that's £38 a month, including the swimming pool.",
      "Claire: £38 sounds reasonable. I mainly want to join badminton—no, wait, my physio said badminton is too intense, so let's go with swimming... actually, do you have yoga classes on Wednesday evenings?",
      "Receptionist: Yes, we do! Before I book you in, do you have any medical conditions? Back or knee issues?",
      "Claire: Just a mild knee injury from last winter, so I'll need low-impact advice.",
      "Receptionist: No problem. Your induction is set for Thursday, 14th October. Remember to bring your own towel and a water bottle—we provide lockers. By the way, did you see our poster?",
      "Claire: No, a colleague at work recommended you."
    ],
    questions: [
      {id:'l1_q1',num:1,type:'input',stem:'Applicant Name: Claire ________',answer:['bellamy'],exp:'字母拼读 B-E-L-L-A-M-Y。'},
      {id:'l1_q2',num:2,type:'input',stem:'Contact Number: 07784 ________',answer:['651829','651-829'],exp:'改口陷阱：912-305 是旧工作号，instead 后为 651-829。'},
      {id:'l1_q3',num:3,type:'input',stem:'Street Address: 48 ________ Avenue',answer:['chestnut'],exp:'改口陷阱：先问 Oakwood，纠正为 Chestnut。'},
      {id:'l1_q4',num:4,type:'input',stem:'Off-peak valid until ________ pm on weekdays',answer:['5','5:00','5.00'],exp:'改口陷阱：先说 4:30，sorry 改口为 5:00。'},
      {id:'l1_q5',num:5,type:'input',stem:'Monthly Fee: £ ________',answer:['38'],exp:'£38 a month。'},
      {id:'l1_q6',num:6,type:'input',stem:'Preferred Activity: ________ classes on Wednesday evenings',answer:['yoga'],exp:'连环改口：badminton → swimming → 最后定 yoga。'},
      {id:'l1_q7',num:7,type:'input',stem:'Medical Condition: Mild ________ injury',answer:['knee'],exp:'mild knee injury。'},
      {id:'l1_q8',num:8,type:'input',stem:'Induction Date: Thursday, ________ October',answer:['14','14th'],exp:'Thursday, 14th October。'},
      {id:'l1_q9',num:9,type:'input',stem:'Equipment Needed: Must bring own ________ and water bottle',answer:['towel'],exp:'bring your own towel。'},
      {id:'l1_q10',num:10,type:'input',stem:'How Heard About Us: Recommended by a ________',answer:['colleague'],exp:'高频易错拼写：colleague（注意 -ea- 与 -ue）。'}
    ]
  },
  {
    id: 'l_part2',
    title: 'Part 2 · Harbourview Botanical Garden Visitor Guide (10 题选择/匹配)',
    instruction: '单人导览独白题：先扫选项关键词，留意方位转折（just past / on your left / opposite）与设施改建陷阱！',
    transcript: [
      "Guide: Welcome everyone to Harbourview Botanical Garden! Before you head off to explore, let me run through a few practical details and today's highlights.",
      "Firstly, about entry and opening hours. Normally the glasshouses open at nine o'clock, though during winter maintenance this week they don't open until half past nine. The main café closes at five, and the garden gates lock promptly at six.",
      "If you're looking for a guided walk, our morning tour focusing on medicinal herbs starts at ten fifteen from the courtyard fountain. Please note that the afternoon photography walk has been cancelled today due to high winds—sorry about that!",
      "For families with young children, there is a free activity trail booklet available at the visitor desk, not the gift shop. Also, dogs are welcome on the outer lakeside path, provided they stay on a lead at all times, though they are not allowed inside the glasshouses or the café.",
      "Now let me help you locate five key areas from the Main Gate. Walk straight north past the ticket office and turn left into the Walled Rose Garden—it's right beside the West Pavilion. Directly opposite the Rose Garden across the central lawn is the Orchid Glasshouse, our tallest structure.",
      "Continue past the glasshouse along the gravel path and you'll reach the Japanese Tea Pavilion overlooking the pond—that's the quietest spot for lunch. On the eastern edge behind the pond sits the Plant Nursery, where our gardeners propagate rare ferns; it's open to visitors on weekends only.",
      "Finally, if you want to buy seeds or gardening books on your way out, head back toward the Main Gate and step into the Courtyard Shop, tucked just behind the old clock tower."
    ],
    questions: [
      {id:'l2_q11',num:11,type:'mcq',stem:'What time do the glasshouses open during this week’s winter maintenance?',options:['A. 9:00 am','B. 9:30 am','C. 10:15 am'],answer:['B'],exp:'改口/例外时间：normally 9:00，this week don’t open until 9:30。'},
      {id:'l2_q12',num:12,type:'mcq',stem:'What is the topic of the morning guided walk starting at 10:15?',options:['A. Rare tropical ferns','B. Medicinal herbs','C. Garden photography'],answer:['B'],exp:'morning tour focusing on medicinal herbs；摄影散步下午已取消。'},
      {id:'l2_q13',num:13,type:'mcq',stem:'Where can families pick up the free children’s activity booklet?',options:['A. Gift shop','B. Courtyard café','C. Visitor desk'],answer:['C'],exp:'visitor desk, not the gift shop。'},
      {id:'l2_q14',num:14,type:'mcq',stem:'What is the rule regarding dogs inside the botanical garden?',options:['A. Completely banned everywhere','B. Allowed on the outer lakeside path on a lead','C. Allowed inside the café only'],answer:['B'],exp:'outer lakeside path on a lead，禁止进温室和咖啡馆。'},
      {id:'l2_q15',num:15,type:'mcq',stem:'When is the Plant Nursery open to visitors?',options:['A. Every weekday','B. Weekends only','C. Daily from 9:30 to 5:00'],answer:['B'],exp:'open to visitors on weekends only。'},
      {id:'l2_q16',num:16,type:'choice',options:['A. Beside West Pavilion','B. Opposite Rose Garden','C. Overlooking the pond','D. Behind the pond (east)','E. Behind old clock tower'],stem:'Location of: Walled Rose Garden',answer:['A'],exp:'right beside the West Pavilion → A。'},
      {id:'l2_q17',num:17,type:'choice',options:['A. Beside West Pavilion','B. Opposite Rose Garden','C. Overlooking the pond','D. Behind the pond (east)','E. Behind old clock tower'],stem:'Location of: Orchid Glasshouse',answer:['B'],exp:'Directly opposite the Rose Garden → B。'},
      {id:'l2_q18',num:18,type:'choice',options:['A. Beside West Pavilion','B. Opposite Rose Garden','C. Overlooking the pond','D. Behind the pond (east)','E. Behind old clock tower'],stem:'Location of: Japanese Tea Pavilion',answer:['C'],exp:'overlooking the pond → C。'},
      {id:'l2_q19',num:19,type:'choice',options:['A. Beside West Pavilion','B. Opposite Rose Garden','C. Overlooking the pond','D. Behind the pond (east)','E. Behind old clock tower'],stem:'Location of: Plant Nursery',answer:['D'],exp:'eastern edge behind the pond → D。'},
      {id:'l2_q20',num:20,type:'choice',options:['A. Beside West Pavilion','B. Opposite Rose Garden','C. Overlooking the pond','D. Behind the pond (east)','E. Behind old clock tower'],stem:'Location of: Courtyard Shop',answer:['E'],exp:'tucked just behind the old clock tower → E。'}
    ]
  },
  {
    id: 'l_part3',
    title: 'Part 3 · Urban Vertical Farming Discussion (10 题选择/匹配)',
    instruction: '注意追踪说话人（Liam & Maya），等双方达成最终共识（Final Consensus）再落笔！',
    transcript: [
      "Liam: Hey Maya, our tutor finally approved the vertical farming project! Honestly, I thought we'd never narrow it down.",
      "Maya: Tell me about it. At first I worried we didn't have greenhouse data, or that the tutor wouldn't like it, but the real headache was that almost every paper we read focused on the exact same city—New York.",
      "Liam: True! Anyway, let's review hydroponics. People think it uses way less electricity than soil farms, which isn't really true because of LEDs, and root vegetables like carrots are still tricky. What's undeniable is that it cuts water usage by up to 90%.",
      "Maya: Agreed—water efficiency is its biggest selling point. What about costs though?",
      "Liam: Well, LED lighting is expensive, and city-centre rents are high, sure—but my main worry is that local councils almost never offer start-up subsidies to small urban farms.",
      "Maya: Good point. Still, look at the Singapore case study. I expected older residents to volunteer or supermarkets to reject local greens, yet what genuinely shocked me was how their yields beat conventional farms even in tiny spaces.",
      "Liam: Amazing. For the final part of our presentation, should we talk about consumer attitudes to pesticide-free labels, or solar panels?",
      "Maya: Solar panels are too technical for ten minutes, and consumer surveys are everywhere. Let's focus on government policies that turn empty office buildings into farms.",
      "Liam: Deal! Now let's check the report sections. For the historical background, it's way too long—let's trim it down to a single paragraph.",
      "Maya: Right. And that cost comparison chart? Let's add a couple of visual diagrams so it's easier to read?",
      "Liam: Wait—the numbers in that chart look outdated. Shouldn't we verify the original data source first before adding visuals? Maya: Yes, let's check the source first.",
      "Liam: What about the interview with the farm manager? Should we move it to the introduction?",
      "Maya: No, it reads awkwardly there—let's ask Dr. Evans, our tutor, to review it before we decide.",
      "Liam: Fine. And the soil-quality appendix? Since our focus is hydroponics, it's completely irrelevant—let's cut it out altogether.",
      "Maya: Definitely. Finally, for future recommendations, moving the key takeaway up to the introduction will hook the audience right away. Liam: Smart, let's move it there."
    ],
    questions: [
      {id:'l3_q11',num:11,type:'mcq',stem:'Why did Maya and Liam initially struggle to narrow down their topic?',options:['A. Tutor rejected first two proposals','B. Too many studies focused on the same city','C. Lacked access to greenhouse data'],answer:['B'],exp:'全选项提及陷阱：A/C 是最初担心，real headache 是几乎所有论文都写 New York。'},
      {id:'l3_q12',num:12,type:'mcq',stem:'What do both students agree is the main advantage of hydroponics?',options:['A. Minimal electricity use','B. Significantly reduces water consumption','C. Easy to grow root vegetables'],answer:['B'],exp:'cuts water usage by up to 90% ↔ reduces water consumption。'},
      {id:'l3_q13',num:13,type:'mcq',stem:'Liam is mainly concerned about start-up costs because...',options:['A. Municipal subsidies are rarely available','B. Lighting needs frequent replacement','C. City-centre rents are unaffordable'],answer:['A'],exp:'main worry 是 local councils almost never offer start-up subsidies。'},
      {id:'l3_q14',num:14,type:'mcq',stem:'What did Maya find surprising in the Singapore case study?',options:['A. Older residents volunteered','B. Supermarkets refused local produce','C. Yields exceeded traditional farms in limited space'],answer:['C'],exp:'what genuinely shocked me: yields beat conventional farms even in tiny spaces。'},
      {id:'l3_q15',num:15,type:'mcq',stem:'What do they decide to focus on in the final section?',options:['A. Consumer attitudes to labels','B. Solar panel designs','C. Policy incentives for converting empty offices'],answer:['C'],exp:'A/B 被排除，共识为 policies that turn empty office buildings into farms。'},
      {id:'l3_q16',num:16,type:'choice',options:['A. Shorten to 1 para','B. Delete completely','C. Add diagrams','D. Check data source','E. Move to intro','F. Ask tutor to review'],stem:'Decision on: Historical background',answer:['A'],exp:'trim it down to a single paragraph → A。'},
      {id:'l3_q17',num:17,type:'choice',options:['A. Shorten to 1 para','B. Delete completely','C. Add diagrams','D. Check data source','E. Move to intro','F. Ask tutor to review'],stem:'Decision on: Cost comparison chart',answer:['D'],exp:'先提 C（加图表），Wait 推翻，共识为 check the original data source → D。'},
      {id:'l3_q18',num:18,type:'choice',options:['A. Shorten to 1 para','B. Delete completely','C. Add diagrams','D. Check data source','E. Move to intro','F. Ask tutor to review'],stem:'Decision on: Interview with farm manager',answer:['F'],exp:'ask Dr. Evans, our tutor, to review it → F。'},
      {id:'l3_q19',num:19,type:'choice',options:['A. Shorten to 1 para','B. Delete completely','C. Add diagrams','D. Check data source','E. Move to intro','F. Ask tutor to review'],stem:'Decision on: Soil-quality appendix',answer:['B'],exp:'completely irrelevant—cut it out altogether → B。'},
      {id:'l3_q20',num:20,type:'choice',options:['A. Shorten to 1 para','B. Delete completely','C. Add diagrams','D. Check data source','E. Move to intro','F. Ask tutor to review'],stem:'Decision on: Future recommendations',answer:['E'],exp:'moving the key takeaway up to the introduction → E。'}
    ]
  },
  {
    id: 'l_part4',
    title: 'Part 4 · Lecture: Urban Heat Islands (10 题学术笔记)',
    instruction: 'Write ONE WORD ONLY for each answer. 听路标词（First / Now moving on to / On the flip side）防跟丢！',
    transcript: [
      "Lecturer: Good morning, everyone. Today we're examining the Urban Heat Island effect—a phenomenon where densely built cities register temperatures two to five degrees Celsius higher than surrounding rural regions, particularly after sunset.",
      "Why does this happen? First, dark urban surfaces like asphalt roads and bitumen roofs absorb intense solar radiation throughout the day and release it slowly at night. Second, high-rise buildings obstruct natural wind flow, trapping pockets of warm air at street level. In addition, human activities generate waste heat from vehicle engines and air-conditioning—sorry, cooling—let's call them cooling systems.",
      "Now, moving on to health and environmental impacts. Elevated night-time temperatures prevent the human body from cooling down, which sharply increases cardiovascular risk among elderly residents. Furthermore, hotter urban air accelerates chemical reactions that produce ground-level ozone, a major trigger for asthma. Naturally, electricity demand spikes during summer heatwaves, placing severe strain on local power grids.",
      "On the flip side, cities are testing practical mitigation strategies. Painting rooftops white—often called 'cool roofs'—reflects sunlight and significantly cuts indoor cooling costs. Meanwhile, expanding urban vegetation, such as street trees and vertical green walls, cools surrounding air through evaporation. Finally, replacing solid concrete with permeable pavements allows rainwater to soak into the ground, lowering surface temperatures naturally."
    ],
    questions: [
      {id:'l4_q21',num:21,type:'input',stem:'Urban areas can be 2–5°C warmer than surrounding ________ regions.',answer:['rural'],exp:'surrounding rural regions。'},
      {id:'l4_q22',num:22,type:'input',stem:'Dark surfaces absorb intense solar ________ during the day.',answer:['radiation'],exp:'absorb intense solar radiation。'},
      {id:'l4_q23',num:23,type:'input',stem:'Tall buildings block natural ________ flow.',answer:['wind'],exp:'obstruct ↔ block；原词 wind。'},
      {id:'l4_q24',num:24,type:'input',stem:'Waste heat is released from engines and ________ systems.',answer:['cooling'],exp:'改口陷阱：先说 air-conditioning，立刻改口 cooling。'},
      {id:'l4_q25',num:25,type:'input',stem:'Higher night temperatures increase ________ risk for the elderly.',answer:['cardiovascular'],exp:'高频医疗学术词拼写：cardiovascular。'},
      {id:'l4_q26',num:26,type:'input',stem:'Warmer air accelerates formation of ground-level ________.',answer:['ozone'],exp:'ground-level ozone。'},
      {id:'l4_q27',num:27,type:'input',stem:'Energy demand spikes, straining local power ________.',answer:['grids'],exp:'power grids（注意复数 s）。'},
      {id:'l4_q28',num:28,type:'input',stem:"Reflective 'cool roofs' lower indoor ________ costs.",answer:['cooling'],exp:'cuts indoor cooling costs。'},
      {id:'l4_q29',num:29,type:'input',stem:'Expanding urban ________ cools air via evaporation.',answer:['vegetation'],exp:'高频学术词：vegetation。'},
      {id:'l4_q30',num:30,type:'input',stem:'Permeable pavements allow ________ to soak into the ground.',answer:['rainwater'],exp:'allows rainwater to soak。'}
    ]
  }
];

window.IeltsApp.WRITING_PROMPTS = [
  {id:'w1',task:'Task 2',type:'观点同意类',minutes:40,minWords:250,prompt:'University education should be free for everyone, regardless of their financial background. To what extent do you agree or disagree?',hint:'推荐 70/30 一边倒带让步：Body 1 讲打破贫富壁垒与社会流动；Body 2 先让步财政支出，再用长期税收回报 + 严格入学门槛反驳。'},
  {id:'w2',task:'Task 2',type:'双边讨论类',minutes:40,minWords:250,prompt:'Some people believe that governments should spend more money on public healthcare and disease prevention, while others argue that funding should prioritize medical research into new treatments. Discuss both views and give your own opinion.',hint:'贴合护理专业：Body 1 写医疗科研攻克绝症的价值；Body 2 写预防医疗的高性价比与减少医院拥挤 + 个人立场（预防优先、二者协同）。'},
  {id:'w3',task:'Task 2',type:'利弊权衡类',minutes:40,minWords:250,prompt:'More and more people are choosing to work remotely from home rather than commuting to an office. Do the advantages of this trend outweigh the disadvantages?',hint:'Body 1 占 35% 写孤独感/边界模糊；Body 2 占 65% 写省通勤/专注力/企业省租金，并点明“弊端可通过混合办公管控”坐实利大于弊。'},
  {id:'w4',task:'Task 2',type:'问题解决类',minutes:40,minWords:250,prompt:'In many major cities, traffic congestion has become a serious problem. What are the main causes of this issue, and what measures can governments and individuals take to solve it?',hint:'Body 1 写原因（人口集中 + 公交不足逼出私家车）；Body 2 必须同时覆盖政府（地铁/拥堵费）和个人（拼车/错峰）双主体！'},
  {id:'w5',task:'Task 1',type:'动态图表',minutes:20,minWords:150,prompt:'The chart shows the percentage of households with access to Radio (1995:82%, 2005:74%, 2015:61%, 2020:52%), Television (91%, 95%, 94%, 92%), and Internet (6%, 48%, 86%, 94%) in a European country from 1995 to 2020. Summarise the main features and make comparisons.',hint:'全篇一般过去时！Overview 不写数字：互联网激增并反超电视；电视高位平稳；收音机持续下降。'}
];

window.IeltsApp.DEFAULT_VOCAB = [
  {id:'v01',word:'accommodation',meaning:'住宿（注意双 c 双 m）',context:'Part 1 租房高频易错拼写词',tag:'听力拼写',level:0},
  {id:'v02',word:'questionnaire',meaning:'调查问卷（注意双 n）',context:'Part 3 学术讨论高频拼写词',tag:'听力拼写',level:0},
  {id:'v03',word:'colleague',meaning:'同事（注意 -ea- 和 -ue）',context:'No, a colleague at work recommended you.',tag:'听力拼写',level:0},
  {id:'v04',word:'cardiovascular',meaning:'心血管的',context:'Elevated night-time temperatures increase cardiovascular risk.',tag:'听力拼写',level:0},
  {id:'v05',word:'vegetation',meaning:'植被',context:'Expanding urban vegetation cools surrounding air via evaporation.',tag:'听力拼写',level:0},
  {id:'v06',word:'maintenance',meaning:'维护，保养',context:'Building maintenance costs rose sharply.',tag:'听力拼写',level:0},
  {id:'v07',word:'curriculum',meaning:'课程体系（双 r）',context:'Schools updated their science curriculum.',tag:'听力拼写',level:0},
  {id:'v08',word:'Wednesday',meaning:'星期三（易漏 d）',context:'Yoga classes on Wednesday evenings.',tag:'听力拼写',level:0},
  {id:'v09',word:'financial constraints',meaning:'资金限制 ↔ short on cash / budget cuts',context:'高频听力/阅读同义替换对',tag:'同义替换',level:0},
  {id:'v10',word:'pose a serious threat to',meaning:'对……构成严重威胁',context:'Sedentary habits pose a serious threat to cardiovascular health.',tag:'写作搭配',level:0},
  {id:'v11',word:'strike a balance between',meaning:'在……之间取得平衡',context:'Policies must strike a balance between innovation and safety.',tag:'写作搭配',level:0},
  {id:'v12',word:'alleviate chronic overcrowding',meaning:'缓解长期拥挤',context:'Early prevention alleviates chronic overcrowding in hospitals.',tag:'写作搭配',level:0},
  {id:'v13',word:'work in tandem',meaning:'协同配合，并肩起作用',context:'Research and prevention work in tandem to protect public health.',tag:'口语/写作',level:0},
  {id:'v14',word:'attention residue',meaning:'注意力残留',context:'This hidden mental gear-shift carries a price known as attention residue.',tag:'阅读核心词',level:0},
  {id:'v15',word:'inconclusive',meaning:'尚无定论的（YNNG 常见打脸词）',context:'Empirical evidence across generations remains inconclusive.',tag:'阅读核心词',level:0},
  {id:'v16',word:'indispensable',meaning:'不可或缺的',context:'Reliable regional rail remains indispensable.',tag:'写作搭配',level:0}
];
