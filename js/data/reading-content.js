/* ==========================================================================
   Reading lighthouse - short CEEC-style passages for the vocabulary island.
   One passage per level. Each passage has a glossary, comprehension
   questions and a lighthouse-log takeaway.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};

  window.CEEC.READING_PASSAGES = [
    {
      id: "L1-lost-umbrella",
      level: 1,
      title: "The Lost Umbrella",
      titleZh: "消失的雨傘",
      minutes: 3,
      text: [
        "On a rainy afternoon, Mia and her father stood in front of the library. Mia held a red umbrella against the wind. A tall adult in a yellow coat asked, “Is this yours?” She was afraid to answer at first, because the umbrella was not hers. Then she saw the address on the handle. It was the address of her neighbor, Mr. Chen.",
        "Her father did not agree with walking home without an umbrella, so they decided to visit Mr. Chen. He was happy to see them. “I lost this umbrella last week,” he said. Mia felt proud. On the way home, the rain stopped, and the afternoon sky turned gold."
      ],
      glossary: [
        { en: "afternoon", zh: "下午" },
        { en: "against", zh: "逆著；靠著" },
        { en: "adult", zh: "成年人" },
        { en: "afraid", zh: "害怕的" },
        { en: "address", zh: "地址" },
        { en: "agree", zh: "同意" }
      ],
      questions: [
        {
          prompt: "Where were Mia and her father at the beginning?",
          options: ["At the library", "At Mr. Chen's house", "At a bus stop", "At school"],
          skill: "detail",
          answer: 0,
          explain: "第一段說他們站在圖書館前（in front of the library）。"
        },
        {
          prompt: "Why was Mia afraid at first?",
          options: ["The rain was very heavy", "She did not know whose umbrella it was", "Her father was angry", "She lost her own umbrella"],
          skill: "detail",
          answer: 1,
          explain: "她一開始不敢回答，因為那把傘不是她的，她不知道該怎麼說。"
        },
        {
          prompt: "What did they do after Mia saw the address?",
          options: ["They called the police", "They went to Mr. Chen's home", "They left the umbrella at the library", "They bought a new umbrella"],
          skill: "detail",
          answer: 1,
          explain: "地址是鄰居 Mr. Chen 的，所以他們決定去拜訪他。"
        },
        {
          prompt: "In “Mia held a red umbrella against the wind,” “against” is closest in meaning to…",
          options: ["facing the force of", "because of", "with the help of", "in front of"],
          skill: "vocab",
          answer: 0,
          explain: "against the wind 表示「逆著風、迎著風」，最接近 facing the force of。"
        }
      ],
      log: "閱讀提示：遇到不認識的字，先看它在句子裡修飾誰、和哪個動作有關，再猜意思。"
    },
    {
      id: "L2-weekend-abroad",
      level: 2,
      title: "A Weekend Abroad",
      titleZh: "出國兩天一夜",
      minutes: 3,
      text: [
        "Last month, Leo and his sister had the chance to travel abroad for a weekend. Their aim was simple: see a new city and practice English. They arrived on Friday evening. The hotel clerk was friendly and helped them accept a room upgrade.",
        "On Saturday, they joined an active walking tour. The guide liked to argue about history in a funny way, but everyone enjoyed it. Leo had the ability to understand most of the tour, and his sister took notes. By Sunday, they agreed that the trip was short but worth it. “Next time,” Leo said, “we should stay longer.” Their parents accepted the idea immediately."
      ],
      glossary: [
        { en: "abroad", zh: "在國外" },
        { en: "aim", zh: "目標" },
        { en: "arrive", zh: "抵達" },
        { en: "accept", zh: "接受" },
        { en: "active", zh: "活躍的；活動量大的" },
        { en: "argue", zh: "爭論" },
        { en: "ability", zh: "能力" }
      ],
      questions: [
        {
          prompt: "Why did Leo and his sister travel abroad?",
          options: ["To visit relatives", "To see a new city and practice English", "To study history", "To buy a new camera"],
          skill: "detail",
          answer: 1,
          explain: "第二句直接說明 aim：see a new city and practice English。"
        },
        {
          prompt: "What did the hotel clerk do?",
          options: ["Gave them a map", "Helped them accept a room upgrade", "Canceled their room", "Asked them to leave"],
          skill: "detail",
          answer: 1,
          explain: "They arrived 後，旅館人員幫他們接受了房間升等。"
        },
        {
          prompt: "What did they agree on by Sunday?",
          options: ["The trip was short but worth it", "The guide was boring", "They should never travel again", "The hotel was too expensive"],
          skill: "detail",
          answer: 0,
          explain: "They agreed that the trip was short but worth it。"
        },
        {
          prompt: "An “active walking tour” is most likely a tour that…",
          options: ["involves a lot of walking and movement", "takes place at night", "focuses on shopping", "is only for children"],
          skill: "inference",
          answer: 0,
          explain: "active 指活動量大的，走路行程自然是「走很多路、動來動去」。"
        }
      ],
      log: "閱讀提示：note 不一定是「筆記」，也可能是動詞「留意」。先判斷詞性，再選最合理的意思。"
    },
    {
      id: "L3-school-garden",
      level: 3,
      title: "The School Garden Adventure",
      titleZh: "校園菜園大冒險",
      minutes: 4,
      text: [
        "At first, the school garden project felt like an adventure. Students planted tomatoes, beans, and flowers behind the science building. Then an accident happened: someone left the water on all night. In the morning, the young plants were lying in the mud.",
        "The teacher did not shout. She asked the team to admit what went wrong and to think of a solution. One student remembered her grandmother's advice: “Do not drown the roots.” They adjusted the soil and built a small drain. Two weeks later, the garden was green again. The principal came to admire their work and said they had achieved something important. “A good gardener,” she smiled, “is not someone who never makes mistakes, but someone who learns from them.”"
      ],
      glossary: [
        { en: "adventure", zh: "冒險；有趣的經歷" },
        { en: "accident", zh: "意外" },
        { en: "admit", zh: "承認" },
        { en: "advice", zh: "建議" },
        { en: "admire", zh: "欣賞；讚美" },
        { en: "achieve", zh: "達成" }
      ],
      questions: [
        {
          prompt: "What happened to the young plants?",
          options: ["They grew very fast", "They were lying in the mud", "They were eaten by animals", "They were sold at a market"],
          skill: "detail",
          answer: 1,
          explain: "有人整晚沒關水，隔天小植物都倒在水窪泥巴裡。"
        },
        {
          prompt: "What did the teacher ask the team to do?",
          options: ["Forget the whole project", "Admit the mistake and find a solution", "Blame the student who left the water on", "Build a new garden somewhere else"],
          skill: "detail",
          answer: 1,
          explain: "老師沒有罵人，而是請團隊承認問題並想辦法解決。"
        },
        {
          prompt: "Why did the principal come to the garden?",
          options: ["To close the project", "To pick tomatoes", "To admire the students' work", "To teach a science class"],
          skill: "detail",
          answer: 2,
          explain: "校長來欣賞他們的作品，並肯定他們學到的東西。"
        },
        {
          prompt: "The sentence “A good gardener is not someone who never makes mistakes, but someone who learns from them” means…",
          options: ["Gardening is very easy", "Mistakes are useless", "Learning from mistakes matters more than being perfect", "Only teachers can grow plants"],
          skill: "inference",
          answer: 2,
          explain: "重點是「從錯誤中學習」比「從不犯錯」更重要。"
        }
      ],
      log: "閱讀提示：轉折詞 but 很重要。它後面的內容，往往才是作者真正想強調的重點。"
    },
    {
      id: "L4-science-of-sleep",
      level: 4,
      title: "The Science of Sleep",
      titleZh: "睡眠的科學",
      minutes: 4,
      text: [
        "Sleep looks passive, but the brain is busy. During deep sleep, the brain absorbs what you learned during the day and connects new information with old memories. Researchers who study students have found that a short nap can help you accomplish more than an extra hour of cramming.",
        "Modern life makes it easy to abandon good habits. Screens keep us awake, and ambitious schedules push sleep to the bottom of the list. Yet the body needs time to adapt and recover. Teenagers, especially, need about eight to ten hours a night. If you want to acquire a skill, practice it, then sleep on it. You may wake up with a better answer than you had the night before."
      ],
      glossary: [
        { en: "absorb", zh: "吸收" },
        { en: "accomplish", zh: "完成" },
        { en: "abandon", zh: "放棄" },
        { en: "ambitious", zh: "有企圖心的；宏大的" },
        { en: "adapt", zh: "適應" },
        { en: "acquire", zh: "獲得；習得" }
      ],
      questions: [
        {
          prompt: "What does the brain do during deep sleep?",
          options: ["It stops working completely", "It absorbs and connects what you learned", "It only dreams", "It forgets everything from the day"],
          skill: "detail",
          answer: 1,
          explain: "第二句說大腦會吸收白天學到的東西，並與舊記憶連結。"
        },
        {
          prompt: "According to the passage, a short nap can…",
          options: ["replace all night-time sleep", "help you accomplish more than extra cramming", "make you worse at school", "cure all health problems"],
          skill: "detail",
          answer: 1,
          explain: "研究者發現，短暫小睡可能比多一小時死背更有幫助。"
        },
        {
          prompt: "Why is sleep often pushed to the bottom of the list?",
          options: ["Because screens and busy schedules take its place", "Because people do not need it", "Because it is expensive", "Because only teenagers need sleep"],
          skill: "detail",
          answer: 0,
          explain: "第三段提到螢幕讓我們清醒，野心大的行程把睡眠排到最後。"
        },
        {
          prompt: "In the last sentence, “sleep on it” suggests that you should…",
          options: ["give up on the problem", "take a nap instead of studying", "give your brain time before deciding or answering", "write the answer down immediately"],
          skill: "vocab",
          answer: 2,
          explain: "sleep on it 是慣用語，意思是「先睡一覺，讓大腦沉澱後再決定」。"
        }
      ],
      log: "閱讀提示：看到 Yet、However 這類轉折詞，先停一下，想想作者前面的說法和後面的重點有什麼差別。"
    },
    {
      id: "L5-cars-in-cities",
      level: 5,
      title: "Should Cities Limit Cars?",
      titleZh: "城市該限制汽車嗎？",
      minutes: 5,
      text: [
        "City streets are crowded, and the air is not always clean. Some people argue that we should limit cars in the center and make more room for buses, bicycles, and pedestrians. They acknowledge that change is hard, but they point to cities where traffic has fallen and parks have replaced parking spaces.",
        "Others adore the freedom of driving. For them, a car is not a luxury; it is how they get to work, carry groceries, or help an aging parent. An adolescent might dream of a first car, while a delivery driver depends on one every day.",
        "The debate is not really about cars. It is about whose needs are on the agenda. A good plan might alter the city slowly: clear bus lanes, cheaper fares, safe bike paths, and parking only where it is needed. In abundant space, everyone gets a little more room to move."
      ],
      glossary: [
        { en: "abundant", zh: "充足的" },
        { en: "acknowledge", zh: "承認" },
        { en: "adolescent", zh: "青少年" },
        { en: "adore", zh: "喜愛；熱愛" },
        { en: "agenda", zh: "議程；優先事項" },
        { en: "alter", zh: "改變" }
      ],
      questions: [
        {
          prompt: "What do supporters of limiting cars point to?",
          options: ["Cities with less traffic and more parks", "Cities with no public transport", "Cheaper cars everywhere", "The end of all driving"],
          skill: "detail",
          answer: 0,
          explain: "They point to cities where traffic has fallen and parks have replaced parking spaces."
        },
        {
          prompt: "Why do some people depend on cars?",
          options: ["They only drive for fun", "They need them for work, groceries, or helping family", "They hate buses", "They want to race"],
          skill: "detail",
          answer: 1,
          explain: "第二段列出工作、採買、照顧年長父母等實際需求。"
        },
        {
          prompt: "What is the passage mainly about?",
          options: ["The history of the automobile", "How to drive safely", "Balancing different needs in city planning", "Why all cars should be banned"],
          skill: "main",
          answer: 2,
          explain: "文章兩邊都陳述，最後結論是城市規劃要平衡各種需求。"
        },
        {
          prompt: "The phrase “whose needs are on the agenda” is closest to…",
          options: ["which needs are being considered", "who owns the most cars", "who has the biggest house", "which street is the busiest"],
          skill: "vocab",
          answer: 0,
          explain: "on the agenda 指「被排進討論、被重視」的需求。"
        }
      ],
      log: "閱讀提示：論說文常先提出正方、再提出反方，最後給出自己的折衷。把每一段的角色標出來，主旨就清楚了。"
    },
    {
      id: "L6-learning-from-failure",
      level: 6,
      title: "Learning from Failure",
      titleZh: "從失敗中學習",
      minutes: 5,
      text: [
        "Failure is often treated as a dead end, yet it can accelerate learning. When a student misses a math problem, the mistake is not the opposite of progress; it is information. Psychologists advocate a simple habit: after an error, explain what you thought and why it was wrong. This turns a vague feeling of defeat into a clear next step.",
        "Good schools try to make feedback accessible to everyone, not only the students who already understand. They accommodate different ways of learning: a diagram, a spoken explanation, or a worked example. Over a semester, small corrections accumulate into real skill.",
        "An alternative to chasing perfect scores is to track improvement. Ask, “What can I do now that I could not do last month?” That question turns failure into a map. The goal is not to avoid mistakes, but to make them useful."
      ],
      glossary: [
        { en: "accelerate", zh: "加速" },
        { en: "advocate", zh: "提倡；主張" },
        { en: "accessible", zh: "可取得的；易懂的" },
        { en: "accommodate", zh: "配合；容納" },
        { en: "accumulate", zh: "累積" },
        { en: "alternative", zh: "替代方案" }
      ],
      questions: [
        {
          prompt: "What does the author say a mistake is?",
          options: ["The opposite of progress", "Information that can guide the next step", "A reason to stop trying", "Something only weak students make"],
          answer: 1,
          skill: "detail",
          explain: "the mistake is not the opposite of progress; it is information。"
        },
        {
          prompt: "What habit do psychologists advocate?",
          options: ["Avoiding difficult problems", "Explaining what you thought and why it was wrong", "Memorizing every answer", "Comparing yourself with others"],
          skill: "detail",
          answer: 1,
          explain: "文章建議：犯錯後說明自己原本怎麼想、為什麼錯了。"
        },
        {
          prompt: "What does “accommodate different ways of learning” mean?",
          options: ["Ignore students who learn slowly", "Support different learning styles", "Make everyone learn the same way", "Give everyone the same test"],
          skill: "vocab",
          answer: 1,
          explain: "accommodate 在此是「配合、容納」，也就是支援不同的學習方式。"
        },
        {
          prompt: "What is an alternative to chasing perfect scores?",
          options: ["Tracking improvement", "Never taking a test", "Only studying easy subjects", "Forgetting the past"],
          skill: "detail",
          answer: 0,
          explain: "An alternative ... is to track improvement，並用「我現在能做什麼」來檢視成長。"
        }
      ],
      log: "閱讀提示：抽象文章常用比喻。把 map、dead end 這類字換成生活畫面，意思會更容易留下來。"
    },
    {
      id: "L4-ship-under-ice",
      level: 4,
      title: "The Ship Beneath the Ice",
      titleZh: "冰層下的沉船",
      minutes: 4,
      text: [
        "In March 2022, a search team announced that it had found the wreck of the Endurance, a ship that sank in the Weddell Sea in 1915. Ernest Shackleton and his crew had abandoned the vessel after ice crushed its wooden hull. All 28 men survived, but the ship disappeared beneath the ice for more than a century.",
        "Why did it take so long to locate? The Weddell Sea is covered by thick, shifting ice, and the water is extremely cold and deep. The team spent years adapting its plan, testing sonar equipment and waiting for suitable conditions. When the wreck finally appeared on a screen, the researchers were astonished by how well it had been preserved. The name on the stern was still visible, and many cabin windows remained intact.",
        "The discovery does more than satisfy curiosity. It reminds us that exploration is not only about reaching a place, but about learning to work with difficult conditions."
      ],
      glossary: [
        { en: "abandon", zh: "放棄；棄船" },
        { en: "vessel", zh: "船；大型船隻" },
        { en: "adapt", zh: "調整；適應" },
        { en: "preserve", zh: "保存" },
        { en: "curiosity", zh: "好奇心" },
        { en: "hull", zh: "船身；船殼" }
      ],
      questions: [
        {
          prompt: "What happened to the Endurance in 1915?",
          options: ["It was crushed by ice and sank", "It reached the South Pole", "It was sold to another country", "It caught fire in port"],
          answer: 0,
          skill: "detail",
          explain: "第一段說船被冰壓碎船身後被棄置，最後沉沒。"
        },
        {
          prompt: "Why was the wreck difficult to find?",
          options: ["No one remembered the ship", "Thick ice and cold, deep water made searching hard", "The ship had been moved", "The team had no equipment"],
          answer: 1,
          skill: "detail",
          explain: "第二段提到厚冰、低溫與深水，團隊花數年調整計畫與測試聲納。"
        },
        {
          prompt: "What surprised the researchers about the wreck?",
          options: ["It was still moving", "It had been preserved remarkably well", "It was much larger than expected", "It contained living animals"],
          answer: 1,
          skill: "detail",
          explain: "船尾名字仍可見、艙窗完好，保存程度令研究者驚訝。"
        },
        {
          prompt: "What does the last paragraph suggest about exploration?",
          options: ["It is mainly about fame", "It depends on luck more than planning", "It involves adapting to difficult conditions", "It should stop when a ship is lost"],
          answer: 2,
          skill: "inference",
          explain: "最後一段強調探索不只是抵達某地，而是學會與困難條件合作。"
        }
      ],
      log: "閱讀提示：事實型文章常用「問題 → 原因 → 發現」的結構。先抓出每一段在回答哪個問題。"
    },
    {
      id: "L5-castle-stairs",
      level: 5,
      title: "Why Castles Wound Their Stairs",
      titleZh: "城堡為什麼把樓梯繞成螺旋？",
      minutes: 4,
      text: [
        "Climb a narrow staircase in a medieval castle, and you may notice that it curls upward like a shell. Many of these stairs turn clockwise as you ascend. A popular explanation is that this gave right-handed defenders an advantage: standing above, they had room to swing a sword, while attackers below had their weapon arm pressed against the central column. Some architects still repeat the story, and it is apt to sound convincing.",
        "Yet historians who have measured hundreds of castle stairs acknowledge that the evidence is not abundant. Many stairs turn counterclockwise, and the direction varies from region to region. A staircase was also a place for servants, supplies and daily traffic, not only for battle. Builders did not alter every detail for defense; narrow, uneven steps slowed everyone, including the people who lived there.",
        "What remains certain is that spiral stairs save space. There is ample room in a tower for a turning stair, but very little for a long straight one. That practical advantage explains why they still appear in libraries, towers and modern offices. The military story is appealing, but convenience may be the more honest explanation."
      ],
      glossary: [
        { en: "apt", zh: "很可能；易於" },
        { en: "acknowledge", zh: "承認" },
        { en: "abundant", zh: "充足的" },
        { en: "alter", zh: "改變" },
        { en: "ample", zh: "充足的；寬裕的" },
        { en: "architect", zh: "建築師" }
      ],
      questions: [
        {
          prompt: "What is the passage mainly about?",
          options: ["How to defend a medieval castle", "Why spiral stairs exist and whether the military story is reliable", "The training of medieval architects", "How castles were built in different regions"],
          answer: 1,
          skill: "main",
          explain: "文章先介紹順時針優勢的說法，再提出證據不足，最後回到節省空間的實際理由。"
        },
        {
          prompt: "What is the popular explanation for clockwise stairs?",
          options: ["They were cheaper to build", "They helped right-handed defenders", "They were easier for servants to climb", "They made towers look taller"],
          answer: 1,
          skill: "detail",
          explain: "第一段說這個說法認為守方在上方有揮劍空間，攻方右手則被中央柱擋住。"
        },
        {
          prompt: "What do historians who measured castle stairs say?",
          options: ["Every staircase turns clockwise", "The direction is the same everywhere", "Many turn counterclockwise and direction varies", "The stairs were not used in daily life"],
          answer: 2,
          skill: "detail",
          explain: "第二段指出許多樓梯是逆時針，且各地方向不同，證據並不充足。"
        },
        {
          prompt: "In the first paragraph, “apt” is closest in meaning to…",
          options: ["likely", "unable", "unwilling", "careless"],
          answer: 0,
          skill: "vocab",
          explain: "apt to sound convincing 指「聽起來很可能有說服力」。"
        }
      ],
      log: "閱讀提示：看到「A popular explanation is…」時，先別急著相信；下一段的 Yet 往往會告訴你證據是否支持。"
    },
    {
      id: "L6-map-in-pocket",
      level: 6,
      title: "The Map in Your Pocket",
      titleZh: "口袋裡的地圖",
      minutes: 5,
      text: [
        "For centuries, a printed map placed north at the top almost by default. Yet this choice is a convention, not a law of nature. Medieval European maps often put east at the top, and some Islamic maps placed south there. The north-up habit became dominant as European sailors relied on the North Star and as mapmaking became a commercial and imperial enterprise.",
        "Today, the map in your pocket behaves differently. A phone screen usually rotates so that your direction of travel points up. The representation is dynamic: it accommodates your movement and recalculates continuously. This is convenient, but it may also have a cost. Researchers who study navigation have found that people who follow turn-by-turn directions tend to remember less about a route than people who study a map. When we outsource orientation to a device, we accumulate fewer spatial memories.",
        "None of this argues that we should abandon GPS. An alternative is to glance at the route before we move, alternate between device and map, and occasionally ask ourselves where we are. Technology can accommodate our habits, but it cannot do our thinking for us."
      ],
      glossary: [
        { en: "convention", zh: "慣例；約定俗成" },
        { en: "accommodate", zh: "配合；容納" },
        { en: "accumulate", zh: "累積" },
        { en: "alternative", zh: "替代方案" },
        { en: "abandon", zh: "放棄" },
        { en: "dynamic", zh: "動態的" }
      ],
      questions: [
        {
          prompt: "What is the passage mainly about?",
          options: ["The history of paper maps", "How GPS changes the way we navigate and remember places", "Why the North Star is important", "How to draw a map accurately"],
          answer: 1,
          skill: "main",
          explain: "文章從地圖方位的慣例談到 GPS 的便利與可能代價，最後提出使用建議。"
        },
        {
          prompt: "What does the author say about north-up maps?",
          options: ["They are a natural law", "They are a convention that became dominant", "They were used only by sailors", "They are no longer used today"],
          answer: 1,
          skill: "detail",
          explain: "第二句明確說 north-up 是 convention，不是 natural law，歷史上有東、南為上的地圖。"
        },
        {
          prompt: "Why might turn-by-turn GPS reduce spatial memory?",
          options: ["It shows too many street names", "It gives less opportunity to build a mental map", "It makes people walk faster", "It uses too much battery"],
          answer: 1,
          skill: "inference",
          explain: "研究者發現跟著指示走的人對路線記得較少，因為方位感被外包給裝置。"
        },
        {
          prompt: "In the second paragraph, “accumulate” is closest in meaning to…",
          options: ["build up over time", "lose completely", "divide equally", "forget immediately"],
          answer: 0,
          skill: "vocab",
          explain: "accumulate fewer spatial memories 指「累積較少的空間記憶」。"
        }
      ],
      log: "閱讀提示：作者常用「This is convenient, but…」轉向真正的重點。抓住 but 後面的句子，主旨就出來了。"
    },
    {
      id: "L4-marie-curie",
      level: 4,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Marie Curie",
      titleZh: "瑪麗・居禮",
      minutes: 4,
      text: [
        "Marie Curie was born in Warsaw in 1867. At a time when women in Poland were not allowed to attend university, she saved money and traveled to Paris to study science. There she met Pierre Curie, a physicist who shared her curiosity about invisible forces.",
        "Working with radioactive minerals, the Curies discovered two new elements, polonium and radium. Their work was exhausting and often dangerous. They handled materials without the protection that modern laboratories use, because the risks were not yet understood.",
        "Marie received the Nobel Prize in Physics in 1903 and another in Chemistry in 1911. She was the first woman to become a professor at the Sorbonne. During World War I, she helped equip mobile X-ray units to assist wounded soldiers. She died in 1934 from a blood disease linked to years of radiation exposure.",
        "Her notebooks are still too radioactive to handle safely. Her determination opened a door that many women have walked through since."
      ],
      glossary: [
        { en: "curiosity", zh: "好奇心" },
        { en: "radioactive", zh: "放射性的" },
        { en: "element", zh: "元素" },
        { en: "protection", zh: "保護" },
        { en: "wounded", zh: "受傷的" },
        { en: "exposure", zh: "暴露；接觸" }
      ],
      questions: [
        {
          prompt: "Why did Marie Curie go to Paris?",
          options: ["To teach Polish", "To study science", "To work in a hospital", "To meet Pierre's family"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她存錢前往巴黎讀科學，因為當時波蘭的女性不能上大學。"
        },
        {
          prompt: "What did the Curies discover?",
          options: ["Two new elements", "A new planet", "A vaccine for cancer", "A safer X-ray machine"],
          answer: 0,
          skill: "detail",
          explain: "他們在研究放射性礦物時發現了 polonium 與 radium 兩種新元素。"
        },
        {
          prompt: "What did Marie do during World War I?",
          options: ["She stopped all research", "She moved to Poland", "She helped equip mobile X-ray units", "She wrote a novel"],
          answer: 2,
          skill: "detail",
          explain: "第三段提到她協助裝備機動 X 光車，幫助受傷的士兵。"
        },
        {
          prompt: "What can be inferred from the fact that her notebooks are still radioactive?",
          options: ["She wrote them with unusual ink", "Her work involved dangerous materials", "The notebooks were recently found", "She studied chemistry only"],
          answer: 1,
          skill: "inference",
          explain: "筆記至今仍有放射性，表示她長年接觸了危險的輻射物質；這也是她死於相關疾病的原因。"
        }
      ],
      log: "閱讀提示：人物誌常按時間順序排列。邊讀邊把「童年 → 成就 → 晚年／影響」分段，細節就不會亂。"
    },
    {
      id: "L5-amelia-earhart",
      level: 5,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Amelia Earhart",
      titleZh: "愛蜜莉亞・艾爾哈特",
      minutes: 4,
      text: [
        "Amelia Earhart was born in Kansas in 1897 and took her first airplane ride at the age of ten. It was not love at first sight; she later said the plane was a mess of rusty wire and wood. Her interest grew after she worked as a nurse's aide during World War I and watched pilots train in Canada.",
        "In 1928, Earhart became the first woman to cross the Atlantic by air as a passenger. Four years later, she flew solo across the Atlantic, becoming the first woman to do so. She also set speed and distance records and wrote magazine articles encouraging women to take risks.",
        "In 1937, she attempted to fly around the world. Her plane disappeared over the Pacific with her navigator, Fred Noonan. Despite an extensive search, no trace was found. Her fate remains uncertain.",
        "Earhart's legacy is not only about flying. She challenged the assumption that adventure belonged to men, and she did it with courage and a sense of humor."
      ],
      glossary: [
        { en: "solo", zh: "獨自地" },
        { en: "navigator", zh: "領航員" },
        { en: "extensive", zh: "大規模的；廣泛的" },
        { en: "trace", zh: "蹤跡" },
        { en: "assumption", zh: "假設；成見" },
        { en: "legacy", zh: "留下的影響；遺志" }
      ],
      questions: [
        {
          prompt: "What did Earhart think of her first airplane ride?",
          options: ["It was love at first sight", "The plane looked like a mess of wire and wood", "It was too dangerous to enjoy", "She decided to become a pilot immediately"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她並不是一見鍾情，還形容那架飛機是生鏽的鐵絲和木頭。"
        },
        {
          prompt: "What did she accomplish in 1932?",
          options: ["She crossed the Atlantic as a passenger", "She became the first woman to fly solo across the Atlantic", "She flew around the world", "She opened a flight school"],
          answer: 1,
          skill: "detail",
          explain: "1928 年是擔任乘客橫越大西洋；1932 年則是獨自飛越大西洋。"
        },
        {
          prompt: "What happened during her 1937 attempt?",
          options: ["She landed safely in California", "Her plane disappeared over the Pacific", "She broke a speed record", "She returned to Kansas"],
          answer: 1,
          skill: "detail",
          explain: "第三段說她嘗試環遊世界，飛機在太平洋上空失蹤，至今下落不明。"
        },
        {
          prompt: "What does the last paragraph suggest about Earhart's legacy?",
          options: ["She is remembered only for her records", "She encouraged people to see adventure as open to everyone", "She avoided public attention", "She gave up flying after 1932"],
          answer: 1,
          skill: "inference",
          explain: "最後一段強調她挑戰「冒險屬於男性」的成見，影響力不只是飛行紀錄。"
        }
      ],
      log: "閱讀提示：看到年份時，先標記「那年發生什麼」。人物誌的題目常考事件先後順序。"
    },
    {
      id: "L6-ada-lovelace",
      level: 6,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Ada Lovelace",
      titleZh: "愛達・勒夫雷絲",
      minutes: 5,
      text: [
        "Ada Lovelace was born in 1815, the daughter of the poet Lord Byron and the mathematician Anne Isabella Milbanke. Her mother encouraged mathematics, partly to keep her away from her father's imaginative temperament. Ada studied geometry and algebra with private tutors and later corresponded with the inventor Charles Babbage.",
        "Babbage designed an ambitious machine called the Analytical Engine. It was never completed, but his plans described a device that could perform calculations using instructions. Ada translated an article about it from French, then added notes that were far longer than the original. In those notes, she explained how the engine could manipulate symbols, not just numbers. She also wrote what is often considered the first algorithm: a method for computing a sequence of numbers.",
        "Ada died at 36, before the machine was built. Her work was largely forgotten until the twentieth century. Today, she is remembered as an early advocate of computational thinking, and a programming language is named after her."
      ],
      glossary: [
        { en: "temperament", zh: "性情；氣質" },
        { en: "tutor", zh: "家庭教師" },
        { en: "correspond", zh: "通信；往來" },
        { en: "ambitious", zh: "有企圖心的；宏大的" },
        { en: "manipulate", zh: "處理；操作" },
        { en: "advocate", zh: "提倡者；支持者" }
      ],
      questions: [
        {
          prompt: "What did Ada's mother encourage?",
          options: ["Poetry", "Mathematics", "Music", "Travel"],
          answer: 1,
          skill: "detail",
          explain: "第一段說母親鼓勵她學數學，部分原因是希望她遠離父親富想像力的性情。"
        },
        {
          prompt: "What was the Analytical Engine?",
          options: ["A machine designed by Charles Babbage", "A book about mathematics", "A musical instrument", "A type of telescope"],
          answer: 0,
          skill: "detail",
          explain: "第二段說明 Babbage 設計了 Analytical Engine，雖然最後沒有完成。"
        },
        {
          prompt: "What is often credited as Ada's major contribution?",
          options: ["Building the engine", "Translating a poem", "Writing the first algorithm", "Inventing the internet"],
          answer: 2,
          skill: "detail",
          explain: "她在譯文的註解中寫下被視為第一個演算法的計算方法，並說明機器能處理符號。"
        },
        {
          prompt: "Why is a programming language named after her?",
          options: ["She paid for its development", "She is remembered as an early advocate of computational thinking", "She was the first professional programmer", "She invented the Analytical Engine"],
          answer: 1,
          skill: "inference",
          explain: "最後一段說她被視為運算思維的早期倡導者，因此程式語言以她命名。"
        }
      ],
      log: "閱讀提示：人物誌常提到「當時的限制」與「後來的影響」。把這兩者對照，就能看出這個人真正重要的地方。"
    },
    {
      id: "L1-helen-keller",
      level: 1,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Helen Keller",
      titleZh: "海倫・凱勒",
      minutes: 3,
      text: [
        "Helen Keller was born in Alabama in 1880. When she was a baby, an illness took away her sight and her hearing. For several years, she could not speak, and her family did not know how to help her.",
        "When Helen was six, a teacher named Anne Sullivan came to live with the family. Anne spelled words into Helen's hand. One day, at a water pump, Helen felt water on her hand while Anne spelled W-A-T-E-R. Suddenly, Helen understood that the letters had meaning. She learned many words after that.",
        "Helen later went to college and wrote books. She traveled around the world and spoke up for people with disabilities. Her story shows how patience and a good teacher can open a new world."
      ],
      glossary: [
        { en: "illness", zh: "疾病" },
        { en: "sight", zh: "視力" },
        { en: "hearing", zh: "聽力" },
        { en: "spell", zh: "拼寫" },
        { en: "meaning", zh: "意義" },
        { en: "disability", zh: "身心障礙" },
        { en: "patience", zh: "耐心" }
      ],
      questions: [
        {
          prompt: "What happened to Helen Keller as a baby?",
          options: ["She moved to another country", "An illness took away her sight and hearing", "She was born unable to walk", "She lost her family"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她小時候生病，失去了視力與聽力。"
        },
        {
          prompt: "Who was Anne Sullivan?",
          options: ["Helen's sister", "A doctor", "A teacher who lived with the family", "A writer from Alabama"],
          answer: 2,
          skill: "detail",
          explain: "第二段說 Anne Sullivan 是來家裡住的老師，把單字拼在海倫手上。"
        },
        {
          prompt: "What happened at the water pump?",
          options: ["Helen learned to swim", "Helen understood that letters had meaning", "Anne Sullivan got sick", "Helen spoke for the first time"],
          answer: 1,
          skill: "detail",
          explain: "水沖在手上、Anne 拼出 W-A-T-E-R 時，海倫突然了解字母是有意義的。"
        },
        {
          prompt: "What does the last sentence suggest?",
          options: ["Only doctors can help children", "A patient teacher can help someone learn", "Books are more useful than teachers", "Helen stopped learning as an adult"],
          answer: 1,
          skill: "inference",
          explain: "最後一句強調「耐心」與「好老師」能打開一個新世界。"
        }
      ],
      log: "閱讀提示：傳記常從「小時候的困難」寫到「後來的成就」。先把時間順序排好，再回答細節題。"
    },
    {
      id: "L2-wangari-maathai",
      level: 2,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Wangari Maathai",
      titleZh: "旺加里・馬塔伊",
      minutes: 3,
      text: [
        "Wangari Maathai was born in Kenya in 1940. She studied science in the United States and became the first woman in eastern Africa to earn a doctorate. When she returned home, she noticed that many forests had disappeared. Rivers were drying up, and women had to walk farther for firewood.",
        "In 1977, she started the Green Belt Movement. Women were paid a small amount to plant trees. The trees provided wood, fruit and shade, and they helped hold the soil in place. Thousands of women joined, and millions of trees were planted.",
        "The government did not always welcome her work. She was arrested several times for speaking out. Yet she continued, and in 2004 she became the first African woman to win the Nobel Peace Prize. Her message was simple: caring for the environment is also caring for people."
      ],
      glossary: [
        { en: "doctorate", zh: "博士學位" },
        { en: "forest", zh: "森林" },
        { en: "firewood", zh: "柴火" },
        { en: "soil", zh: "土壤" },
        { en: "arrest", zh: "逮捕" },
        { en: "environment", zh: "環境" }
      ],
      questions: [
        {
          prompt: "What problem did Maathai notice when she returned home?",
          options: ["Too many trees", "Forests had disappeared and rivers were drying up", "Women had too much firewood", "The government had banned science"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她注意到森林消失、河流乾涸，婦女必須走更遠才能撿柴。"
        },
        {
          prompt: "What did the Green Belt Movement do?",
          options: ["Paid women to plant trees", "Built new rivers", "Sold firewood to the government", "Moved people to the United States"],
          answer: 0,
          skill: "detail",
          explain: "第二段說婦女獲得少許報酬來種樹，樹木提供木材、果實與遮蔭。"
        },
        {
          prompt: "Why was Maathai arrested?",
          options: ["She stole money", "She spoke out against the government's actions", "She refused to plant trees", "She left the country without permission"],
          answer: 1,
          skill: "detail",
          explain: "第三段說因為她公開批評、發聲而被逮捕數次。"
        },
        {
          prompt: "What does her message in the last sentence mean?",
          options: ["Nature is more important than people", "Protecting nature also helps people's lives", "Nobel Prizes solve environmental problems", "Only women should plant trees"],
          answer: 1,
          skill: "inference",
          explain: "「照顧環境就是照顧人」表示環境與人的生活是同一件事，不是二選一。"
        }
      ],
      log: "閱讀提示：人物誌裡常出現數字與年份。先圈起來，回答「原因」或「順序」題時會很好用。"
    },
    {
      id: "L3-roberto-clemente",
      level: 3,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Roberto Clemente",
      titleZh: "羅伯托・克萊門特",
      minutes: 4,
      text: [
        "Roberto Clemente was born in Puerto Rico in 1934. He grew up playing baseball with a broomstick and a ball made from string. In 1955, he joined the Pittsburgh Pirates and became one of the best outfielders in the game. He won twelve Gold Glove awards and four batting titles, and in 1971 he led his team to a World Series victory.",
        "Clemente was also known for his kindness. He visited hospitals and gave baseball equipment to young players in Latin America. On December 31, 1972, a terrible earthquake struck Nicaragua. He sent aid, and then decided to deliver more himself. His plane crashed shortly after takeoff, and he died at 38.",
        "He had planned to build a baseball academy in Puerto Rico. It opened after his death. Today, the award given to players for their character and community work carries his name."
      ],
      glossary: [
        { en: "broomstick", zh: "掃帚柄" },
        { en: "string", zh: "繩子" },
        { en: "outfielder", zh: "外野手" },
        { en: "batting title", zh: "打擊獎項" },
        { en: "earthquake", zh: "地震" },
        { en: "aid", zh: "救援物資" },
        { en: "academy", zh: "學院" }
      ],
      questions: [
        {
          prompt: "What did Clemente achieve in 1971?",
          options: ["He joined the Pirates", "He won a World Series with his team", "He retired from baseball", "He moved to Nicaragua"],
          answer: 1,
          skill: "detail",
          explain: "第一段說 1971 年他帶領球隊拿下世界大賽冠軍。"
        },
        {
          prompt: "What did Clemente do besides playing baseball?",
          options: ["He taught at a university", "He helped others through hospital visits, equipment and aid", "He wrote novels", "He worked for the Nicaraguan government"],
          answer: 1,
          skill: "detail",
          explain: "第二段提到他探訪醫院、送球具給拉丁美洲的年輕球員，也運送救災物資。"
        },
        {
          prompt: "Why was he on the plane in 1972?",
          options: ["To play in a foreign league", "To deliver aid to earthquake victims", "To visit his family", "To buy baseball equipment"],
          answer: 1,
          skill: "detail",
          explain: "尼加拉瓜地震後，他先送出物資，後來決定親自送更多過去。"
        },
        {
          prompt: "What does the last paragraph suggest about his legacy?",
          options: ["Only his batting titles are remembered", "His character and community work continue to be honored", "His academy was never built", "He is remembered mostly as a coach"],
          answer: 1,
          skill: "inference",
          explain: "學院在他死後成立，而表揚品格與社區貢獻的獎項以他命名，說明他的影響力延續至今。"
        }
      ],
      log: "閱讀提示：注意文章如何從「球場上的成就」轉到「球場外的人格」。通常轉折處就是作者最想強調的地方。"
    },
    {
      id: "L4-secret-language-of-scent",
      level: 4,
      title: "The Secret Language of Scent",
      titleZh: "氣味的祕密語言",
      minutes: 4,
      text: [
        "Animals rarely need words to share information. A dog sniffing a lamppost, an ant following a trail, or a flower attracting a bee is using chemistry. Scent can carry news about food, danger, identity and even health. Compared with sound, it travels slowly, but it can linger for hours and pass around corners.",
        "Scientists who study animal behavior often use scent as a clue. They may collect samples and analyze the chemicals inside, then test how other animals respond. Some insects leave different signals for different threats, and some mammals can tell a familiar individual from a stranger by smell alone.",
        "Humans use scent too, though we notice it less. Fresh bread can draw us into a shop, and the smell of rain can bring back a memory. Language may be our most famous tool for communication, but scent is one of the oldest."
      ],
      glossary: [
        { en: "linger", zh: "停留；久久不散" },
        { en: "mammal", zh: "哺乳動物" },
        { en: "analyze", zh: "分析" },
        { en: "individual", zh: "個體" },
        { en: "chemistry", zh: "化學作用" }
      ],
      questions: [
        {
          prompt: "What kinds of information can scent carry?",
          options: ["Only the location of food", "Food, danger, identity and health", "Only the age of an animal", "Weather forecasts"],
          answer: 1,
          skill: "detail",
          explain: "第一段直接列出食物、危險、身分，甚至健康。"
        },
        {
          prompt: "How do scientists study scent communication?",
          options: ["By training animals to speak", "By collecting samples, analyzing chemicals and testing responses", "By counting animal footprints", "By watching only humans"],
          answer: 1,
          skill: "detail",
          explain: "第二段說研究者會採樣、分析化學成分，再測試其他動物的反應。"
        },
        {
          prompt: "What is one advantage of scent over sound?",
          options: ["It is always louder", "It can linger and pass around corners", "It is easier to remember", "It travels faster"],
          answer: 1,
          skill: "detail",
          explain: "第一段說氣味雖然傳得慢，但能停留數小時、繞過轉角。"
        },
        {
          prompt: "What does the last paragraph suggest?",
          options: ["Humans no longer use scent", "Scent is an old form of communication that still affects us", "Language is useless", "Only animals can remember smells"],
          answer: 1,
          skill: "inference",
          explain: "麵包香、雨的味道都能影響人類，說明氣味仍是最古老的溝通方式之一。"
        }
      ],
      log: "閱讀提示：科普文章常用「例子 → 研究 → 人類」的順序。先把每段的角色標出來，主旨就會很清楚。"
    },
    {
      id: "L5-many-reasons-we-smile",
      level: 5,
      title: "The Many Reasons We Smile",
      titleZh: "我們微笑的各種理由",
      minutes: 4,
      text: [
        "A smile can mean many things. We smile when we are happy, but also when we are nervous, polite, or trying to hide a mistake. Researchers have distinguished between genuine smiles, which involve the muscles around the eyes, and social smiles, which are more controlled.",
        "Culture shapes when and how we smile. In some societies, a smile is expected in almost every social exchange; in others, too much smiling may be seen as unserious. Photographs from the past also show how fashion changes: before the 20th century, portraits often featured serious expressions, partly because sitting still for a long exposure was difficult and partly because dignity was thought to require a composed face.",
        "Smiling is not simply a signal of happiness. It is a social tool that can invite trust, smooth a conflict, or mask uncertainty."
      ],
      glossary: [
        { en: "genuine", zh: "真誠的" },
        { en: "distinguish", zh: "區分" },
        { en: "exposure", zh: "曝光" },
        { en: "composed", zh: "沉著的；端莊的" },
        { en: "uncertainty", zh: "不確定" }
      ],
      questions: [
        {
          prompt: "What is the difference between a genuine smile and a social smile?",
          options: ["A genuine smile is louder", "A genuine smile involves the eye muscles, while a social smile is controlled", "A social smile lasts longer", "There is no difference"],
          answer: 1,
          skill: "detail",
          explain: "第一段說真誠的微笑會牽動眼睛周圍的肌肉，社交微笑則較受控制。"
        },
        {
          prompt: "Why did old portraits often show serious faces?",
          options: ["People were always unhappy", "Long exposures were hard to sit through, and dignity was thought to require a composed face", "Cameras could not capture smiles", "Smiling was illegal"],
          answer: 1,
          skill: "detail",
          explain: "第二段提出兩個原因：長時間曝光難以保持不動，以及當時認為端莊嚴肅才是體面。"
        },
        {
          prompt: "What is the passage mainly about?",
          options: ["How to take better photographs", "Why smiling has many social meanings beyond happiness", "The muscles of the human face", "How culture disappeared over time"],
          answer: 1,
          skill: "main",
          explain: "文章從真假微笑、文化差異、老照片談到社交功能，主旨是微笑不只代表快樂。"
        },
        {
          prompt: "In the last sentence, “mask uncertainty” is closest in meaning to…",
          options: ["hide doubt", "wear a mask", "express anger", "increase confusion"],
          answer: 0,
          skill: "vocab",
          explain: "mask 在此是動詞「掩飾」，uncertainty 是「不確定」，合起來就是隱藏內心的疑慮。"
        }
      ],
      log: "閱讀提示：遇到 quoted phrase 或慣用語，先找前後文。它常不是字面意思，而是作者用來概括一整段的概念。"
    },
    {
      id: "L6-long-journey-of-tea",
      level: 6,
      title: "The Long Journey of Tea",
      titleZh: "茶的漫長旅程",
      minutes: 5,
      text: [
        "Tea began as a leaf in southern China and became one of the most traded drinks in the world. Legend says an emperor discovered it when leaves blew into his boiling water, but the historical record is less romantic: tea was cultivated and consumed for centuries before it traveled far.",
        "Tea reached Japan through Buddhist monks, who valued it for staying awake during meditation. Later, European traders brought it home by sea. In Britain, tea became a national habit, and the demand for it helped shape trade with Asia. The tea house also became a social institution where news, gossip and business circulated.",
        "What we call “tea culture” is not a single tradition. In China and Japan, careful preparation may be part of the experience. In Thailand, tea can be sweet and iced; in India, spices and milk are common; in Britain, a strong cup with milk is familiar. The same leaf adapts to different climates, economies and tastes."
      ],
      glossary: [
        { en: "cultivate", zh: "栽培" },
        { en: "meditation", zh: "冥想" },
        { en: "institution", zh: "制度；社會場所" },
        { en: "circulate", zh: "流傳；流通" },
        { en: "adapt", zh: "適應；調整" }
      ],
      questions: [
        {
          prompt: "What did Buddhist monks value about tea?",
          options: ["Its color", "It helped them stay awake during meditation", "It was cheap", "It could be eaten"],
          answer: 1,
          skill: "detail",
          explain: "第二段說僧人看重茶能讓他們在冥想時保持清醒。"
        },
        {
          prompt: "What role did tea houses play in Britain?",
          options: ["They were only for farmers", "They became social places for news, gossip and business", "They banned tea", "They made tea illegal"],
          answer: 1,
          skill: "detail",
          explain: "第二段說茶館成為社會場所，新聞、閒談與商業都在那裡流動。"
        },
        {
          prompt: "What does the passage say about tea culture?",
          options: ["It is the same everywhere", "It is not a single tradition and varies by place", "It disappeared in Asia", "It is only about expensive tea"],
          answer: 1,
          skill: "main",
          explain: "第三段明確說 tea culture 不是單一傳統，各地喝法不同。"
        },
        {
          prompt: "In the last sentence, “adapts” is closest in meaning to…",
          options: ["changes to fit", "disappears", "stays exactly the same", "becomes expensive"],
          answer: 0,
          skill: "vocab",
          explain: "同一片茶葉會依氣候、經濟與口味「調整、適應」成不同樣貌。"
        }
      ],
      log: "閱讀提示：文化類文章常用「不是單一，而是多樣」的寫法。看到 not a single tradition 時，後面通常是重點。"
    },
    {
      id: "L1-louis-braille",
      level: 1,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Louis Braille",
      titleZh: "路易・布萊葉",
      minutes: 3,
      text: [
        "Louis Braille was born in France in 1809. As a young boy, he had an accident in his father's workshop and lost his sight. At a school for blind children, he learned to read by feeling large raised letters, but the books were heavy and slow.",
        "Louis wanted a faster way. When he was a teenager, he developed a system of raised dots arranged in small patterns. Each pattern stood for a letter. People who were blind could read and write with their fingers.",
        "The braille system spread around the world. Today, it is still used in books, signs and computer displays. Louis Braille was only 43 when he died, but his invention gave millions of people a key to reading."
      ],
      glossary: [
        { en: "sight", zh: "視力" },
        { en: "raised", zh: "凸起的" },
        { en: "pattern", zh: "圖形；組合" },
        { en: "spread", zh: "傳播" },
        { en: "invention", zh: "發明" }
      ],
      questions: [
        {
          prompt: "How did Louis lose his sight?",
          options: ["He was born blind", "He had an accident in his father's workshop", "He became sick at school", "He fell from a horse"],
          answer: 1,
          skill: "detail",
          explain: "第一段說他小時候在父親的工作坊發生意外，因而失明。"
        },
        {
          prompt: "What was the problem with the raised-letter books?",
          options: ["They were too cheap", "They were heavy and slow to read", "They had no letters", "They were written in English only"],
          answer: 1,
          skill: "detail",
          explain: "第一段說那種書又重又慢，閱讀效率很低。"
        },
        {
          prompt: "What did Louis's system use?",
          options: ["Large wooden blocks", "Raised dots in patterns for letters", "Pictures of words", "Invisible ink"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他用凸起的小點排成不同組合，每個組合代表一個字母。"
        },
        {
          prompt: "Why is braille still important today?",
          options: ["It is a popular art form", "It gives blind people a way to read and write", "It is used only in France", "It helps people learn to swim"],
          answer: 1,
          skill: "inference",
          explain: "文章說點字用於書本、標誌與電腦顯示器，讓視障者能用手指閱讀書寫。"
        }
      ],
      log: "閱讀提示：人物傳記常從「問題」寫到「解決方法」。把這兩段抓出來，就很容易回答主旨與推論題。"
    },
    {
      id: "L2-duke-kahanamoku",
      level: 2,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Duke Kahanamoku",
      titleZh: "杜克・卡哈納莫庫",
      minutes: 3,
      text: [
        "Duke Kahanamoku was born in Hawaii in 1890. He grew up swimming in the ocean and became an Olympic champion. In the 1912 Games, he won a gold medal in the 100-meter freestyle. He also won medals in later Olympics.",
        "Duke is often called the father of modern surfing. He traveled to California and Australia and showed people how to ride waves on a wooden board. Surfing became popular in many places because of him.",
        "He was also a sheriff in Hawaii and an actor in movies. People loved his friendly style. Today, statues and schools in Hawaii remember his name."
      ],
      glossary: [
        { en: "freestyle", zh: "自由式" },
        { en: "surf", zh: "衝浪" },
        { en: "sheriff", zh: "治安官" },
        { en: "statue", zh: "雕像" }
      ],
      questions: [
        {
          prompt: "What sport did Duke win Olympic medals in?",
          options: ["Surfing", "Swimming", "Running", "Boxing"],
          answer: 1,
          skill: "detail",
          explain: "第一段說他在 1912 年奧運 100 公尺自由式奪金，之後也持續獲獎。"
        },
        {
          prompt: "Why is he called the father of modern surfing?",
          options: ["He invented the first surfboard", "He showed people in many places how to ride waves", "He banned surfing", "He wrote books about the ocean"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他到加州與澳洲示範衝浪，讓衝浪在許多地方流行起來。"
        },
        {
          prompt: "Where was Duke born?",
          options: ["California", "Australia", "Hawaii", "Japan"],
          answer: 2,
          skill: "detail",
          explain: "第一句直接說明他出生於夏威夷。"
        },
        {
          prompt: "What does the passage suggest about his personality?",
          options: ["He was unfriendly", "People liked his friendly style", "He avoided the public", "He only cared about medals"],
          answer: 1,
          skill: "inference",
          explain: "文章說人們喜愛他親切的風格，雕像與學校也以他為念。"
        }
      ],
      log: "閱讀提示：年份和地名是人物题的關鍵字。先圈起來，再讀後面的成就，順序題就不會錯。"
    },
    {
      id: "L3-mary-anning",
      level: 3,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Mary Anning",
      titleZh: "瑪麗・安寧",
      minutes: 4,
      text: [
        "Mary Anning was born in England in 1799. Her family lived near the sea and sold fossils to visitors. One day, young Mary found a strange skeleton in the cliffs. It turned out to be an ancient sea creature, later called an ichthyosaur.",
        "She kept searching and found more fossils, including a plesiosaur and a pterosaur. Scientists came to buy them, but Mary received little credit. As a woman without money or a formal education, she was often left out of the scientific discussions.",
        "Today, her work is recognized as an important part of the early study of prehistoric life. Her story reminds us that discovery can come from curiosity and patience, not only from university degrees."
      ],
      glossary: [
        { en: "fossil", zh: "化石" },
        { en: "cliff", zh: "懸崖" },
        { en: "skeleton", zh: "骨架" },
        { en: "prehistoric", zh: "史前的" },
        { en: "credit", zh: "功勞；肯定" }
      ],
      questions: [
        {
          prompt: "What did Mary find when she was young?",
          options: ["A treasure chest", "An ancient sea creature skeleton", "A Roman coin", "A living dinosaur"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她在懸崖發現奇怪骨架，後來被稱為魚龍（ichthyosaur）。"
        },
        {
          prompt: "Why did Mary receive little credit?",
          options: ["She refused to share her findings", "She was a woman without money or formal education", "Her fossils were fake", "She moved to another country"],
          answer: 1,
          skill: "detail",
          explain: "第二段直接說明她因性別、貧窮與缺乏正式學歷而被排除在科學討論之外。"
        },
        {
          prompt: "What did her family sell?",
          options: ["Fresh fish", "Fossils", "Books", "Ships"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她家住在海邊，靠賣化石給遊客維生。"
        },
        {
          prompt: "What does the last paragraph suggest?",
          options: ["Only universities can produce discoveries", "Curiosity and patience can lead to important discoveries", "Women were never interested in science", "Fossils have no value today"],
          answer: 1,
          skill: "inference",
          explain: "文章最後強調發現可以來自好奇心與耐心，不只是大學學位。"
        }
      ],
      log: "閱讀提示：人物誌裡「她遇到什麼困難」和「她完成了什麼」通常同樣重要。兩者一起看，才能理解她的貢獻。"
    },
    {
      id: "L4-ida-b-wells",
      level: 4,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Ida B. Wells",
      titleZh: "艾達・B・威爾斯",
      minutes: 5,
      text: [
        "Ida B. Wells was born enslaved in Mississippi in 1862, during the Civil War. After the war, she studied at a school for freed people and became a teacher. When she was refused a seat on a train because of her race, she sued the railroad company and won in a local court, though a higher court reversed the decision.",
        "She became a journalist and editor. After three friends were lynched in Memphis, she wrote powerful investigations showing that lynchings were not punishments for crime but tools of racial terror. Her newspaper was destroyed, and she moved north.",
        "Wells helped found the NAACP, campaigned for women's suffrage, and traveled internationally to speak about racial injustice. She kept demanding that facts be faced, even when many people preferred to look away."
      ],
      glossary: [
        { en: "enslaved", zh: "被奴役的" },
        { en: "sue", zh: "控告" },
        { en: "lynch", zh: "私刑處死" },
        { en: "suffrage", zh: "投票權" },
        { en: "injustice", zh: "不公不義" }
      ],
      questions: [
        {
          prompt: "What happened when Wells was refused a train seat?",
          options: ["She gave up immediately", "She sued the railroad and won locally, but a higher court reversed it", "She became a train driver", "She moved to Europe"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她在地方法院勝訴，但上級法院推翻了判決。"
        },
        {
          prompt: "What did her investigations show?",
          options: ["Lynchings were rare accidents", "Lynchings were tools of racial terror, not crime punishments", "Newspapers were always fair", "Memphis had no racial problems"],
          answer: 1,
          skill: "detail",
          explain: "第二段說她以調查指出私刑不是懲罰犯罪，而是種族恐怖的手段。"
        },
        {
          prompt: "Which causes did Wells support?",
          options: ["Only education", "The NAACP, women's suffrage and anti-lynching journalism", "Only business", "Only the railroad company"],
          answer: 1,
          skill: "detail",
          explain: "第三段列出她協助創立 NAACP、爭取婦女投票權、反對種族不公。"
        },
        {
          prompt: "What does the last sentence suggest?",
          options: ["She avoided difficult topics", "She insisted on confronting facts even when others looked away", "She stopped writing later in life", "She only cared about her own career"],
          answer: 1,
          skill: "inference",
          explain: "最後一句強調她持續要求人們正視事實，即使很多人寧願別過頭去。"
        }
      ],
      log: "閱讀提示：看到 but、though 這類轉折詞，先問「本來預期什麼？實際結果是什麼？」人物誌的轉折常是重點。"
    },
    {
      id: "L5-cesar-chavez",
      level: 5,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Cesar Chavez",
      titleZh: "塞薩爾・查維斯",
      minutes: 5,
      text: [
        "Cesar Chavez was born in Arizona in 1927 to a Mexican American farm family. During the Great Depression, his family lost their land and joined the thousands of migrant workers who traveled to harvest crops. He saw how little farm workers were paid and how badly they were treated.",
        "Chavez became a labor organizer. In 1962, he founded the National Farm Workers Association, which later became the United Farm Workers. He believed in nonviolent methods. His marches, fasts and boycotts drew national attention to the workers' cause. In 1970, the Delano grape growers agreed to contracts with the union, bringing better wages and protections.",
        "He did not win every battle. Farm work remains physically hard and often insecure. Yet his movement gave workers a public voice and showed that a small group, organized with patience, can change a powerful industry."
      ],
      glossary: [
        { en: "migrant", zh: "移工的；遷徙的" },
        { en: "union", zh: "工會" },
        { en: "boycott", zh: "抵制" },
        { en: "insecure", zh: "不穩定的；缺乏保障的" },
        { en: "fast", zh: "絕食" }
      ],
      questions: [
        {
          prompt: "Why did Chavez's family become migrant workers?",
          options: ["They wanted to travel", "They lost their land during the Great Depression", "They were sent by the government", "They owned a large factory"],
          answer: 1,
          skill: "detail",
          explain: "第一段說大蕭條時期家裡失去土地，加入遷徙打零工的農工行列。"
        },
        {
          prompt: "What methods did Chavez use?",
          options: ["Violent attacks", "Nonviolent marches, fasts and boycotts", "Only legal letters", "Strikes by factory owners"],
          answer: 1,
          skill: "detail",
          explain: "第二段明列他相信非暴力，運用遊行、絕食與抵制。"
        },
        {
          prompt: "What happened in 1970?",
          options: ["Chavez became president", "Delano grape growers agreed to union contracts", "The union was banned", "Chavez stopped organizing"],
          answer: 1,
          skill: "detail",
          explain: "第二段說 1970 年德拉諾葡萄種植者與工會簽約，薪資與保障有所改善。"
        },
        {
          prompt: "What does the last paragraph suggest?",
          options: ["The movement achieved nothing", "Organized workers can create change even if not every battle is won", "Farm work is easy today", "Only large groups matter"],
          answer: 1,
          skill: "inference",
          explain: "作者承認仍有未竟之處，但也強調小團體只要有組織與耐心，仍能改變強大的產業。"
        }
      ],
      log: "閱讀提示：作者常用「He did not win every battle. Yet…」來平衡評價。Yet 後面通常是作者真正的結論。"
    },
    {
      id: "L6-ramanujan",
      level: 6,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Srinivasa Ramanujan",
      titleZh: "斯里尼瓦薩・拉馬努金",
      minutes: 5,
      text: [
        "Srinivasa Ramanujan was born in India in 1887. He had almost no formal training in advanced mathematics, yet he filled notebooks with astonishing formulas. His obsession with numbers affected his school and health, and he struggled to find work that matched his talent.",
        "In 1913, he wrote to the British mathematician G. H. Hardy at Cambridge, including page after page of results. Hardy recognized something extraordinary, though some claims seemed implausible. He invited Ramanujan to England. There, working together, they produced important papers, and Ramanujan encountered rigorous proof for the first time.",
        "England was physically difficult for him. The climate, food and distance from home affected his health, and he returned to India in 1919. He died at 32. Many of his notebooks remained unexplained for decades. Later mathematicians continue to find value in his work, which now influences fields such as number theory and physics."
      ],
      glossary: [
        { en: "obsession", zh: "著迷；執著" },
        { en: "implausible", zh: "難以置信的" },
        { en: "rigorous", zh: "嚴謹的" },
        { en: "number theory", zh: "數論" },
        { en: "influence", zh: "影響" }
      ],
      questions: [
        {
          prompt: "What did Ramanujan send to Hardy?",
          options: ["A letter asking for money", "Pages of mathematical results", "A novel", "A telescope"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他寄給 Hardy 一頁又一頁的數學結果。"
        },
        {
          prompt: "What did Hardy recognize?",
          options: ["That the results were all wrong", "Something extraordinary, though some claims seemed implausible", "That Ramanujan was a doctor", "That England was not needed"],
          answer: 1,
          skill: "detail",
          explain: "Hardy 看出其中有非凡之處，但也注意到有些主張看起來難以置信。"
        },
        {
          prompt: "Why was England difficult for Ramanujan?",
          options: ["He could not find paper", "The climate, food and distance from home affected his health", "The university banned him", "He did not like mathematics there"],
          answer: 1,
          skill: "detail",
          explain: "第三段直接說明氣候、飲食與離鄉影響了他的健康。"
        },
        {
          prompt: "What does the passage suggest about his notebooks?",
          options: ["They were destroyed", "They contained ideas that are still being studied today", "They were written in English only", "They had no mathematical value"],
          answer: 1,
          skill: "inference",
          explain: "最後說許多筆記多年來仍待解釋，後世數學家持續從中發現價值。"
        }
      ],
      log: "閱讀提示：學術型人物誌常出現「天賦」與「訓練」的對比。注意作者如何用 yet、though 平衡兩者。"
    },
    {
      id: "L1-beatrix-potter",
      level: 1,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Beatrix Potter",
      titleZh: "碧雅翠絲・波特",
      minutes: 3,
      text: [
        "Beatrix Potter was born in London in 1866. She loved animals and often drew her pets. As a young woman, she wrote a story about a naughty rabbit named Peter. The Tale of Peter Rabbit was published in 1902, and it became very popular.",
        "Potter wrote and illustrated many more books. She earned her own money at a time when few women could. Later, she moved to the countryside and bought farms in the Lake District. She wanted to protect the land. When she died in 1943, she left much of it to the National Trust."
      ],
      glossary: [
        { en: "illustrate", zh: "繪製插圖" },
        { en: "publish", zh: "出版" },
        { en: "countryside", zh: "鄉間" },
        { en: "protect", zh: "保護" },
        { en: "trust", zh: "信託" }
      ],
      questions: [
        {
          prompt: "What did Potter love as a child?",
          options: ["Cars and trains", "Animals and drawing", "Cooking and gardening", "Singing and dancing"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她喜愛動物，也常畫她的寵物。"
        },
        {
          prompt: "When was The Tale of Peter Rabbit published?",
          options: ["1866", "1902", "1943", "1955"],
          answer: 1,
          skill: "detail",
          explain: "第一段明確說 1902 年出版，而且非常受歡迎。"
        },
        {
          prompt: "What did Potter do with her farms?",
          options: ["She sold them for profit", "She protected the land and left it to the National Trust", "She turned them into factories", "She gave them to her pets"],
          answer: 1,
          skill: "detail",
          explain: "第二段說她買農場是為了保護土地，死後大部分留給國家信託。"
        },
        {
          prompt: "Why is Potter remembered today?",
          options: ["Only for her money", "For her books and for protecting the countryside", "For teaching at a university", "For building a railway"],
          answer: 1,
          skill: "inference",
          explain: "文章同時強調她的作品與她保護土地的貢獻。"
        }
      ],
      log: "閱讀提示：人物誌常同時寫「事業」與「生活」。兩條線都要記，主旨題才不會只答一半。"
    },
    {
      id: "L1-walt-disney",
      level: 1,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Walt Disney",
      titleZh: "華特・迪士尼",
      minutes: 3,
      text: [
        "Walt Disney was born in Chicago in 1901. He loved drawing and movies. In 1928, he created Mickey Mouse, and the character became famous around the world.",
        "Disney did not work alone. He built a studio with artists and writers. In 1937, they made Snow White and the Seven Dwarfs, the first full-length animated film from the United States. In 1955, he opened Disneyland, a theme park in California.",
        "Disney won many awards. He died in 1966, but his films and parks are still loved by families today."
      ],
      glossary: [
        { en: "animated", zh: "動畫的" },
        { en: "studio", zh: "工作室" },
        { en: "character", zh: "角色" },
        { en: "theme park", zh: "主題樂園" },
        { en: "award", zh: "獎項" }
      ],
      questions: [
        {
          prompt: "Where was Walt Disney born?",
          options: ["Chicago", "California", "New York", "London"],
          answer: 0,
          skill: "detail",
          explain: "第一句說他出生於芝加哥。"
        },
        {
          prompt: "What did he create in 1928?",
          options: ["Snow White", "Mickey Mouse", "Disneyland", "A movie studio"],
          answer: 1,
          skill: "detail",
          explain: "第一段說 1928 年他創造了米老鼠。"
        },
        {
          prompt: "What was special about Snow White?",
          options: ["It was the first full-length animated film in the US", "It was a silent film", "It was made in Europe", "It had no music"],
          answer: 0,
          skill: "detail",
          explain: "第二段說它是美國第一部長篇動畫電影。"
        },
        {
          prompt: "What opened in 1955?",
          options: ["Mickey Mouse", "Disneyland", "Snow White", "A new studio"],
          answer: 1,
          skill: "detail",
          explain: "第二段說 1955 年加州迪士尼樂園開幕。"
        }
      ],
      log: "閱讀提示：注意文章說「他創造」時，也提到團隊。人物成就常常不是一個人完成的。"
    },
    {
      id: "L1-hayao-miyazaki",
      level: 1,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Hayao Miyazaki",
      titleZh: "宮崎駿",
      minutes: 3,
      text: [
        "Hayao Miyazaki was born in Tokyo in 1941. He grew up loving comics and movies. As a young man, he became an animator and drew scenes for many films.",
        "In 1985, he helped start Studio Ghibli. Its films are known for beautiful hand-drawn pictures and quiet, thoughtful moments. My Neighbor Totoro and Spirited Away are two of his most famous works. Spirited Away won an Oscar in 2003.",
        "Miyazaki has announced his retirement more than once, but he has returned to make new films. He is now one of the most respected directors in the world."
      ],
      glossary: [
        { en: "animator", zh: "動畫師" },
        { en: "hand-drawn", zh: "手繪的" },
        { en: "thoughtful", zh: "引人深思的" },
        { en: "retirement", zh: "退休" },
        { en: "respected", zh: "受人尊敬的" }
      ],
      questions: [
        {
          prompt: "What did Miyazaki help start in 1985?",
          options: ["A comic magazine", "Studio Ghibli", "An acting school", "A theme park"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他在 1985 年協助創立吉卜力工作室。"
        },
        {
          prompt: "Which two famous works are mentioned?",
          options: ["Snow White and Totoro", "My Neighbor Totoro and Spirited Away", "Mickey Mouse and Totoro", "Spirited Away and Peter Rabbit"],
          answer: 1,
          skill: "detail",
          explain: "第二段點名《龍貓》與《神隱少女》。"
        },
        {
          prompt: "When did Spirited Away win an Oscar?",
          options: ["1985", "1941", "2003", "2011"],
          answer: 2,
          skill: "detail",
          explain: "第二段說《神隱少女》在 2003 年獲得奧斯卡。"
        },
        {
          prompt: "What can we infer from his returns to filmmaking?",
          options: ["He needs more money", "He still has a strong passion for making films", "He dislikes his earlier work", "He never retired"],
          answer: 1,
          skill: "inference",
          explain: "他多次宣布退休又回來拍片，說明他仍熱愛創作。"
        }
      ],
      log: "閱讀提示：看到「has announced... but has returned」，把前後兩半合起來，才是完整的意思。"
    },
    {
      id: "L2-bruce-lee",
      level: 2,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Bruce Lee",
      titleZh: "李小龍",
      minutes: 3,
      text: [
        "Bruce Lee was born in San Francisco in 1940 but grew up in Hong Kong. As a young man, he studied martial arts and also acted in films. He moved to the United States and later taught martial arts in Seattle and Los Angeles.",
        "Lee wanted to show the world what Chinese martial arts could do. He appeared in The Green Hornet and in popular action movies. He also developed his own style, called Jeet Kune Do, which emphasized flexibility over fixed forms.",
        "Enter the Dragon came out in 1973 and made him an international star. Sadly, he died that same year, at only 32. His speed and charisma continue to inspire athletes and filmmakers."
      ],
      glossary: [
        { en: "martial arts", zh: "武術" },
        { en: "flexibility", zh: "靈活；彈性" },
        { en: "fixed", zh: "固定的" },
        { en: "charisma", zh: "魅力" },
        { en: "inspire", zh: "啟發" }
      ],
      questions: [
        {
          prompt: "Where did Bruce Lee grow up?",
          options: ["Seattle", "Los Angeles", "Hong Kong", "London"],
          answer: 2,
          skill: "detail",
          explain: "第一段說他出生於舊金山，但在香港長大。"
        },
        {
          prompt: "What style did he develop?",
          options: ["Judo", "Jeet Kune Do", "Karate", "Boxing"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他自創 Jeet Kune Do，強調靈活而非固定形式。"
        },
        {
          prompt: "What made him an international star?",
          options: ["The Green Hornet", "Enter the Dragon", "His teaching in Seattle", "A book he wrote"],
          answer: 1,
          skill: "detail",
          explain: "第三段說《龍爭虎鬥》在 1973 年讓他成為國際明星。"
        },
        {
          prompt: "Why does the author mention that he died at 32?",
          options: ["To criticize his movies", "To show his career was short but influential", "To explain his style", "To compare him with his son"],
          answer: 1,
          skill: "inference",
          explain: "作者強調他年紀輕輕就去世，卻留下持續的影響，形成對比。"
        }
      ],
      log: "閱讀提示：人物誌的結尾常把「短暫的一生」與「長遠的影響」放在一起。這種對比常是推論題的重點。"
    },
    {
      id: "L2-temple-grandin",
      level: 2,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Temple Grandin",
      titleZh: "天寶・葛蘭汀",
      minutes: 3,
      text: [
        "Temple Grandin was born in 1947. As a child, she had autism, and doctors did not always understand her. Her mother worked hard to get her education and support.",
        "Grandin discovered that she thinks in pictures. That skill helped her understand animals. She studied animal science and became a professor. She has designed many facilities for cattle and other farm animals, trying to make them calmer and safer.",
        "She also writes and speaks about autism. She says that different minds can solve different problems. Her life shows how a challenge can also bring a special ability."
      ],
      glossary: [
        { en: "autism", zh: "自閉症" },
        { en: "support", zh: "支持" },
        { en: "facility", zh: "設施" },
        { en: "cattle", zh: "牛隻" },
        { en: "challenge", zh: "挑戰" }
      ],
      questions: [
        {
          prompt: "How did Grandin discover she thinks?",
          options: ["In words", "In pictures", "In music", "In numbers"],
          answer: 1,
          skill: "detail",
          explain: "第二段說她發現自己是用圖像思考。"
        },
        {
          prompt: "How did this help her work?",
          options: ["It helped her understand animals", "It made her a doctor", "It helped her write novels", "It made her famous overnight"],
          answer: 0,
          skill: "detail",
          explain: "圖像思考幫助她理解動物，後來設計更平靜安全的畜舍。"
        },
        {
          prompt: "What has she designed?",
          options: ["Schools", "Facilities for farm animals", "Computer games", "Airplanes"],
          answer: 1,
          skill: "detail",
          explain: "第二段說她設計了許多給牛與農場動物使用的設施。"
        },
        {
          prompt: "What is her main message about autism?",
          options: ["Different minds can solve different problems", "Everyone should think the same way", "Animals are more important than people", "Autism should be ignored"],
          answer: 0,
          skill: "main",
          explain: "第三段直接說她主張不同的頭腦能解決不同的問題。"
        }
      ],
      log: "閱讀提示：注意 difficulty 與 ability 不一定互相排斥。作者常用 also、but 來連接兩者。"
    },
    {
      id: "L2-grace-hopper",
      level: 2,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Grace Hopper",
      titleZh: "葛麗絲・霍普",
      minutes: 3,
      text: [
        "Grace Hopper was born in New York in 1906. She studied mathematics and later became a professor. During World War II, she joined the United States Navy and worked with early computers.",
        "In those days, computers were huge machines that needed special instructions. Hopper believed computers could understand human-like commands. She helped create a compiler, a program that translates instructions into a language computers can use. Her work shaped COBOL, a language used in business for decades.",
        "Hopper stayed in the Navy for many years and became a rear admiral. She was famous for explaining computers in plain language. She liked to say, “It is easier to ask forgiveness than permission.”"
      ],
      glossary: [
        { en: "compiler", zh: "編譯器" },
        { en: "translate", zh: "翻譯" },
        { en: "instruction", zh: "指令" },
        { en: "rear admiral", zh: "海軍少將" },
        { en: "decade", zh: "十年" }
      ],
      questions: [
        {
          prompt: "What did Hopper help create?",
          options: ["A compiler", "A telescope", "A typewriter", "A radio",
          ],
          answer: 0,
          skill: "detail",
          explain: "第二段說她協助開發編譯器，把指令轉譯成電腦能使用的語言。"
        },
        {
          prompt: "What did she study before joining the Navy?",
          options: ["Art", "Mathematics", "Medicine", "Law"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她主修數學，後來成為教授。"
        },
        {
          prompt: "What did she believe about computers?",
          options: ["They would never be useful", "They could understand human-like commands", "They should only do math", "They were too expensive",
          ],
          answer: 1,
          skill: "detail",
          explain: "第二段說她相信電腦能理解接近人類語言的指令。"
        },
        {
          prompt: "What can we infer from her quote about forgiveness?",
          options: ["She followed every rule", "She was willing to act without waiting for approval", "She disliked the Navy", "She never made mistakes"],
          answer: 1,
          skill: "inference",
          explain: "這句名言表示她寧可先做、事後道歉，也不願因等待許可而停滯。"
        }
      ],
      log: "閱讀提示：直接引語常被用來呈現人物性格。問自己：這句話顯示她願意做什麼、不願意做什麼？"
    },
    {
      id: "L3-jesse-owens",
      level: 3,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Jesse Owens",
      titleZh: "傑西・歐文斯",
      minutes: 4,
      text: [
        "Jesse Owens was born in Alabama in 1913 and grew up in Ohio. He was a fast runner and a talented long jumper. At Ohio State University, he set several records while also facing racial segregation.",
        "In 1936, the Olympics were held in Berlin, Germany. Adolf Hitler's government used the Games to promote its idea of racial superiority. Owens answered by winning four gold medals: in the 100 meters, the 200 meters, the long jump and the relay. He was the most successful athlete of those Games.",
        "Life at home was still difficult. Owens could not always find work or receive the same respect as white athletes. In 1976, he received the Presidential Medal of Freedom. His victories remain a powerful symbol of talent facing racism."
      ],
      glossary: [
        { en: "segregation", zh: "種族隔離" },
        { en: "promote", zh: "宣傳；推廣" },
        { en: "racial superiority", zh: "種族優越感" },
        { en: "relay", zh: "接力賽" },
        { en: "symbol", zh: "象徵" }
      ],
      questions: [
        {
          prompt: "How many gold medals did Owens win in 1936?",
          options: ["One", "Two", "Three", "Four"],
          answer: 3,
          skill: "detail",
          explain: "第二段列出四面金牌：100 公尺、200 公尺、跳遠與接力。"
        },
        {
          prompt: "What idea did Hitler's government promote during the Games?",
          options: ["World peace", "Racial superiority", "Women's rights", "Economic equality"],
          answer: 1,
          skill: "detail",
          explain: "第二段說納粹政府利用奧運宣傳種族優越的觀念。"
        },
        {
          prompt: "What difficulty did Owens face in the United States?",
          options: ["He could not run", "He faced segregation and limited work and respect", "He was banned from the Olympics", "He had no medals"],
          answer: 1,
          skill: "detail",
          explain: "第一、三段都提到種族隔離，以及工作機會與尊重不如白人選手。"
        },
        {
          prompt: "Why are his victories described as symbolic?",
          options: ["They were the first Olympic games", "They challenged racist ideas through talent and achievement", "They made him rich immediately", "They ended segregation in the United States"],
          answer: 1,
          skill: "inference",
          explain: "他在宣揚種族優越的場合奪下多面金牌，成為以才能對抗種族主義的象徵；但文章也指出歧視並未因此結束。"
        }
      ],
      log: "閱讀提示：注意作者如何區分「象徵意義」與「實際改變」。運動成就可能鼓舞人心，卻不一定立刻改變制度。"
    },
    {
      id: "L3-sitting-bull",
      level: 3,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Sitting Bull",
      titleZh: "坐牛",
      minutes: 4,
      text: [
        "Sitting Bull was a leader of the Hunkpapa Lakota people. He was born around 1831 in what is now South Dakota. He was known as a brave warrior, a medicine man and a speaker for his people.",
        "As the United States expanded west, Native American nations faced pressure to leave their lands. Sitting Bull resisted. In 1876, he helped lead a large alliance of Lakota, Cheyenne and Arapaho at the Battle of the Little Bighorn, where General Custer's forces were defeated.",
        "Later he lived in Canada for a time and eventually returned. He toured with Buffalo Bill's Wild West show but remained committed to defending his people's rights. He was killed in 1890 during a period of conflict over Native lands."
      ],
      glossary: [
        { en: "warrior", zh: "戰士" },
        { en: "alliance", zh: "聯盟" },
        { en: "defeat", zh: "擊敗" },
        { en: "committed", zh: "堅定的" },
        { en: "conflict", zh: "衝突" }
      ],
      questions: [
        {
          prompt: "What roles did Sitting Bull have?",
          options: ["Teacher and doctor", "Warrior, medicine man and speaker", "Farmer and trader", "Soldier in the US army"],
          answer: 1,
          skill: "detail",
          explain: "第一段列出戰士、醫療者（medicine man）與族人的發言者。"
        },
        {
          prompt: "What happened at the Little Bighorn in 1876?",
          options: ["Sitting Bull was captured", "Custer's forces were defeated", "The Lakota moved to Canada", "A peace treaty was signed"],
          answer: 1,
          skill: "detail",
          explain: "第二段說在這場戰役中，卡斯特將軍的部隊被擊敗。"
        },
        {
          prompt: "What did Sitting Bull do after years of resistance?",
          options: ["He lived in Canada, returned, and toured with Buffalo Bill", "He became a US senator", "He moved to Europe forever", "He stopped speaking for his people"],
          answer: 0,
          skill: "detail",
          explain: "第三段說他在加拿大待了一段時間，後來回到美國，並參加 Buffalo Bill 的西部秀。"
        },
        {
          prompt: "What does the passage suggest about his tour with the Wild West show?",
          options: ["He gave up his people's cause", "He could participate while still defending his people's rights", "He became rich and retired", "He stopped being Lakota"],
          answer: 1,
          skill: "inference",
          explain: "文章說他雖然參加表演，仍「committed to defending his people's rights」，兩者並不衝突。"
        }
      ],
      log: "閱讀提示：看到 but、while 時，先看前後兩個動作是否真的矛盾。作者常用這些詞澄清「參與某件事」不等於「放棄立場」。"
    },
    {
      id: "L3-anne-frank",
      level: 3,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Anne Frank",
      titleZh: "安妮・法蘭克",
      minutes: 4,
      text: [
        "Anne Frank was born in Germany in 1929. When the Nazis came to power, her family moved to the Netherlands. In 1940, the Nazis occupied the country, and life for Jewish people became increasingly dangerous.",
        "In 1942, Anne and her family went into hiding in a small annex behind her father's office in Amsterdam. They lived there for two years with another family and a dentist. Anne kept a diary. She wrote about fear, family arguments, her dreams and her hope of becoming a writer.",
        "In 1944, the group was arrested. Anne died in a concentration camp in 1945, at 15. Her father survived and published her diary. It has been read by millions of people around the world."
      ],
      glossary: [
        { en: "occupy", zh: "佔領" },
        { en: "annex", zh: "附屬建築" },
        { en: "diary", zh: "日記" },
        { en: "concentration camp", zh: "集中營" },
        { en: "publish", zh: "出版" }
      ],
      questions: [
        {
          prompt: "Why did Anne's family move to the Netherlands?",
          options: ["For a holiday", "Because the Nazis came to power in Germany", "To study music", "Because they had no home"],
          answer: 1,
          skill: "detail",
          explain: "第一段說納粹在德國掌權後，他們全家搬到荷蘭。"
        },
        {
          prompt: "How long did the family hide in the annex?",
          options: ["Two months", "Two years", "Five years", "One week"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他們在那裡住了兩年（1942–1944）。"
        },
        {
          prompt: "What did Anne write about in her diary?",
          options: ["Only school lessons", "Fear, family, dreams and her hope of becoming a writer", "Travel guides", "Political speeches"],
          answer: 1,
          skill: "detail",
          explain: "第二段直接列出她寫的主題：恐懼、家庭爭吵、夢想與成為作家的希望。"
        },
        {
          prompt: "Why is her diary still important today?",
          options: ["It is a famous novel", "It lets millions of readers share a young person's experience of persecution", "It explains military strategy", "It was written by her father"],
          answer: 1,
          skill: "inference",
          explain: "日記由她父親出版，數百萬人閱讀，讓讀者理解一個青少年在迫害下的真實感受。"
        }
      ],
      log: "閱讀提示：傳記不只是年份和事件，也包含「個人怎麼感受」。看到情緒、希望、恐懼時，試著把它和時代背景連起來。"
    },
    {
      id: "L4-rachel-carson",
      level: 4,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Rachel Carson",
      titleZh: "瑞秋・卡森",
      minutes: 4,
      text: [
        "Rachel Carson was born in Pennsylvania in 1907. She studied biology and became a marine biologist, writing about the ocean in books such as The Sea Around Us. Her clear, poetic style brought the sea to ordinary readers.",
        "In the 1950s, Carson began to worry about chemical pesticides. She investigated cases in which birds, fish and insects were harmed. In 1962, she published Silent Spring. The book described how pesticides such as DDT could move through the food chain and weaken entire ecosystems. Chemical companies attacked her, questioning her science and her motives. She answered with evidence and patient argument.",
        "The book helped start the modern environmental movement. Governments eventually restricted several pesticides. Carson died of cancer in 1964, a few years after the book appeared."
      ],
      glossary: [
        { en: "marine biologist", zh: "海洋生物學家" },
        { en: "pesticide", zh: "農藥" },
        { en: "food chain", zh: "食物鏈" },
        { en: "ecosystem", zh: "生態系統" },
        { en: "restrict", zh: "限制" }
      ],
      questions: [
        {
          prompt: "What was Carson's profession?",
          options: ["Chemist", "Marine biologist", "Politician", "Farmer"],
          answer: 1,
          skill: "detail",
          explain: "第一段說她學生物，成為海洋生物學家。"
        },
        {
          prompt: "What did Silent Spring warn about?",
          options: ["The danger of chemical pesticides to ecosystems", "The pollution of space", "The decline of the fishing industry", "The extinction of the sea"],
          answer: 0,
          skill: "detail",
          explain: "第二段說書中描述 DDT 等農藥如何沿食物鏈移動、削弱整個生態系。"
        },
        {
          prompt: "How did chemical companies respond?",
          options: ["They praised the book", "They attacked her science and motives", "They stopped selling pesticides", "They hired her"],
          answer: 1,
          skill: "detail",
          explain: "第二段說化學公司質疑她的科學與動機，她則以證據與耐心回應。"
        },
        {
          prompt: "What effect did the book have?",
          options: ["It ended all pollution immediately", "It helped launch the environmental movement and led to restrictions", "It made Carson unpopular forever", "It had no effect"],
          answer: 1,
          skill: "inference",
          explain: "第三段說它促成現代環境運動，政府後來也限制了數種農藥；但改變不是立刻發生的。"
        }
      ],
      log: "閱讀提示：注意文章如何區分「一本書的影響」與「立即的結果」。influence 通常是一連串之後的改變。"
    },
    {
      id: "L4-alan-turing",
      level: 4,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Alan Turing",
      titleZh: "艾倫・圖靈",
      minutes: 5,
      text: [
        "Alan Turing was born in London in 1912 and studied mathematics at Cambridge. In 1936, he described a theoretical machine that could follow instructions to solve problems. This idea became a foundation of computer science.",
        "During World War II, Turing worked at Bletchley Park, where British codebreakers tried to read German messages. The enemy used the Enigma machine to encode its communications. Turing and his colleagues developed methods and machines that helped break the codes. Historians believe this shortened the war and saved many lives.",
        "After the war, Turing worked on early computers and on the question of whether machines could think. In 1952, he was prosecuted because homosexuality was then illegal in Britain. He died two years later. Britain formally pardoned him in 2013."
      ],
      glossary: [
        { en: "theoretical", zh: "理論上的" },
        { en: "codebreaker", zh: "密碼破譯者" },
        { en: "encode", zh: "加密" },
        { en: "prosecute", zh: "起訴；控訴" },
        { en: "pardon", zh: "赦免" }
      ],
      questions: [
        {
          prompt: "What did Turing describe in 1936?",
          options: ["A flying machine", "A theoretical machine that follows instructions", "The Enigma machine", "A new telephone"],
          answer: 1,
          skill: "detail",
          explain: "第一段說他描述一個能依指令解題的理論機器，成為電腦科學的基礎。"
        },
        {
          prompt: "What was the Enigma machine used for?",
          options: ["Cooking", "Encoding German communications", "Playing music", "Measuring time"],
          answer: 1,
          skill: "detail",
          explain: "第二段說敵方用 Enigma 加密通訊。"
        },
        {
          prompt: "Why was Turing prosecuted in 1952?",
          options: ["He stole a machine", "Homosexuality was illegal in Britain", "He refused to work", "He lied to the government"],
          answer: 1,
          skill: "detail",
          explain: "第三段明確說當時在英國同性戀是違法的，因此他被起訴。"
        },
        {
          prompt: "Why is Turing important today?",
          options: ["He founded a university", "His ideas helped create computer science and codebreaking", "He invented the internet", "He became prime minister"],
          answer: 1,
          skill: "main",
          explain: "文章從理論機器、戰爭密碼到早期電腦，都在說明他對電腦科學與歷史的影響。"
        }
      ],
      log: "閱讀提示：傳記有時會出現「貢獻」與「遭遇」並列的寫法。兩者都要掌握，主旨才完整。"
    },
    {
      id: "L4-james-baldwin",
      level: 4,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "James Baldwin",
      titleZh: "詹姆斯・鮑德溫",
      minutes: 4,
      text: [
        "James Baldwin was born in Harlem in 1924. He was a writer of novels, essays and plays. His early novel Go Tell It on the Mountain drew on his childhood in a strict religious family. In 1948, he moved to Paris, where he hoped to find more freedom as a Black gay writer.",
        "Baldwin returned to the United States during the civil rights era. His essays, especially The Fire Next Time, spoke directly about race, fear and hope. He argued that Americans, both white and Black, had to face the history that shaped them. He did not write only as an observer; he wrote as a person who had lived through the tensions he described.",
        "He died in France in 1987. His work is still read for its honesty and its powerful style."
      ],
      glossary: [
        { en: "essay", zh: "散文；評論" },
        { en: "draw on", zh: "取材自" },
        { en: "strict", zh: "嚴格的" },
        { en: "observer", zh: "觀察者" },
        { en: "honesty", zh: "誠實" }
      ],
      questions: [
        {
          prompt: "Why did Baldwin move to Paris?",
          options: ["To teach at a university", "To find more freedom as a Black gay writer", "To become a politician", "To join the army"],
          answer: 1,
          skill: "detail",
          explain: "第一段說他希望在那裡獲得更多自由。"
        },
        {
          prompt: "What did The Fire Next Time discuss?",
          options: ["Cooking in Harlem", "Race, fear and hope in America", "Travel in Europe", "The history of Paris"],
          answer: 1,
          skill: "detail",
          explain: "第二段說這本評論集直接談種族、恐懼與希望。"
        },
        {
          prompt: "What did Baldwin argue that Americans had to do?",
          options: ["Leave the country", "Face the history that shaped them", "Stop reading novels", "Ignore race"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他主張美國人（不論黑白）都必須面對塑造他們的歷史。"
        },
        {
          prompt: "What does the passage say about his role as a writer?",
          options: ["He wrote only as an outsider", "He wrote as someone who had lived through what he described", "He avoided difficult topics", "He was mainly a journalist"],
          answer: 1,
          skill: "inference",
          explain: "文章特別說他不只是觀察者，而是親身經歷那些緊張與衝突的人。"
        }
      ],
      log: "閱讀提示：observer 與 participant 的差別常是推論題的關鍵。問自己：作者是站在旁邊看，還是身在其中？"
    },
    {
      id: "L5-abraham-lincoln",
      level: 5,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Abraham Lincoln",
      titleZh: "亞伯拉罕・林肯",
      minutes: 5,
      text: [
        "Abraham Lincoln was born in a log cabin in Kentucky in 1809. He had little formal schooling, but he read constantly and became a lawyer in Illinois. His honesty and plain speaking helped him win the presidency in 1860.",
        "By the time he took office, the country was dividing over slavery. The Civil War began in 1861. In 1863, Lincoln signed the Emancipation Proclamation, which declared enslaved people in Confederate states free. He also gave the Gettysburg Address, a short speech that asked Americans to preserve a government “of the people, by the people, for the people.”",
        "The Union won the war, but Lincoln did not see the peace. He was assassinated in April 1865, days after the Confederate surrender. He is remembered as both a wartime leader and a complicated man who changed the country's direction."
      ],
      glossary: [
        { en: "presidency", zh: "總統職位" },
        { en: "Emancipation Proclamation", zh: "解放宣言" },
        { en: "Confederate", zh: "南方邦聯的" },
        { en: "preserve", zh: "維持；保存" },
        { en: "assassinate", zh: "暗殺" }
      ],
      questions: [
        {
          prompt: "What did Lincoln do before entering politics?",
          options: ["He was a farmer", "He was a lawyer", "He was a soldier", "He was a teacher"],
          answer: 1,
          skill: "detail",
          explain: "第一段說他在伊利諾州當律師，之後才競選總統。"
        },
        {
          prompt: "What did the Emancipation Proclamation declare?",
          options: ["All enslaved people everywhere were immediately free", "Enslaved people in Confederate states were free", "The war had ended", "Slavery would expand westward"],
          answer: 1,
          skill: "detail",
          explain: "第二段說宣言宣布南方邦聯州的被奴役者自由；它是一項戰時措施，並非立刻廢除所有地方的奴隸制。"
        },
        {
          prompt: "When was Lincoln assassinated?",
          options: ["April 1865", "January 1863", "November 1863", "1861"],
          answer: 0,
          skill: "detail",
          explain: "第三段說他在 1865 年 4 月、南方投降後不久被暗殺。"
        },
        {
          prompt: "What is the passage mainly about?",
          options: ["The Battle of Gettysburg", "Lincoln's presidency and legacy in the Civil War era", "How to become a lawyer", "The history of Kentucky"],
          answer: 1,
          skill: "main",
          explain: "文章依序談他的出身、總統任期、內戰措施與遇刺，主旨是他的領導與留下的影響。"
        }
      ],
      log: "閱讀提示：歷史人物誌常同時呈現「成就」與「複雜性」。看到 complicated 時，別把它當成單純的批評或讚美。"
    },
    {
      id: "L5-sojourner-truth",
      level: 5,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Sojourner Truth",
      titleZh: "索傑納・特魯斯",
      minutes: 5,
      text: [
        "Sojourner Truth was born enslaved in New York around 1797. Her original name was Isabella Baumfree. In 1826, she escaped with her daughter, and New York's gradual abolition laws later helped her family's freedom. In 1843, she took the name Sojourner Truth and began traveling as a preacher and speaker.",
        "She became a powerful voice for abolition and women's rights. Her most famous speech, delivered in Akron, Ohio, in 1851, asked why women's rights did not include Black women. One popular version begins, “Ain't I a woman?” Historians note that this version was rewritten years later, while the earliest report was different.",
        "Truth worked for decades, meeting presidents and speaking across the country. She died in 1883."
      ],
      glossary: [
        { en: "abolition laws", zh: "廢奴法律" },
        { en: "preacher", zh: "傳教士" },
        { en: "abolition", zh: "廢奴運動" },
        { en: "historian", zh: "歷史學家" },
        { en: "deliver", zh: "發表" }
      ],
      questions: [
        {
          prompt: "What was Sojourner Truth's original name?",
          options: ["Isabella Baumfree", "Harriet Tubman", "Susan Anthony", "Mary Ann Shadd"],
          answer: 0,
          skill: "detail",
          explain: "第一段說她原本叫 Isabella Baumfree，1843 年才改名。"
        },
        {
          prompt: "What did her 1851 speech ask?",
          options: ["Why the Civil War began", "Why women's rights did not include Black women", "How to escape slavery", "Why she moved to Ohio"],
          answer: 1,
          skill: "detail",
          explain: "第二段說她的演說質疑婦女權利運動為何不包含黑人女性。"
        },
        {
          prompt: "What do historians say about the “Ain't I a woman?” version?",
          options: ["It is the earliest report", "It was rewritten years later", "It was written by Truth herself", "It is the only version that exists"],
          answer: 1,
          skill: "detail",
          explain: "第二段說這個流行版本是多年後改寫的，最早的報導內容不同。"
        },
        {
          prompt: "Why does the passage mention the rewritten version?",
          options: ["To show that popular versions can differ from primary sources", "To prove the speech was fake", "To criticize historians", "To change the subject"],
          answer: 0,
          skill: "inference",
          explain: "作者提醒讀者：流傳最廣的版本未必最接近原始紀錄，應回頭查證來源。"
        }
      ],
      log: "閱讀提示：看到『一個流行版本』和『最早的報導』並列時，注意作者在提醒我們：來源有先後，也有改寫。"
    },
    {
      id: "L5-virginia-woolf",
      level: 5,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Virginia Woolf",
      titleZh: "維吉尼亞・吳爾芙",
      minutes: 5,
      text: [
        "Virginia Woolf was born in London in 1882. She grew up in a literary family but did not attend university, since women were then excluded from many institutions. She educated herself and became one of the most important writers of her time.",
        "Her novels, such as Mrs Dalloway and To the Lighthouse, focus on thoughts and impressions rather than only on events. She tried to capture how the mind moves from one idea to another. In A Room of One's Own, she argued that women needed money and privacy to create art.",
        "Woolf struggled with mental illness throughout her life and died in 1941. Her work is studied for its experimental style and its questions about gender, war and the nature of consciousness."
      ],
      glossary: [
        { en: "modernist", zh: "現代主義的" },
        { en: "institution", zh: "機構；制度" },
        { en: "impression", zh: "印象" },
        { en: "privacy", zh: "私人空間" },
        { en: "consciousness", zh: "意識" }
      ],
      questions: [
        {
          prompt: "Why didn't Woolf attend university?",
          options: ["She had no interest", "Women were excluded from many institutions", "She was too poor", "She moved away"],
          answer: 1,
          skill: "detail",
          explain: "第一段說當時女性被許多大學排除在外。"
        },
        {
          prompt: "What did she argue in A Room of One's Own?",
          options: ["Women should stop writing", "Women needed money and privacy to create art", "Only men could be writers", "Novels should be shorter"],
          answer: 1,
          skill: "detail",
          explain: "第二段直接說明她主張女性需要金錢與私人空間才能創作。"
        },
        {
          prompt: "What do her novels focus on?",
          options: ["Only historical events", "Thoughts and impressions", "Science experiments", "Political speeches"],
          answer: 1,
          skill: "detail",
          explain: "第二段說她的小說重視思想與印象，而不只寫事件。"
        },
        {
          prompt: "What makes her work “experimental”?",
          options: ["She used new machines", "She explored the movement of consciousness and new narrative forms", "She wrote only poetry", "She refused to publish"],
          answer: 1,
          skill: "inference",
          explain: "文章提到她試圖捕捉心裡念頭如何流動，並研究性別、戰爭與意識，因此風格被視為實驗性。"
        }
      ],
      log: "閱讀提示：遇到 experimental style，先找回文章中的例子（例如 focus on thoughts），而不是只憑形容詞猜測。"
    },
    {
      id: "L6-socrates",
      level: 6,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Socrates",
      titleZh: "蘇格拉底",
      minutes: 5,
      text: [
        "Socrates was an Athenian philosopher who lived from about 469 to 399 BCE. He wrote nothing. We know him mainly through the writings of his students, especially Plato, and through a comic portrait by Aristophanes.",
        "Socrates walked through Athens asking people questions: What is justice? What is courage? What makes a life good? His method exposed contradictions in confident answers. Some people found this stimulating; others found it humiliating. He claimed to know only that he did not know.",
        "In 399 BCE, he was tried on charges of impiety and corrupting the young. A jury condemned him to death. Friends arranged an escape, but he refused it, arguing that he should obey the city's laws. He drank hemlock and died. His choice has been debated ever since: was it courage, duty, or misplaced loyalty?"
      ],
      glossary: [
        { en: "philosopher", zh: "哲學家" },
        { en: "contradiction", zh: "矛盾" },
        { en: "humiliating", zh: "令人羞辱的" },
        { en: "impiety", zh: "不敬神" },
        { en: "hemlock", zh: "毒芹" }
      ],
      questions: [
        {
          prompt: "Why do we know about Socrates if he wrote nothing?",
          options: ["His students, especially Plato, wrote about him", "His speeches were recorded", "He left a diary", "The jury published his words"],
          answer: 0,
          skill: "detail",
          explain: "第一段說主要透過學生（尤其柏拉圖）的著作與阿里斯托芬的喜劇描寫來認識他。"
        },
        {
          prompt: "What did his questioning expose?",
          options: ["Mathematical errors", "Contradictions in confident answers", "The power of the jury", "The wealth of Athens"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他的方法揭露了許多人自信答案中的矛盾。"
        },
        {
          prompt: "Why was he condemned to death?",
          options: ["He was charged with impiety and corrupting the young", "He stole from the city", "He refused to fight", "He was a foreign spy"],
          answer: 0,
          skill: "detail",
          explain: "第三段說明他被控不敬神與敗壞青年，陪審團因此判他死刑。"
        },
        {
          prompt: "Why has his death been debated ever since?",
          options: ["Because he never spoke", "Because escape was possible, and people argue whether his choice was courage or misplaced loyalty", "Because the hemlock failed", "Because he was not an Athenian"],
          answer: 1,
          skill: "inference",
          explain: "文章最後說朋友安排了逃亡，他卻拒絕；後人因此爭論那是勇氣、責任，還是對城邦的錯誤忠誠。"
        }
      ],
      log: "閱讀提示：結尾的問句常不是要你選邊，而是提示「這是一個開放問題」。主旨題要保留這個複雜性。"
    },
    {
      id: "L6-hypatia",
      level: 6,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Hypatia",
      titleZh: "希帕蒂亞",
      minutes: 5,
      text: [
        "Hypatia lived in Alexandria, Egypt, in the late fourth and early fifth centuries. She was a mathematician, astronomer and philosopher who taught students from many backgrounds. She wrote commentaries on mathematical and astronomical works, and she was respected for her learning in a city famous for scholarship.",
        "Alexandria was also a place of political and religious conflict. Hypatia befriended a Roman official named Orestes, who was involved in a struggle with Cyril, the city's bishop. In 415, a mob killed Hypatia. Ancient sources disagree about who ordered the attack and why, and each writer had his own loyalties. Modern historians therefore describe the event carefully.",
        "She became a symbol of learning and of the dangers intellectual women can face. Her story also reminds us to ask who wrote a historical account, and what they wanted readers to believe."
      ],
      glossary: [
        { en: "astronomer", zh: "天文學家" },
        { en: "commentary", zh: "註解；評注" },
        { en: "bishop", zh: "主教" },
        { en: "mob", zh: "群眾；暴民" },
        { en: "loyalty", zh: "立場；忠誠" }
      ],
      questions: [
        {
          prompt: "What fields did Hypatia study?",
          options: ["Only poetry", "Mathematics, astronomy and philosophy", "Medicine and law", "War and politics"],
          answer: 1,
          skill: "detail",
          explain: "第一段列出她是數學家、天文學家與哲學家。"
        },
        {
          prompt: "Why do historians describe her death carefully?",
          options: ["The date is unknown", "Ancient sources disagree and had their own loyalties", "No one knows she died", "She died in another country"],
          answer: 1,
          skill: "detail",
          explain: "第二段說古代來源對誰下令、為什麼下手說法不一，且作者各有立場。"
        },
        {
          prompt: "What does her story symbolize?",
          options: ["The power of the Roman army", "Learning and the dangers faced by intellectual women", "The end of Alexandria", "The importance of trade"],
          answer: 1,
          skill: "detail",
          explain: "第三段說她成為學者精神與「有智識的女性可能面臨危險」的象徵。"
        },
        {
          prompt: "What does the last sentence remind us to do?",
          options: ["Trust every old document", "Question historical sources and their motives", "Ignore all historians", "Learn only dates"],
          answer: 1,
          skill: "inference",
          explain: "作者提醒我們要問：這份記載是誰寫的？他希望讀者相信什麼？"
        }
      ],
      log: "閱讀提示：歷史文章若說 sources disagree，代表答案可能不唯一。主旨題要選能保留這種不確定性的選項。"
    },
    {
      id: "L6-beethoven",
      level: 6,
      genre: "biography",
      source: { label: "Biography.com" },
      title: "Ludwig van Beethoven",
      titleZh: "貝多芬",
      minutes: 5,
      text: [
        "Ludwig van Beethoven was born in Bonn, Germany, in 1770. He moved to Vienna as a young man and became famous as a pianist and composer. His early works were lively and elegant, but his later music became bolder and more intense.",
        "Around 1800, Beethoven began to lose his hearing. By the end of his life he was almost completely deaf. This was a terrible blow for a musician. Yet he kept composing, writing letters about his despair and his determination. His Ninth Symphony, completed in 1824, ends with a chorus singing Schiller's “Ode to Joy.” Accounts say that at the first performance, he had to be turned around to see the audience applauding, because he could not hear them.",
        "He died in 1827. His music bridged the classical and romantic eras, and it still speaks to listeners who never knew him."
      ],
      glossary: [
        { en: "composer", zh: "作曲家" },
        { en: "hearing", zh: "聽力" },
        { en: "despair", zh: "絕望" },
        { en: "determination", zh: "決心" },
        { en: "chorus", zh: "合唱團" }
      ],
      questions: [
        {
          prompt: "What happened to Beethoven around 1800?",
          options: ["He moved to Bonn", "He began to lose his hearing", "He stopped composing", "He became a chorus singer"],
          answer: 1,
          skill: "detail",
          explain: "第二段說大約 1800 年他開始失去聽力，晚年幾乎全聾。"
        },
        {
          prompt: "What is special about the Ninth Symphony?",
          options: ["It has no instruments", "It ends with a chorus singing “Ode to Joy”", "It was written in Bonn", "It is the shortest work"],
          answer: 1,
          skill: "detail",
          explain: "第二段說 1824 年完成的第九號交響曲以合唱《歡樂頌》結尾。"
        },
        {
          prompt: "What did Beethoven do despite his deafness?",
          options: ["He gave up music", "He kept composing", "He became a music critic", "He moved to England"],
          answer: 1,
          skill: "detail",
          explain: "第二段說他雖然絕望，仍持續創作。"
        },
        {
          prompt: "What does the story of the first performance suggest?",
          options: ["He was not interested in the audience", "He created music for others even though he could not hear their response", "The audience disliked the symphony", "He could hear perfectly"],
          answer: 1,
          skill: "inference",
          explain: "他聽不到掌聲，必須被轉身才知道觀眾在鼓掌；這顯示他把音樂帶給別人，儘管自己已聽不見。"
        }
      ],
      log: "閱讀提示：面對藝術家的傳記，注意「個人困難」和「作品成就」如何交織。作者常以這種對比來呈現堅韌。"
    }
  ];
}());
