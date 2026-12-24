/* ==========================================================================
   Application configuration & domain constants
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};

  var LEVELS = [
    {
      id: 1,
      label: 'LV.1',
      numeral: '01',
      name: '基礎港灣',
      en: 'Foundation Harbor',
      color: '#7ef0c8',
      deep: '#1d8f79',
      ink: '#175f52',
      icon: '⚓',
      desc: '從日常高頻字開始，建立閱讀與聽力的第一座基地。',
      focus: '日常高頻 · 基礎句型',
      position: { x: -13.6, y: 0, z: 2.8 }
    },
    {
      id: 2,
      label: 'LV.2',
      numeral: '02',
      name: '日常平原',
      en: 'Daily Plains',
      color: '#7cc7ff',
      deep: '#2d73aa',
      ink: '#1d5f8f',
      icon: '☀',
      desc: '把生活情境與常見搭配收進口袋，讓單字開始能派上用場。',
      focus: '生活情境 · 常見搭配',
      position: { x: -8.2, y: 0.65, z: -1.4 }
    },
    {
      id: 3,
      label: 'LV.3',
      numeral: '03',
      name: '探索森林',
      en: 'Explorer Forest',
      color: '#b9e88a',
      deep: '#5e923f',
      ink: '#3f6620',
      icon: '❧',
      desc: '跨出日常圈，練習描述、比較與表達原因的進階詞彙。',
      focus: '描述比較 · 段落理解',
      position: { x: -2.7, y: 1.3, z: -3.4 }
    },
    {
      id: 4,
      label: 'LV.4',
      numeral: '04',
      name: '學術高原',
      en: 'Academic Plateau',
      color: '#ffd479',
      deep: '#aa7a2a',
      ink: '#8a5a00',
      icon: '✦',
      desc: '進入學術與新聞語境，累積抽象概念與論證所需的字彙。',
      focus: '學術語境 · 抽象概念',
      position: { x: 2.7, y: 1.95, z: -3.4 }
    },
    {
      id: 5,
      label: 'LV.5',
      numeral: '05',
      name: '思辨山脈',
      en: 'Critical Ridge',
      color: '#ff9fbf',
      deep: '#a34b6c',
      ink: '#9c2f57',
      icon: '◇',
      desc: '在長句與複雜論點中辨識態度、因果與言外之意。',
      focus: '長句結構 · 論證態度',
      position: { x: 8.2, y: 2.6, z: -1.4 }
    },
    {
      id: 6,
      label: 'LV.6',
      numeral: '06',
      name: '精通群峰',
      en: 'Mastery Peaks',
      color: '#b9a7ff',
      deep: '#6d5bb5',
      ink: '#5a45a8',
      icon: '♛',
      desc: '挑戰高階書面語與低頻詞，完成大考閱讀的最後一段攻頂。',
      focus: '高階書面語 · 低頻詞',
      position: { x: 13.6, y: 3.25, z: 2.8 }
    }
  ];

  var THEME_ISLANDS = [
    {
      id: 'vocab',
      code: 'ISLAND 01',
      numeral: '01',
      name: '單字島',
      en: 'Vocabulary Island',
      color: '#7ef0c8',
      deep: '#1d8f79',
      desc: '進入 Level 1–6 字島群，進行 6 秒快測與完整版單字庫學習。',
      position: { x: -8.6, y: 0.4, z: 1.5 },
      ready: true
    },
    {
      id: 'grammar',
      code: 'ISLAND 02',
      numeral: '02',
      name: '文法句型島',
      en: 'Grammar & Syntax Island',
      color: '#7cc7ff',
      deep: '#2d73aa',
      desc: '規劃中 · 句型結構與文法練習。',
      position: { x: 0, y: 1.35, z: -2.4 },
      ready: false
    },
    {
      id: 'writing',
      code: 'ISLAND 03',
      numeral: '03',
      name: '寫作島',
      en: 'Writing & AI Studio',
      color: '#ffd479',
      deep: '#aa7a2a',
      desc: '規劃中 · 造句與寫作練習。',
      position: { x: 8.6, y: 0.4, z: 1.5 },
      ready: false
    }
  ];

  var THEME_ISLANDS = [
    {
      id: 'vocab',
      code: 'ISLAND 01',
      numeral: '01',
      name: '單字島',
      en: 'Vocabulary Archipelago',
      color: '#e8997a',
      deep: '#c47254',
      desc: '進入 Level 1–6 字島群，進行 6 秒快測與完整版單字庫學習。',
      position: { x: -10.8, y: 0.35, z: 2.2 },
      ready: true
    },
    {
      id: 'grammar',
      code: 'ISLAND 02',
      numeral: '02',
      name: '文法島',
      en: 'Grammar Tense Archipelago',
      color: '#7fa99b',
      deep: '#567f72',
      desc: '現在式、過去式、未來式三座島嶼，各收錄簡單／進行／完成／完成進行四種時態，含句型解析、例句與填空演練。',
      position: { x: -3.6, y: 1.15, z: -2.4 },
      ready: true
    },
    {
      id: 'topic',
      code: 'ISLAND 03',
      numeral: '03',
      name: '主題島',
      en: 'Topic & Scenario Island',
      color: '#c49a76',
      deep: '#987252',
      desc: '依生活與大考情境分類的主題學習區，整合情境字彙、句型與表達。',
      position: { x: 3.6, y: 1.15, z: -2.4 },
      ready: true
    },
    {
      id: 'writing',
      code: 'ISLAND 04',
      numeral: '04',
      name: '寫作島',
      en: 'Writing & AI Studio',
      color: '#e7c27d',
      deep: '#b8914b',
      desc: 'TravelEase 寫作特訓：3D 島嶼探索、句型寶庫、學測中譯英與作文批改。',
      position: { x: 10.8, y: 0.35, z: 2.2 },
      ready: true
    }
  ];

  var TOPIC_MODULES = [
    {
      id: 'campus-life',
      tag: 'TOPIC 01 · CAMPUS & ROUTINE',
      title: '校園作息與時間管理',
      summary: '描述課表、專題合作、作息安排與日常習慣的常用英文片語與句型。',
      phrases: [
        { en: 'keep a consistent routine', zh: '維持規律作息', ex: 'Keeping a consistent routine helps me stay focused during exams.' },
        { en: 'break a task into smaller steps', zh: '把任務拆成小步驟', ex: 'Breaking a long chapter into smaller steps makes review less stressful.' }
      ]
    },
    {
      id: 'travel-culture',
      tag: 'TOPIC 02 · TRAVEL & CITY',
      title: '城市探索與文化交流',
      summary: '涵蓋交通移動、咖啡館與市集體驗、景點介紹與文化比較表達。',
      phrases: [
        { en: 'within walking distance', zh: '步行可達的距離', ex: 'The cozy café is within walking distance of the station.' },
        { en: 'in contrast to', zh: '與……形成對比', ex: 'In contrast to noisy downtown streets, the hillside trail feels calm.' }
      ]
    },
    {
      id: 'science-mind',
      tag: 'TOPIC 03 · SCIENCE & SOCIETY',
      title: '科技、環境與身心健康',
      summary: '大考閱讀與寫作常見議題，練習因果論證、影響評估與提出解方。',
      phrases: [
        { en: 'have a positive impact on', zh: '對……產生正面影響', ex: 'Regular outdoor walks have a positive impact on both mood and sleep.' },
        { en: 'raise awareness of', zh: '提升對……的意識', ex: 'The campaign aims to raise awareness of sustainable habits.' }
      ]
    }
  ];

  var GRAMMAR_TENSE_ISLANDS = [
    {
      id: 'present',
      code: 'TENSE 01',
      numeral: '現',
      name: '現在式島',
      en: 'Present Tense Island',
      color: '#7fa99b',
      deep: '#537b6e',
      position: { x: -9.0, y: 0.5, z: 1.5 },
      formula: 'S + V (第三人稱單數 +s/-es) ／ am/are/is + V-ing ／ have/has + p.p.',
      summary: '聚焦習慣、客觀事實、當下動作與累積至今的經驗；大考常考主詞動詞一致與頻率副詞位置。',
      examples: [
        { en: 'She always checks her schedule before leaving home.', zh: '她出門前總是會確認行程表。', note: '習慣／頻率副詞 always 置於一般動詞前，主詞 She 搭配 checks。' },
        { en: 'The library has accumulated thousands of reference books.', zh: '這座圖書館已累積了數千本參考書。', note: '現在完成式強調過去累積至今的狀態。' }
      ],
      drill: {
        prompt: 'Neither the teacher nor the students ____ aware of the sudden schedule change.',
        options: [
          { text: 'A. are（就近一致原則，靠近複數名詞 students）', correct: true },
          { text: 'B. is（誤用單數動詞）', correct: false },
          { text: 'C. being（缺少be動詞）', correct: false }
        ]
      }
    },
    {
      id: 'past',
      code: 'TENSE 02',
      numeral: '過',
      name: '過去式島',
      en: 'Past Tense Island',
      color: '#e8997a',
      deep: '#be6f52',
      position: { x: 0, y: 1.4, z: -2.5 },
      formula: 'S + V-ed / 不規則過去式 ／ was/were + V-ing ／ had + p.p.',
      summary: '描繪過去特定時間發生的事件、過去習慣或先後發生的動作；大考常考過去式與現在完成式的時間線區別。',
      examples: [
        { en: 'They abandoned the outdoor plan when the storm arrived.', zh: '風暴抵達時，他們放棄了戶外計畫。', note: '明確過去事件與時間點，使用過去簡單式 abandoned / arrived。' },
        { en: 'By the time we arrived, the lecture had already begun.', zh: '我們抵達時，講座已經開始了。', note: '過去完成式 had begun 表示發生在過去另一動作（arrived）之前。' }
      ],
      drill: {
        prompt: 'I ____ the museum yesterday afternoon before heading to the station.',
        options: [
          { text: 'A. visited（yesterday afternoon 為明確過去時間）', correct: true },
          { text: 'B. have visited（不可與明確過去時間點 yesterday 連用）', correct: false },
          { text: 'C. am visiting（時態不符）', correct: false }
        ]
      }
    },
    {
      id: 'future',
      code: 'TENSE 03',
      numeral: '未',
      name: '未來式島',
      en: 'Future Tense Island',
      color: '#e7c27d',
      deep: '#b58d46',
      position: { x: 9.0, y: 0.5, z: 1.5 },
      formula: 'S + will / be going to + VR ／ be + V-ing（已安排行程）',
      summary: '表達預測、當下決定或既定計畫；大考常考「時間與條件副詞子句中，以現在式代替未來式（以現代未）」。',
      examples: [
        { en: 'We will announce the final results as soon as the review finishes.', zh: '審查一結束，我們就會公布最終結果。', note: 'as soon as 引導的時間子句用現在式 finishes 代表未來。' },
        { en: 'She is going to apply for the exchange program next semester.', zh: '她打算下學期申請交換計畫。', note: 'be going to 常用於事先計畫或有跡象的預測。' }
      ],
      drill: {
        prompt: 'We will start the quiz as soon as everyone ____ ready.',
        options: [
          { text: 'A. is（時間副詞子句以現在式代替未來式）', correct: true },
          { text: 'B. will be（時間副詞子句中通常不直接用 will）', correct: false },
          { text: 'C. was（時態錯誤）', correct: false }
        ]
      }
    }
  ];

  window.CEEC.CONFIG = {
    version: '1.0.0-phase1',
    appName: '大考英文字島',
    storageKeys: {
      state: 'ceec.archipelago.state.v1',
      vocab: 'ceec.archipelago.vocab.v1',
      aiCache: 'ceec.archipelago.ai.v1'
    },
    quiz: {
      questionCount: 20,
      secondsPerQuestion: 6,
      optionCount: 4,
      feedbackCorrectMs: 280,
      feedbackWrongMs: 1050,
      directions: ['en2zh', 'zh2en']
    },
    historyLimit: 40,
    levels: LEVELS,
    themeIslands: THEME_ISLANDS,
    topicModules: TOPIC_MODULES,
    grammarTenseIslands: GRAMMAR_TENSE_ISLANDS,
    levelById: LEVELS.reduce(function (map, level) {
      map[level.id] = level;
      return map;
    }, Object.create(null)),
    getLevel: function (id) {
      return window.CEEC.CONFIG.levelById[Number(id)] || null;
    },
    isValidLevel: function (id) {
      var number = Number(id);
      return Number.isInteger(number) && number >= 1 && number <= 6;
    }  ,
  topicModules: [
    {
      id: "airport-checkin",
      num: "SCENE 01 · AIRPORT",
      icon: "✈",
      title: "機場報到櫃檯",
      en: "Airport Check-in Counter",
      summary: "在機場櫃檯辦理報到、託運行李、選位與確認登機門，完成登機前的必要手續。",
      spots: [
        { en: "Check-in Counter", zh: "報到櫃檯", icon: "🧳" },
        { en: "Ground Staff / Agent", zh: "地勤人員", icon: "👩‍✈️" },
        { en: "Passport", zh: "護照", icon: "🛂" },
        { en: "Boarding Pass", zh: "登機證", icon: "🎫" },
        { en: "Baggage Scale", zh: "行李秤", icon: "⚖️" },
        { en: "Conveyor Belt", zh: "行李輸送帶", icon: "📦" },
        { en: "Departure Board", zh: "航班看板", icon: "🖥️" }
      ],
      vocab: [
        { en: "passport", pos: "n.", zh: "護照" },
        { en: "boarding pass", pos: "n.", zh: "登機證" },
        { en: "check-in counter", pos: "n.", zh: "報到櫃檯" },
        { en: "baggage drop", pos: "n.", zh: "行李託運處" },
        { en: "luggage / baggage", pos: "n.", zh: "行李" },
        { en: "suitcase", pos: "n.", zh: "行李箱" },
        { en: "carry-on (bag)", pos: "n.", zh: "隨身行李" },
        { en: "overweight", pos: "adj.", zh: "超重的" },
        { en: "aisle seat", pos: "n.", zh: "靠走道座位" },
        { en: "window seat", pos: "n.", zh: "靠窗座位" },
        { en: "gate", pos: "n.", zh: "登機門" },
        { en: "departure time", pos: "n.", zh: "起飛時間" },
        { en: "boarding time", pos: "n.", zh: "登機時間" }
      ],
      grammar: [
        { name: "禮貌請求 (Could / Would)", pattern: "Could I + V ...? / Would you mind + V-ing ...?", desc: "在櫃檯提出請求時更委婉有禮貌。" },
        { name: "詢問資訊 (What time / Which ...)", pattern: "What time is...? / Which gate...?", desc: "詢問時間、登機門等關鍵資訊。" }
      ],
      sentences: [
        { en: "Could I have an aisle seat, please?", zh: "請問可以給我靠走道的位子嗎？", label: "選位" },
        { en: "Where is the baggage drop?", zh: "行李託運處在哪裡？", label: "託運" },
        { en: "Is my luggage overweight?", zh: "我的行李超重了嗎？", label: "行李" },
        { en: "What time does boarding start?", zh: "幾點開始登機？", label: "登機" }
      ]
    },
    {
      id: "airplane-cabin",
      num: "SCENE 02 · AIRPLANE",
      icon: "🛫",
      title: "飛機客艙",
      en: "Airplane Cabin",
      summary: "在機艙內找到座位、放置行李、與空服員溝通需求，舒適完成飛行。",
      spots: [
        { en: "Cabin", zh: "機艙", icon: "✈️" },
        { en: "Flight Attendant", zh: "空服員", icon: "🧑‍✈️" },
        { en: "Overhead Bin", zh: "頭頂置物櫃", icon: "🧰" },
        { en: "Tray Table", zh: "摺疊餐桌", icon: "🍱" },
        { en: "Window Seat", zh: "靠窗座位", icon: "💺" },
        { en: "Aisle", zh: "走道", icon: "↔️" },
        { en: "Lavatory", zh: "機上洗手間", icon: "🚻" }
      ],
      vocab: [
        { en: "flight attendant", pos: "n.", zh: "空服員" },
        { en: "overhead bin / compartment", pos: "n.", zh: "頭頂置物櫃" },
        { en: "tray table", pos: "n.", zh: "摺疊餐桌" },
        { en: "seatbelt", pos: "n.", zh: "安全帶" },
        { en: "life jacket", pos: "n.", zh: "救生衣" },
        { en: "blanket", pos: "n.", zh: "毛毯" },
        { en: "pillow", pos: "n.", zh: "枕頭" },
        { en: "headphones / earbuds", pos: "n.", zh: "耳機" },
        { en: "turbulence", pos: "n.", zh: "亂流" },
        { en: "lavatory / restroom", pos: "n.", zh: "洗手間" },
        { en: "emergency exit", pos: "n.", zh: "緊急出口" }
      ],
      grammar: [
        { name: "請求協助 (Could you...?)", pattern: "Could you help me + V ...?", desc: "請空服員協助時的常用句型。" },
        { name: "詢問許可 (May I...?)", pattern: "May I + V ...?", desc: "詢問是否可以做某事。" }
      ],
      sentences: [
        { en: "Could you help me put my bag in the overhead bin?", zh: "可以幫我把包包放到上方置物櫃嗎？", label: "置物" },
        { en: "May I have some water, please?", zh: "請給我一些水好嗎？", label: "服務" },
        { en: "Please fasten your seatbelt.", zh: "請繫好安全帶。", label: "安全" },
        { en: "Where is the lavatory?", zh: "洗手間在哪裡？", label: "詢問" }
      ]
    },
    {
      id: "immigration-customs",
      num: "SCENE 03 · ARRIVAL",
      icon: "🛂",
      title: "入境海關",
      en: "Immigration & Customs",
      summary: "入境時接受證照查驗、回答旅遊目的與停留時間，並完成海關申報。",
      spots: [
        { en: "Immigration Counter", zh: "移民查驗櫃檯", icon: "🛃" },
        { en: "Immigration Officer", zh: "移民官", icon: "👮" },
        { en: "Passport Control", zh: "護照查驗", icon: "🛂" },
        { en: "Customs", zh: "海關", icon: "🧾" },
        { en: "Baggage Claim", zh: "行李轉盤", icon: "🛄" },
        { en: "Declaration Channel", zh: "申報通道", icon: "🚪" }
      ],
      vocab: [
        { en: "immigration", pos: "n.", zh: "入境查驗" },
        { en: "customs", pos: "n.", zh: "海關" },
        { en: "arrival card", pos: "n.", zh: "入境卡" },
        { en: "purpose of visit", pos: "n.", zh: "訪問目的" },
        { en: "tourism / sightseeing", pos: "n.", zh: "觀光" },
        { en: "business trip", pos: "n.", zh: "商務旅行" },
        { en: "declare", pos: "v.", zh: "申報" },
        { en: "nothing to declare", pos: "phr.", zh: "無需申報" },
        { en: "currency", pos: "n.", zh: "貨幣" },
        { en: "visa", pos: "n.", zh: "簽證" },
        { en: "stay", pos: "n./v.", zh: "停留" }
      ],
      grammar: [
        { name: "目的表達 (I'm here to...)", pattern: "I'm here to + V / I'm here for + N", desc: "說明入境目的。" },
        { name: "時間長度 (for + duration)", pattern: "I'll stay for + 時間", desc: "回答停留時間。" }
      ],
      sentences: [
        { en: "I'm here for sightseeing.", zh: "我是來觀光的。", label: "目的" },
        { en: "I'll stay for five days.", zh: "我會停留五天。", label: "停留" },
        { en: "I have nothing to declare.", zh: "我沒有需要申報的物品。", label: "申報" },
        { en: "Here is my passport and arrival card.", zh: "這是我的護照和入境卡。", label: "查驗" }
      ]
    },
    {
      id: "hotel-lobby",
      num: "SCENE 04 · HOTEL",
      icon: "🏨",
      title: "飯店大廳",
      en: "Hotel Lobby",
      summary: "在飯店櫃檯辦理入住/退房、詢問設施與時間，並請求寄放行李等服務。",
      spots: [
        { en: "Front Desk", zh: "櫃檯", icon: "🛎️" },
        { en: "Receptionist", zh: "櫃檯人員", icon: "🧑‍💼" },
        { en: "Lobby", zh: "大廳", icon: "🏨" },
        { en: "Key Card", zh: "房卡", icon: "💳" },
        { en: "Elevator / Lift", zh: "電梯", icon: "🛗" },
        { en: "Concierge", zh: "禮賓服務台", icon: "🗝️" },
        { en: "Luggage Cart", zh: "行李推車", icon: "🧳" }
      ],
      vocab: [
        { en: "reservation / booking", pos: "n.", zh: "訂房" },
        { en: "check in", pos: "v.", zh: "辦理入住" },
        { en: "check out", pos: "v.", zh: "辦理退房" },
        { en: "reception / front desk", pos: "n.", zh: "櫃檯" },
        { en: "key card", pos: "n.", zh: "房卡" },
        { en: "deposit", pos: "n.", zh: "押金" },
        { en: "amenities", pos: "n.", zh: "設施/備品" },
        { en: "breakfast included", pos: "phr.", zh: "含早餐" },
        { en: "luggage storage", pos: "n.", zh: "行李寄放" },
        { en: "upgrade", pos: "v./n.", zh: "升等" }
      ],
      grammar: [
        { name: "完成預約 (I have a reservation...)", pattern: "I have a reservation under + 名字", desc: "入住時報上訂房資訊。" },
        { name: "詢問時間/政策 (What time...?)", pattern: "What time is check-out? / Is breakfast included?", desc: "詢問飯店規則與服務。" }
      ],
      sentences: [
        { en: "I have a reservation under Lin.", zh: "我用 Lin 的名字訂了房。", label: "入住" },
        { en: "What time is check-out?", zh: "退房時間是幾點？", label: "詢問" },
        { en: "Can I leave my luggage here after check-out?", zh: "退房後可以把行李寄放在這裡嗎？", label: "寄放" },
        { en: "Is breakfast included?", zh: "有包含早餐嗎？", label: "設施" }
      ]
    },
    {
      id: "hotel-room",
      num: "SCENE 05 · ROOM",
      icon: "🛏️",
      title: "飯店房間",
      en: "Hotel Room",
      summary: "在房間內使用設備、反映問題、請求客房服務或備品，處理住宿需求。",
      spots: [
        { en: "Bed", zh: "床", icon: "🛏️" },
        { en: "Air Conditioner", zh: "冷氣空調", icon: "❄️" },
        { en: "Bathroom", zh: "浴室", icon: "🚿" },
        { en: "Housekeeping", zh: "房務人員", icon: "🧹" },
        { en: "Safe", zh: "保險箱", icon: "🔐" },
        { en: "Room Service Tray", zh: "客房服務餐盤", icon: "🍽️" },
        { en: "Power Outlet", zh: "插座", icon: "🔌" }
      ],
      vocab: [
        { en: "air conditioner (AC)", pos: "n.", zh: "冷氣" },
        { en: "towel", pos: "n.", zh: "毛巾" },
        { en: "pillow", pos: "n.", zh: "枕頭" },
        { en: "blanket", pos: "n.", zh: "棉被/毛毯" },
        { en: "toiletries", pos: "n.", zh: "盥洗用品" },
        { en: "hair dryer", pos: "n.", zh: "吹風機" },
        { en: "Wi-Fi password", pos: "n.", zh: "Wi-Fi 密碼" },
        { en: "outlet / socket", pos: "n.", zh: "插座" },
        { en: "housekeeping", pos: "n.", zh: "房務清潔" },
        { en: "room service", pos: "n.", zh: "客房服務" },
        { en: "broken", pos: "adj.", zh: "壞掉的" }
      ],
      grammar: [
        { name: "問題回報 (There is a problem...)", pattern: "The + N is not working / is broken.", desc: "描述房間設備故障。" },
        { name: "請求補給 (Could I get...?)", pattern: "Could I get extra + N, please?", desc: "請求額外備品。" }
      ],
      sentences: [
        { en: "The air conditioner isn't working.", zh: "冷氣壞了不能運作。", label: "報修" },
        { en: "Could I get extra towels, please?", zh: "可以再給我一些毛巾嗎？", label: "備品" },
        { en: "What's the Wi-Fi password?", zh: "Wi-Fi 密碼是什麼？", label: "詢問" },
        { en: "I'd like to order room service.", zh: "我想點客房服務。", label: "服務" }
      ]
    },
    {
      id: "restaurant",
      num: "SCENE 06 · RESTAURANT",
      icon: "🍽️",
      title: "餐廳",
      en: "Restaurant",
      summary: "在餐廳訂位、點餐、詢問餐點內容與買單，完成用餐體驗。",
      spots: [
        { en: "Dining Table", zh: "餐桌", icon: "🍽️" },
        { en: "Waiter / Server", zh: "服務生", icon: "🧑‍🍳" },
        { en: "Menu", zh: "菜單", icon: "📋" },
        { en: "Booth / Seat", zh: "卡座座位", icon: "🪑" },
        { en: "Kitchen", zh: "廚房", icon: "👨‍🍳" },
        { en: "Cashier", zh: "結帳櫃檯", icon: "🧾" },
        { en: "Table Setting", zh: "餐具擺設", icon: "🍴" }
      ],
      vocab: [
        { en: "menu", pos: "n.", zh: "菜單" },
        { en: "appetizer", pos: "n.", zh: "前菜" },
        { en: "main course", pos: "n.", zh: "主餐" },
        { en: "dessert", pos: "n.", zh: "甜點" },
        { en: "beverage / drink", pos: "n.", zh: "飲料" },
        { en: "reservation", pos: "n.", zh: "訂位" },
        { en: "allergic to", pos: "adj.", zh: "對...過敏" },
        { en: "spicy", pos: "adj.", zh: "辣的" },
        { en: "bill / check", pos: "n.", zh: "帳單" },
        { en: "tip", pos: "n.", zh: "小費" },
        { en: "rare / medium / well-done", pos: "adj.", zh: "三分/五分/全熟" }
      ],
      grammar: [
        { name: "點餐 (I'd like...)", pattern: "I'd like + 餐點, please.", desc: "有禮貌地點餐。" },
        { name: "詢問推薦 (What do you recommend?)", pattern: "What do you recommend? / What's the special today?", desc: "請服務生推薦餐點。" }
      ],
      sentences: [
        { en: "A table for two, please.", zh: "請給我們兩人座位。", label: "入座" },
        { en: "I'd like the steak, medium rare.", zh: "我想要牛排，五分熟。", label: "點餐" },
        { en: "I'm allergic to peanuts.", zh: "我對花生過敏。", label: "過敏" },
        { en: "Could we have the bill, please?", zh: "請給我們帳單。", label: "結帳" }
      ]
    },
    {
      id: "cafe",
      num: "SCENE 07 · CAFE",
      icon: "☕",
      title: "咖啡廳",
      en: "Cafe",
      summary: "在咖啡廳點飲料與甜點、選擇內用或外帶，詢問客製化選項。",
      spots: [
        { en: "Counter", zh: "吧檯", icon: "☕" },
        { en: "Barista", zh: "咖啡師", icon: "🧑‍🍳" },
        { en: "Espresso Machine", zh: "義式咖啡機", icon: "⚙️" },
        { en: "Pastry Case", zh: "糕點櫃", icon: "🥐" },
        { en: "Menu Board", zh: "菜單看板", icon: "🪧" },
        { en: "Pickup Area", zh: "取餐區", icon: "📦" },
        { en: "Table Seat", zh: "座位", icon: "🪑" }
      ],
      vocab: [
        { en: "latte", pos: "n.", zh: "拿鐵" },
        { en: "americano", pos: "n.", zh: "美式咖啡" },
        { en: "cappuccino", pos: "n.", zh: "卡布奇諾" },
        { en: "espresso", pos: "n.", zh: "濃縮咖啡" },
        { en: "iced / hot", pos: "adj.", zh: "冰的/熱的" },
        { en: "decaf", pos: "adj.", zh: "低咖啡因/無咖啡因" },
        { en: "oat milk / soy milk", pos: "n.", zh: "燕麥奶/豆奶" },
        { en: "for here / to go", pos: "phr.", zh: "內用/外帶" },
        { en: "pastry", pos: "n.", zh: "糕點" },
        { en: "straw", pos: "n.", zh: "吸管" },
        { en: "receipt", pos: "n.", zh: "收據" }
      ],
      grammar: [
        { name: "客製化點餐 (Can I get...?)", pattern: "Can I get a + size + drink, + 客製化?", desc: "點飲料並指定大小與客製化。" },
        { name: "選擇問句 (For here or to go?)", pattern: "For here or to go?", desc: "內用外帶的常見問答。" }
      ],
      sentences: [
        { en: "Can I get a medium iced latte, please?", zh: "我可以點一杯中杯冰拿鐵嗎？", label: "點餐" },
        { en: "For here or to go? — To go, please.", zh: "內用還是外帶？— 外帶，謝謝。", label: "內外帶" },
        { en: "Can I have oat milk instead?", zh: "可以改成燕麥奶嗎？", label: "客製化" },
        { en: "May I have the receipt?", zh: "可以給我收據嗎？", label: "收據" }
      ]
    },
    {
      id: "convenience-store",
      num: "SCENE 08 · STORE",
      icon: "🏪",
      title: "超商",
      en: "Convenience Store",
      summary: "在便利商店找商品、結帳、詢問加熱與袋子等日常購物情境。",
      spots: [
        { en: "Aisle", zh: "貨架走道", icon: "🏪" },
        { en: "Cashier", zh: "收銀員", icon: "🧑‍💼" },
        { en: "Microwave", zh: "微波爐", icon: "📠" },
        { en: "Fridge", zh: "冷藏櫃", icon: "🧊" },
        { en: "Shelves", zh: "商品貨架", icon: "🗄️" },
        { en: "Checkout Counter", zh: "結帳櫃檯", icon: "🧾" },
        { en: "ATM", zh: "提款機", icon: "🏧" }
      ],
      vocab: [
        { en: "cashier", pos: "n.", zh: "收銀員" },
        { en: "receipt", pos: "n.", zh: "收據" },
        { en: "plastic bag", pos: "n.", zh: "塑膠袋" },
        { en: "microwave", pos: "v./n.", zh: "微波(加熱)/微波爐" },
        { en: "straw", pos: "n.", zh: "吸管" },
        { en: "chopsticks", pos: "n.", zh: "筷子" },
        { en: "bottled water", pos: "n.", zh: "瓶裝水" },
        { en: "snack", pos: "n.", zh: "零食" },
        { en: "change (money)", pos: "n.", zh: "零錢/找零" },
        { en: "pay by card / cash", pos: "phr.", zh: "刷卡/付現" }
      ],
      grammar: [
        { name: "詢問是否提供 (Do you have...?)", pattern: "Do you have + 物品?", desc: "詢問店裡是否有某物品或服務。" },
        { name: "請求動作 (Could you...?)", pattern: "Could you + V + it for me?", desc: "請店員幫忙加熱、裝袋等。" }
      ],
      sentences: [
        { en: "Do you have a plastic bag?", zh: "有塑膠袋嗎？", label: "詢問" },
        { en: "Could you microwave this for me?", zh: "可以幫我微波加熱這個嗎？", label: "請求" },
        { en: "I'll pay by card.", zh: "我要刷卡付款。", label: "付款" },
        { en: "May I have a receipt, please?", zh: "可以給我收據嗎？", label: "收據" }
      ]
    },
    {
      id: "subway-platform",
      num: "SCENE 09 · SUBWAY",
      icon: "🚇",
      title: "捷運月台",
      en: "Subway / MRT Platform",
      summary: "在捷運站購票、找路線與月台、確認轉乘與末班車時間。",
      spots: [
        { en: "Ticket Gate", zh: "驗票閘門", icon: "🚧" },
        { en: "Platform", zh: "月台", icon: "🚉" },
        { en: "Ticket Machine", zh: "售票機", icon: "🎫" },
        { en: "Train", zh: "列車", icon: "🚆" },
        { en: "Route Map", zh: "路線圖", icon: "🗺️" },
        { en: "Exit Sign", zh: "出口指示", icon: "🚪" },
        { en: "Bench", zh: "候車座椅", icon: "🪑" }
      ],
      vocab: [
        { en: "platform", pos: "n.", zh: "月台" },
        { en: "fare", pos: "n.", zh: "票價/車資" },
        { en: "one-way ticket", pos: "n.", zh: "單程票" },
        { en: "round trip", pos: "n.", zh: "來回票" },
        { en: "token / card", pos: "n.", zh: "代幣/票卡" },
        { en: "transfer", pos: "v./n.", zh: "轉乘" },
        { en: "line", pos: "n.", zh: "路線" },
        { en: "bound for / to", pos: "phr.", zh: "開往..." },
        { en: "exit", pos: "n.", zh: "出口" },
        { en: "timetable / schedule", pos: "n.", zh: "時刻表" },
        { en: "last train", pos: "n.", zh: "末班車" }
      ],
      grammar: [
        { name: "路線詢問 (How do I get to...?)", pattern: "How do I get to + 地點?", desc: "詢問如何搭乘捷運到目的地。" },
        { name: "轉乘說明 (Transfer to...)", pattern: "Transfer to the + line + at + 站名.", desc: "說明轉乘路線與站點。" }
      ],
      sentences: [
        { en: "How do I get to Taipei Main Station?", zh: "我要怎麼到台北車站？", label: "問路" },
        { en: "Which platform is for the airport line?", zh: "往機場線的月台是哪一個？", label: "月台" },
        { en: "Do I need to transfer?", zh: "我需要轉乘嗎？", label: "轉乘" },
        { en: "What time is the last train?", zh: "末班車是幾點？", label: "末班車" }
      ]
    },
    {
      id: "street-intersection",
      num: "SCENE 10 · STREET",
      icon: "🚦",
      title: "街道轉角",
      en: "Street Intersection",
      summary: "在街道上問路、辨認方向與地標，找到目的地並安全過馬路。",
      spots: [
        { en: "Crosswalk", zh: "斑馬線", icon: "🚸" },
        { en: "Traffic Light", zh: "紅綠燈", icon: "🚦" },
        { en: "Corner", zh: "轉角", icon: "↪️" },
        { en: "Sidewalk", zh: "人行道", icon: "🚶" },
        { en: "Street Sign", zh: "路標", icon: "🪧" },
        { en: "Landmark / Map", zh: "地標/地圖", icon: "🗺️" },
        { en: "Bus Stop", zh: "公車站", icon: "🚏" }
      ],
      vocab: [
        { en: "intersection", pos: "n.", zh: "十字路口" },
        { en: "crosswalk", pos: "n.", zh: "斑馬線" },
        { en: "traffic light", pos: "n.", zh: "紅綠燈" },
        { en: "corner", pos: "n.", zh: "轉角" },
        { en: "block", pos: "n.", zh: "街區" },
        { en: "go straight", pos: "phr.", zh: "直走" },
        { en: "turn left / right", pos: "phr.", zh: "左轉/右轉" },
        { en: "across from", pos: "phr.", zh: "在...對面" },
        { en: "next to", pos: "phr.", zh: "在...旁邊" },
        { en: "landmark", pos: "n.", zh: "地標" }
      ],
      grammar: [
        { name: "指路句型 (Go straight / Turn...)", pattern: "Go straight for + 距離, then turn + left/right.", desc: "給予或理解方向指示。" },
        { name: "位置描述 (It's across from...)", pattern: "It's across from / next to + 地點.", desc: "用地標描述位置。" }
      ],
      sentences: [
        { en: "Excuse me, how do I get to the station?", zh: "不好意思，請問車站怎麼走？", label: "問路" },
        { en: "Go straight and turn left at the corner.", zh: "直走然後在轉角左轉。", label: "指路" },
        { en: "It's across from the convenience store.", zh: "它在便利商店的對面。", label: "位置" },
        { en: "Is it within walking distance?", zh: "走路可以到嗎？", label: "距離" }
      ]
    }
  ]

  };
}());