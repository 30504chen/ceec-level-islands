/* ==========================================================================
   Biography 50 - original mini-biographies written for the vocabulary
   island. Facts only; no text is copied from Biography.com. Each card links
   to a Biography.com search for further reading.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};

  window.CEEC.BIOGRAPHY_50 = [
    {
      id: "einstein",
      name: "Albert Einstein",
      zh: "阿爾伯特・愛因斯坦",
      years: "1879–1955",
      level: 4,
      field: "科學",
      text: "Einstein was a German-born physicist whose ideas about space, time and gravity reshaped modern science. His theory of relativity explained that energy and mass are connected, and he won the 1921 Nobel Prize in Physics. He left Germany in the 1930s and worked in the United States. In 1905, he published several papers that changed physics, including work on the photoelectric effect and the equation E=mc².",
      glossary: [{ en: "relativity", zh: "相對論" }, { en: "physicist", zh: "物理學家" }]
    },
    {
      id: "newton",
      name: "Isaac Newton",
      zh: "艾薩克・牛頓",
      years: "1643–1727",
      level: 5,
      field: "科學",
      text: "Newton was an English mathematician and physicist. He described the three laws of motion and the idea of universal gravitation, and he helped develop calculus. His book Principia, published in 1687, became one of the most important works in the history of science. He was born in a small English village and studied at Cambridge, where he became interested in light, mathematics and the motion of the planets.",
      glossary: [{ en: "gravitation", zh: "萬有引力" }, { en: "calculus", zh: "微積分" }]
    },
    {
      id: "darwin",
      name: "Charles Darwin",
      zh: "查爾斯・達爾文",
      years: "1809–1882",
      level: 5,
      field: "科學",
      text: "Darwin was an English naturalist. During a five-year voyage on HMS Beagle, he observed animals and plants in many parts of the world. In 1859 he published On the Origin of Species, which argued that living things change over time through natural selection. The voyage took him to South America, Australia and the Galápagos Islands, where he noticed how species differed from place to place.",
      glossary: [{ en: "naturalist", zh: "博物學家" }, { en: "natural selection", zh: "天擇；自然選擇" }]
    },
    {
      id: "edison",
      name: "Thomas Edison",
      zh: "湯瑪斯・愛迪生",
      years: "1847–1931",
      level: 3,
      field: "發明",
      text: "Edison was an American inventor who created a practical electric light bulb and the phonograph. He built a research laboratory at Menlo Park, where teams of workers tested ideas together. He received more than a thousand patents in the United States. He set up a laboratory at Menlo Park, where teams of engineers tested ideas together. He developed the phonograph, an early motion-picture camera and systems for electric power.",
      glossary: [{ en: "inventor", zh: "發明家" }, { en: "patent", zh: "專利" }]
    },
    {
      id: "tesla",
      name: "Nikola Tesla",
      zh: "尼古拉・特斯拉",
      years: "1856–1943",
      level: 5,
      field: "發明",
      text: "Tesla was a Serbian-American engineer who helped develop alternating current (AC) electrical systems. His induction motor and Tesla coil are still studied today. He was brilliant but struggled with money, and he died alone in New York. He moved to the United States and briefly worked with Thomas Edison before they disagreed over electric systems. His alternating-current designs were championed by George Westinghouse and eventually powered the world.",
      glossary: [{ en: "alternating current", zh: "交流電" }, { en: "induction motor", zh: "感應馬達" }]
    },
    {
      id: "rosalind-franklin",
      name: "Rosalind Franklin",
      zh: "羅莎琳・富蘭克林",
      years: "1920–1958",
      level: 5,
      field: "科學",
      text: "Franklin was a British chemist whose X-ray photographs of DNA helped reveal its double-helix shape. Her image, often called Photo 51, was important to Watson and Crick's famous model. She also studied viruses and coal, and died of cancer at 37. She studied chemistry at Cambridge and later worked on coal and viruses, traveling between London and Paris.",
      glossary: [{ en: "X-ray", zh: "X 光" }, { en: "double helix", zh: "雙螺旋" }]
    },
    {
      id: "jane-goodall",
      name: "Jane Goodall",
      zh: "珍・古德",
      years: "1934–",
      level: 4,
      field: "科學",
      text: "Goodall is a British primatologist who began studying chimpanzees in Gombe, Tanzania, in 1960. She watched them use tools and form complex social bonds, discoveries that changed how scientists understood animal behavior. She later became a global voice for conservation and youth action. She went to Tanzania with little formal training and spent years observing chimpanzees at close range.",
      glossary: [{ en: "primatologist", zh: "靈長類學家" }, { en: "conservation", zh: "生態保育" }]
    },
    {
      id: "katherine-johnson",
      name: "Katherine Johnson",
      zh: "凱薩琳・強森",
      years: "1918–2020",
      level: 4,
      field: "科學",
      text: "Johnson was an African American mathematician who worked for NASA. Her careful calculations of orbits and trajectories supported the Mercury and Apollo missions, including the 1969 Moon landing. She received the Presidential Medal of Freedom in 2015, and her story became part of the book and film Hidden Figures. She grew up in an era of segregation and studied at a historically Black college before joining NASA's predecessor agency.",
      glossary: [{ en: "trajectory", zh: "軌道；彈道" }, { en: "mathematician", zh: "數學家" }]
    },
    {
      id: "pasteur",
      name: "Louis Pasteur",
      zh: "路易・巴斯德",
      years: "1822–1895",
      level: 5,
      field: "科學",
      text: "Pasteur was a French chemist who showed that tiny living things cause many diseases. He developed pasteurization, a heating process that keeps food and drinks safe, and created vaccines against rabies and anthrax. The Institut Pasteur, founded in his honor, remains a major research center. He showed that microorganisms cause fermentation and disease, which helped establish germ theory.",
      glossary: [{ en: "pasteurization", zh: "巴氏殺菌" }, { en: "vaccine", zh: "疫苗" }]
    },
    {
      id: "alexander-fleming",
      name: "Alexander Fleming",
      zh: "亞歷山大・弗萊明",
      years: "1881–1955",
      level: 5,
      field: "科學",
      text: "Fleming was a Scottish bacteriologist. In 1928 he noticed that a mold called Penicillium stopped bacteria from growing. That observation led to penicillin, the first widely used antibiotic. He shared the 1945 Nobel Prize in Medicine for the discovery. He served as a doctor in World War I, where he saw soldiers die from infected wounds. After the war, he studied bacteria at a London hospital.",
      glossary: [{ en: "bacteriologist", zh: "細菌學家" }, { en: "antibiotic", zh: "抗生素" }]
    },
    {
      id: "gandhi",
      name: "Mahatma Gandhi",
      zh: "聖雄甘地",
      years: "1869–1948",
      level: 4,
      field: "政治",
      text: "Gandhi was an Indian lawyer who led the movement for independence from British rule. He believed in nonviolent resistance and encouraged people to boycott British goods. In 1930 he walked to the sea to make salt in protest of a British tax, an event known as the Salt March. He was assassinated in 1948. He first became a lawyer in South Africa, where he faced discrimination.",
      glossary: [{ en: "resistance", zh: "抵抗" }, { en: "boycott", zh: "抵制" }]
    },
    {
      id: "martin-luther-king",
      name: "Martin Luther King Jr.",
      zh: "馬丁・路德・金恩",
      years: "1929–1968",
      level: 3,
      field: "民權",
      text: "King was an American Baptist minister and a leader of the civil rights movement. He helped organize the Montgomery bus boycott and spoke about equality at the 1963 March on Washington. He won the Nobel Peace Prize in 1964 and was assassinated in Memphis in 1968. He studied at Morehouse College and later earned a doctorate in theology.",
      glossary: [{ en: "civil rights", zh: "民權" }, { en: "boycott", zh: "抵制" }]
    },
    {
      id: "mandela",
      name: "Nelson Mandela",
      zh: "納爾遜・曼德拉",
      years: "1918–2013",
      level: 4,
      field: "政治",
      text: "Mandela fought against apartheid, the system of racial separation in South Africa. He was imprisoned for 27 years, many of them on Robben Island. After his release, he helped negotiate a peaceful transition and became South Africa's first Black president in 1994. He shared the 1993 Nobel Peace Prize. He joined the African National Congress as a young lawyer and later supported armed resistance after peaceful protests were crushed.",
      glossary: [{ en: "apartheid", zh: "種族隔離制度" }, { en: "negotiate", zh: "協商" }]
    },
    {
      id: "rosa-parks",
      name: "Rosa Parks",
      zh: "羅莎・帕克斯",
      years: "1913–2005",
      level: 2,
      field: "民權",
      text: "Parks was an African American woman living in Montgomery, Alabama. In 1955 she refused to give her bus seat to a white passenger. Her arrest led to a year-long bus boycott, a key event in the civil rights movement. She is often called the mother of the freedom movement. She had been involved in civil rights work for years before the bus incident.",
      glossary: [{ en: "arrest", zh: "逮捕" }, { en: "civil rights", zh: "民權" }]
    },
    {
      id: "malala",
      name: "Malala Yousafzai",
      zh: "馬拉拉・尤沙夫賽",
      years: "1997–",
      level: 3,
      field: "教育",
      text: "Malala grew up in Pakistan's Swat Valley, where she wrote about her right to go to school. In 2012 she was shot by attackers who opposed girls' education. She recovered in England and became a global advocate. In 2014 she won the Nobel Peace Prize, becoming its youngest laureate. She grew up in Swat Valley, where Taliban fighters tried to stop girls from attending school.",
      glossary: [{ en: "advocate", zh: "倡議者" }, { en: "laureate", zh: "得獎者" }]
    },
    {
      id: "susan-b-anthony",
      name: "Susan B. Anthony",
      zh: "蘇珊・安東尼",
      years: "1820–1906",
      level: 5,
      field: "民權",
      text: "Anthony was an American abolitionist and women's rights leader. She campaigned for women's right to vote, co-founded the National Woman Suffrage Association, and voted illegally in 1872 to test the law. She died before the Nineteenth Amendment finally gave women the vote in 1920. She began as an abolitionist and temperance worker, then devoted herself to women's rights after being denied a chance to speak at a temperance meeting.",
      glossary: [{ en: "suffrage", zh: "投票權；參政權" }, { en: "abolitionist", zh: "廢奴主義者" }]
    },
    {
      id: "frederick-douglass",
      name: "Frederick Douglass",
      zh: "弗雷德里克・道格拉斯",
      years: "1818–1895",
      level: 5,
      field: "民權",
      text: "Douglass was born enslaved in Maryland and escaped to freedom as a young man. He became a powerful writer and speaker for abolition and equal rights. He published newspapers, advised President Lincoln, and served in diplomatic posts abroad. He chose a new name after escaping to the North and became one of the most powerful speakers of his time.",
      glossary: [{ en: "abolition", zh: "廢除奴隸制度" }, { en: "enslaved", zh: "被奴役的" }]
    },
    {
      id: "harriet-tubman",
      name: "Harriet Tubman",
      zh: "哈莉特・塔布曼",
      years: "c. 1822–1913",
      level: 4,
      field: "民權",
      text: "Tubman escaped slavery in Maryland and then returned many times to lead others to freedom on the Underground Railroad. During the Civil War she served the Union as a scout and spy. Later in life she supported the women's suffrage movement. After escaping from slavery in Maryland, she returned to the South again and again at great personal risk.",
      glossary: [{ en: "Underground Railroad", zh: "地下鐵路（協助逃離奴隸制的網絡）" }, { en: "suffrage", zh: "投票權" }]
    },
    {
      id: "eleanor-roosevelt",
      name: "Eleanor Roosevelt",
      zh: "愛蓮娜・羅斯福",
      years: "1884–1962",
      level: 4,
      field: "政治",
      text: "Roosevelt was First Lady of the United States from 1933 to 1945. She wrote widely, spoke for civil rights, and pushed her husband's administration to do more for ordinary people. After the war she chaired the United Nations commission that produced the Universal Declaration of Human Rights in 1948. She held her own press conferences and traveled widely as her husband's eyes and ears.",
      glossary: [{ en: "First Lady", zh: "第一夫人" }, { en: "declaration", zh: "宣言" }]
    },
    {
      id: "john-lewis",
      name: "John Lewis",
      zh: "約翰・路易斯",
      years: "1940–2020",
      level: 5,
      field: "民權",
      text: "Lewis was a leader of the American civil rights movement. He took part in the Freedom Rides and was beaten on Bloody Sunday in Selma, Alabama, in 1965. He later represented Georgia in the US House of Representatives for more than 30 years and received the Presidential Medal of Freedom. As a student, he joined sit-ins in Nashville and was one of the original Freedom Riders.",
      glossary: [{ en: "Freedom Rides", zh: "自由乘車運動" }, { en: "representative", zh: "眾議員" }]
    },
    {
      id: "leonardo",
      name: "Leonardo da Vinci",
      zh: "達文西",
      years: "1452–1519",
      level: 4,
      field: "藝術",
      text: "Leonardo was an Italian artist and inventor of the Renaissance. He painted the Mona Lisa and The Last Supper, but he was also fascinated by anatomy, flight, water and machines. His notebooks are filled with drawings that combine careful observation with bold imagination. He was born in a small Italian town and trained as an apprentice in Florence.",
      glossary: [{ en: "Renaissance", zh: "文藝復興" }, { en: "anatomy", zh: "解剖學" }]
    },
    {
      id: "van-gogh",
      name: "Vincent van Gogh",
      zh: "文森・梵谷",
      years: "1853–1890",
      level: 3,
      field: "藝術",
      text: "Van Gogh was a Dutch painter known for bold colors and thick brushstrokes. He produced The Starry Night and many sunflowers while struggling with poverty and mental illness. He sold few paintings during his life but became one of the most famous artists after his death at 37. He worked as an art dealer and teacher before deciding to become an artist in his late twenties.",
      glossary: [{ en: "brushstroke", zh: "筆觸" }, { en: "posthumously", zh: "死後" }]
    },
    {
      id: "frida-kahlo",
      name: "Frida Kahlo",
      zh: "芙烈達・卡蘿",
      years: "1907–1954",
      level: 3,
      field: "藝術",
      text: "Kahlo was a Mexican painter famous for her vivid self-portraits. A serious bus accident in her youth left her in pain for much of her life, and painting became a way to explore her body, identity and emotions. She was married to the painter Diego Rivera and is celebrated for her honesty and style. She also contracted polio as a child, which affected her health.",
      glossary: [{ en: "self-portrait", zh: "自畫像" }, { en: "identity", zh: "身分認同" }]
    },
    {
      id: "picasso",
      name: "Pablo Picasso",
      zh: "巴勃羅・畢卡索",
      years: "1881–1973",
      level: 5,
      field: "藝術",
      text: "Picasso was a Spanish painter and sculptor who spent much of his life in France. With Georges Braque he developed Cubism, which broke objects into geometric shapes seen from several angles. His enormous painting Guernica responded to the bombing of a Spanish town during the civil war. He showed artistic talent as a child and moved from Spain to Paris as a young man.",
      glossary: [{ en: "Cubism", zh: "立體主義" }, { en: "sculptor", zh: "雕塑家" }]
    },
    {
      id: "shakespeare",
      name: "William Shakespeare",
      zh: "威廉・莎士比亞",
      years: "1564–1616",
      level: 4,
      field: "文學",
      text: "Shakespeare was an English playwright and poet. He wrote tragedies such as Hamlet and Macbeth, comedies, and sonnets that are still read around the world. His plays were performed at the Globe Theatre in London, and many phrases he used remain part of everyday English. He was born in Stratford-upon-Avon and later worked in London as an actor, writer and part-owner of a theater company.",
      glossary: [{ en: "playwright", zh: "劇作家" }, { en: "sonnet", zh: "十四行詩" }]
    },
    {
      id: "jane-austen",
      name: "Jane Austen",
      zh: "珍・奧斯汀",
      years: "1775–1817",
      level: 5,
      field: "文學",
      text: "Austen was an English novelist known for Pride and Prejudice and Sense and Sensibility. She wrote about families, marriage and social class with sharp humor and close attention to ordinary life. Her books were published anonymously during her lifetime and became classics later. She lived mostly in the English countryside with her family and observed the small social dramas around her.",
      glossary: [{ en: "novelist", zh: "小說家" }, { en: "anonymously", zh: "匿名地" }]
    },
    {
      id: "dickens",
      name: "Charles Dickens",
      zh: "查爾斯・狄更斯",
      years: "1812–1870",
      level: 5,
      field: "文學",
      text: "Dickens was a Victorian novelist who wrote Oliver Twist, David Copperfield and A Christmas Carol. His own childhood included hard factory work, and he used fiction to criticize poverty and injustice. He was also a popular public reader of his own work. His father was imprisoned for debt, and Dickens worked in a factory as a child, experiences that shaped his sympathy for the poor.",
      glossary: [{ en: "Victorian", zh: "維多利亞時代的" }, { en: "injustice", zh: "不公不義" }]
    },
    {
      id: "maya-angelou",
      name: "Maya Angelou",
      zh: "瑪雅・安傑洛",
      years: "1928–2014",
      level: 4,
      field: "文學",
      text: "Angelou was an American poet and writer best known for her memoir I Know Why the Caged Bird Sings. She worked as a dancer, actor and civil rights organizer, and she recited her poem 'On the Pulse of Morning' at President Clinton's inauguration in 1993. She experienced a difficult childhood, including a long period of silence after a trauma.",
      glossary: [{ en: "memoir", zh: "回憶錄" }, { en: "inauguration", zh: "就職典禮" }]
    },
    {
      id: "toni-morrison",
      name: "Toni Morrison",
      zh: "童妮・摩里森",
      years: "1931–2019",
      level: 6,
      field: "文學",
      text: "Morrison was an American novelist whose works include Beloved and Song of Solomon. She wrote about African American history, family and memory with a distinctive poetic style. In 1993 she became the first Black woman to win the Nobel Prize in Literature. She grew up in Ohio in a working-class family, studied at Howard and Cornell, and worked as an editor in New York.",
      glossary: [{ en: "novelist", zh: "小說家" }, { en: "Nobel Prize in Literature", zh: "諾貝爾文學獎" }]
    },
    {
      id: "hemingway",
      name: "Ernest Hemingway",
      zh: "厄尼斯特・海明威",
      years: "1899–1961",
      level: 5,
      field: "文學",
      text: "Hemingway was an American writer known for a spare, direct style. His novels include A Farewell to Arms and The Old Man and the Sea. He worked as a journalist and war correspondent, traveled widely, and won the Nobel Prize in Literature in 1954. He drove an ambulance in World War I and was wounded in Italy. He later lived in Paris, Spain and Cuba.",
      glossary: [{ en: "spare", zh: "簡潔的" }, { en: "correspondent", zh: "特派記者" }]
    },
    {
      id: "louis-armstrong",
      name: "Louis Armstrong",
      zh: "路易斯・阿姆斯壯",
      years: "1901–1971",
      level: 3,
      field: "音樂",
      text: "Armstrong was an American jazz trumpeter and singer from New Orleans. He reshaped jazz with his inventive solos and his warm, unmistakable voice. Songs such as 'What a Wonderful World' made him famous to audiences far beyond jazz. He grew up in poverty in New Orleans and learned to play the cornet at a home for troubled boys.",
      glossary: [{ en: "trumpeter", zh: "小號手" }, { en: "solo", zh: "獨奏" }]
    },
    {
      id: "aretha-franklin",
      name: "Aretha Franklin",
      zh: "艾瑞莎・弗蘭克林",
      years: "1942–2018",
      level: 4,
      field: "音樂",
      text: "Franklin was an American singer called the Queen of Soul. Raised in a gospel church, she brought deep emotion to hits such as 'Respect' and 'Think.' She won many Grammy Awards and in 1987 became the first woman inducted into the Rock & Roll Hall of Fame. She grew up singing in a Detroit church where her father was a minister.",
      glossary: [{ en: "gospel", zh: "福音音樂" }, { en: "induct", zh: "正式列入" }]
    },
    {
      id: "john-lennon",
      name: "John Lennon",
      zh: "約翰・藍儂",
      years: "1940–1980",
      level: 3,
      field: "音樂",
      text: "Lennon was a British singer-songwriter and a member of the Beatles. After the band broke up, he made solo music and campaigned for peace with Yoko Ono. The song 'Imagine' is one of his best-known works. He was murdered in New York in 1980. He formed the Beatles with Paul McCartney and others in Liverpool, and the group became the most famous band of the 1960s.",
      glossary: [{ en: "singer-songwriter", zh: "創作歌手" }, { en: "campaign", zh: "推動；倡議" }]
    },
    {
      id: "michael-jackson",
      name: "Michael Jackson",
      zh: "麥可・傑克森",
      years: "1958–2009",
      level: 4,
      field: "音樂",
      text: "Jackson was an American singer and dancer who began performing with his brothers in the Jackson 5. His solo album Thriller became one of the best-selling albums of all time. His music videos and dance moves changed pop performance around the world. He began performing at five with his brothers as the Jackson 5, and the group signed with Motown.",
      glossary: [{ en: "solo album", zh: "個人專輯" }, { en: "best-selling", zh: "最暢銷的" }]
    },
    {
      id: "misty-copeland",
      name: "Misty Copeland",
      zh: "米斯蒂・科普蘭",
      years: "1982–",
      level: 5,
      field: "舞蹈",
      text: "Copeland is an American ballet dancer who began training late and faced many doubts because of her age, body and race. In 2015 she became the first Black woman to be named a principal dancer at American Ballet Theatre. She has also written books for young readers. She grew up in California and began ballet training at 13, much later than most dancers.",
      glossary: [{ en: "principal dancer", zh: "首席舞者" }, { en: "ballet", zh: "芭蕾" }]
    },
    {
      id: "jackie-robinson",
      name: "Jackie Robinson",
      zh: "傑基・羅賓遜",
      years: "1919–1972",
      level: 3,
      field: "體育",
      text: "Robinson was an American athlete who broke Major League Baseball's color line in 1947 with the Brooklyn Dodgers. He endured racist abuse while proving he belonged in the game. His number 42 was retired across baseball, and he later became a business leader and civil rights voice. He was a star athlete at UCLA in football, basketball and track before serving in the army.",
      glossary: [{ en: "color line", zh: "種族隔離界線" }, { en: "endure", zh: "忍受" }]
    },
    {
      id: "serena-williams",
      name: "Serena Williams",
      zh: "瑟琳娜・威廉斯",
      years: "1981–",
      level: 3,
      field: "體育",
      text: "Williams is an American tennis champion who grew up in Compton, California, and trained with her sister Venus and their father. She won 23 Grand Slam singles titles and several Olympic gold medals. She is widely considered one of the greatest players in the history of the sport. She learned tennis on public courts in Compton, California, coached by her father alongside her sister Venus.",
      glossary: [{ en: "Grand Slam", zh: "大滿貫" }, { en: "singles", zh: "單打" }]
    },
    {
      id: "michael-jordan",
      name: "Michael Jordan",
      zh: "麥可・喬丹",
      years: "1963–",
      level: 3,
      field: "體育",
      text: "Jordan is an American basketball legend who led the Chicago Bulls to six NBA championships in the 1990s. He also won Olympic gold medals and became a global marketing icon. After retiring from basketball, he owned a team and built a successful brand around his name. He was cut from his high school varsity team as a sophomore, a disappointment that fueled his competitiveness.",
      glossary: [{ en: "championship", zh: "冠軍" }, { en: "retire", zh: "退役" }]
    },
    {
      id: "pele",
      name: "Pelé",
      zh: "比利",
      years: "1940–2022",
      level: 4,
      field: "體育",
      text: "Pelé was a Brazilian footballer considered one of the greatest players of all time. He won three World Cups with Brazil, in 1958, 1962 and 1970. He became known as 'O Rei' (the King) and helped make soccer a truly global sport. He grew up playing street soccer in Brazil and joined the club Santos as a teenager.",
      glossary: [{ en: "footballer", zh: "足球員" }, { en: "World Cup", zh: "世界盃" }]
    },
    {
      id: "babe-ruth",
      name: "Babe Ruth",
      zh: "貝比・魯斯",
      years: "1895–1948",
      level: 4,
      field: "體育",
      text: "Ruth was an American baseball player who began as a star pitcher and became the game's most famous home-run hitter. He played for the Boston Red Sox and New York Yankees. His power changed how baseball was played and made him a cultural icon. He spent his childhood in an orphanage and began his career as a left-handed pitcher for the Boston Red Sox.",
      glossary: [{ en: "pitcher", zh: "投手" }, { en: "home run", zh: "全壘打" }]
    },
    {
      id: "steve-jobs",
      name: "Steve Jobs",
      zh: "史蒂夫・賈伯斯",
      years: "1955–2011",
      level: 4,
      field: "商業",
      text: "Jobs co-founded Apple in a garage with Steve Wozniak. He led the creation of the Macintosh, the iPod, the iPhone and the iPad, and he also owned Pixar. Known for demanding high standards and simple design, he gave a famous 2005 Stanford speech urging people to 'stay hungry, stay foolish.' He dropped out of Reed College but stayed to take classes, including calligraphy, which later influenced Apple's design.",
      glossary: [{ en: "co-found", zh: "共同創立" }, { en: "standard", zh: "標準" }]
    },
    {
      id: "bill-gates",
      name: "Bill Gates",
      zh: "比爾・蓋茲",
      years: "1955–",
      level: 4,
      field: "商業",
      text: "Gates co-founded Microsoft, the company whose software helped bring personal computers into homes and offices. After stepping back from the company, he turned to philanthropy with the Gates Foundation, which supports global health, education and poverty reduction. He became interested in computers as a teenager and left Harvard to start Microsoft with Paul Allen. Its software made the company hugely successful, and Gates became one of the world's richest people.",
      glossary: [{ en: "philanthropy", zh: "慈善事業" }, { en: "software", zh: "軟體" }]
    },
    {
      id: "oprah-winfrey",
      name: "Oprah Winfrey",
      zh: "歐普拉・溫芙蕾",
      years: "1954–",
      level: 4,
      field: "媒體",
      text: "Winfrey is an American talk-show host, producer and businesswoman. The Oprah Winfrey Show ran for 25 years and reached viewers in many countries. She later launched her own network and has given large sums to education, including a school for girls in South Africa. She grew up in poverty in Mississippi and endured abuse as a child. She began in radio before her Chicago show took off.",
      glossary: [{ en: "talk-show host", zh: "脫口秀主持人" }, { en: "network", zh: "電視網" }]
    },
    {
      id: "madam-cj-walker",
      name: "Madam C.J. Walker",
      zh: "C·J·沃克夫人",
      years: "1867–1919",
      level: 6,
      field: "商業",
      text: "Walker was an African American entrepreneur who built a hair-care business for Black women. Born to formerly enslaved parents, she developed products and trained sales agents across the country. She became one of the first self-made female millionaires in the United States and supported many charitable causes. She was born in Louisiana to formerly enslaved parents and worked as a laundress for years.",
      glossary: [{ en: "entrepreneur", zh: "企業家" }, { en: "self-made", zh: "白手起家的" }]
    },
    {
      id: "henry-ford",
      name: "Henry Ford",
      zh: "亨利・福特",
      years: "1863–1947",
      level: 5,
      field: "商業",
      text: "Ford was an American industrialist who founded the Ford Motor Company. The Model T and the moving assembly line made cars cheaper and changed manufacturing worldwide. He also held controversial views and opposed unions, which complicated his legacy. He grew up on a Michigan farm and worked as an engineer before building his first car, the Quadricycle. The Model T made cars affordable, and the assembly line reduced production time.",
      glossary: [{ en: "assembly line", zh: "裝配線" }, { en: "industrialist", zh: "實業家" }]
    },
    {
      id: "neil-armstrong",
      name: "Neil Armstrong",
      zh: "尼爾・阿姆斯壯",
      years: "1930–2012",
      level: 3,
      field: "探險",
      text: "Armstrong was an American astronaut, engineer and test pilot. On July 20, 1969, he became the first person to walk on the Moon during the Apollo 11 mission. His quiet style and careful engineering background shaped the mission's success. He flew fighter jets in the Korean War and later worked as a test pilot, flying experimental aircraft at great speed.",
      glossary: [{ en: "astronaut", zh: "太空人" }, { en: "mission", zh: "任務" }]
    },
    {
      id: "sally-ride",
      name: "Sally Ride",
      zh: "莎莉・萊德",
      years: "1951–2012",
      level: 4,
      field: "探險",
      text: "Ride was an American physicist and astronaut who became the first American woman in space in 1983. She served on investigations of the Challenger and Columbia disasters and later founded a company that creates science programs for children. She earned a PhD in physics at Stanford and joined NASA in 1978, when the agency selected its first class of women.",
      glossary: [{ en: "physicist", zh: "物理學家" }, { en: "investigation", zh: "調查" }]
    },
    {
      id: "jacques-cousteau",
      name: "Jacques Cousteau",
      zh: "雅克・庫斯托",
      years: "1910–1997",
      level: 5,
      field: "探險",
      text: "Cousteau was a French naval officer and ocean explorer. He helped develop the Aqua-Lung, an early scuba device, and explored the seas on his ship Calypso. His films and books introduced millions of people to underwater life and to the need to protect oceans. He served in the French navy and experimented with diving equipment. With Émile Gagnan, he developed the Aqua-Lung, which let divers move freely underwater.",
      glossary: [{ en: "scuba", zh: "水肺潛水" }, { en: "ocean explorer", zh: "海洋探險家" }]
    },
    {
      id: "bessie-coleman",
      name: "Bessie Coleman",
      zh: "貝西・科爾曼",
      years: "1892–1926",
      level: 5,
      field: "探險",
      text: "Coleman was the first African American and Native American woman to earn a pilot's license. Because American flight schools refused her, she learned French and trained in France, receiving her license in 1921. She performed in air shows and encouraged other Black pilots before dying in a plane accident at 34. She grew up in Texas and later worked in a Chicago barbershop.",
      glossary: [{ en: "pilot's license", zh: "飛行執照" }, { en: "air show", zh: "飛行表演" }]
    },
    {
      id: "edmund-hillary",
      name: "Edmund Hillary",
      zh: "艾德蒙・希拉里",
      years: "1919–2008",
      level: 4,
      field: "探險",
      text: "Hillary was a New Zealand mountaineer and explorer. On May 29, 1953, he and Tenzing Norgay became the first people confirmed to reach the summit of Mount Everest. He later took part in Antarctic expeditions and worked on education and health projects in Nepal. He was a New Zealand beekeeper and amateur mountaineer before joining a British expedition to Everest.",
      glossary: [{ en: "mountaineer", zh: "登山家" }, { en: "summit", zh: "山頂" }]
    }
  ];
}());
