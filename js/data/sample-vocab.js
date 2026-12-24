/* ==========================================================================
   Built-in sample vocabulary — 20 words per level (120 total)
   Shape: [word, pos, meaning, example, phonetic]
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var raw = {
    '1': [
      ['able', 'adj.', '能夠的', 'She is able to solve the puzzle on her own.', '/ˈeɪ.bəl/'],
      ['accept', 'v.', '接受', 'He accepted the invitation with a smile.', '/əkˈsept/'],
      ['across', 'prep.', '橫越；在……對面', 'The library is across the street from the school.', '/əˈkrɔs/'],
      ['afraid', 'adj.', '害怕的', 'The little boy is afraid of the dark.', '/əˈfreɪd/'],
      ['agree', 'v.', '同意', 'We all agree that the plan needs more time.', '/əˈɡriː/'],
      ['allow', 'v.', '允許', 'The museum does not allow visitors to touch the paintings.', '/əˈlaʊ/'],
      ['almost', 'adv.', '幾乎', 'It is almost time for the concert to begin.', '/ˈɔːl.moʊst/'],
      ['alone', 'adj./adv.', '獨自的；獨自', 'She prefers to study alone in the morning.', '/əˈloʊn/'],
      ['already', 'adv.', '已經', 'The train has already left the station.', '/ɔːlˈred.i/'],
      ['always', 'adv.', '總是', 'My grandmother always keeps a notebook beside her.', '/ˈɔːl.weɪz/'],
      ['answer', 'n./v.', '答案；回答', 'Please write your answer on the answer sheet.', '/ˈæn.sɚ/'],
      ['appear', 'v.', '出現', 'A rainbow appeared after the heavy rain.', '/əˈpɪr/'],
      ['arrive', 'v.', '抵達', 'They arrived at the airport two hours early.', '/əˈraɪv/'],
      ['avoid', 'v.', '避免', 'Wear a mask to avoid catching a cold.', '/əˈvɔɪd/'],
      ['away', 'adv.', '離開；在遠處', 'The cat ran away when it heard the noise.', '/əˈweɪ/'],
      ['baby', 'n.', '嬰兒', 'The baby fell asleep in her mother\'s arms.', '/ˈbeɪ.bi/'],
      ['believe', 'v.', '相信', 'I believe this book will change your mind.', '/bɪˈliːv/'],
      ['borrow', 'v.', '借入', 'May I borrow your pen for a minute?', '/ˈbɑː.roʊ/'],
      ['bring', 'v.', '帶來', 'Please bring your student card to the exam.', '/brɪŋ/'],
      ['build', 'v.', '建造', 'They plan to build a new bridge across the river.', '/bɪld/']
    ],
    '2': [
      ['achieve', 'v.', '達成', 'She worked hard to achieve her goal.', '/əˈtʃiːv/'],
      ['active', 'adj.', '活躍的', 'He stays active by riding his bike every day.', '/ˈæk.tɪv/'],
      ['advice', 'n.', '建議', 'My teacher gave me useful advice about the essay.', '/ədˈvaɪs/'],
      ['afford', 'v.', '負擔得起', 'We cannot afford a new car this year.', '/əˈfɔːrd/'],
      ['although', 'conj.', '雖然', 'Although it was raining, the game continued.', '/ɔːlˈðoʊ/'],
      ['amount', 'n.', '數量', 'A large amount of water was wasted.', '/əˈmaʊnt/'],
      ['ancient', 'adj.', '古老的', 'The museum displays ancient tools from the island.', '/ˈeɪn.ʃənt/'],
      ['announce', 'v.', '宣布', 'The school will announce the results on Friday.', '/əˈnaʊns/'],
      ['apply', 'v.', '申請；應用', 'She plans to apply for a summer job.', '/əˈplaɪ/'],
      ['appreciate', 'v.', '感激；欣賞', 'I really appreciate your help with the project.', '/əˈpriː.ʃi.eɪt/'],
      ['argue', 'v.', '爭論', 'They often argue about where to eat dinner.', '/ˈɑːr.ɡjuː/'],
      ['arrange', 'v.', '安排', 'We arranged to meet at the station at noon.', '/əˈreɪndʒ/'],
      ['attack', 'v./n.', '攻擊', 'The army planned to attack at dawn.', '/əˈtæk/'],
      ['attend', 'v.', '參加', 'More than two hundred people attended the workshop.', '/əˈtend/'],
      ['attention', 'n.', '注意', 'Please pay attention to the safety instructions.', '/əˈten.ʃən/'],
      ['average', 'adj./n.', '平均的；平均', 'The average temperature in July is very high.', '/ˈæv.ər.ɪdʒ/'],
      ['balance', 'n./v.', '平衡', 'It is hard to balance schoolwork and rest.', '/ˈbæl.əns/'],
      ['behavior', 'n.', '行為', 'His behavior in class has improved a lot.', '/bɪˈheɪ.vjɚ/'],
      ['benefit', 'n./v.', '益處；受益', 'Regular exercise has many health benefits.', '/ˈben.ə.fɪt/'],
      ['compare', 'v.', '比較', 'Let us compare the two pictures carefully.', '/kəmˈper/']
    ],
    '3': [
      ['abandon', 'v.', '放棄；遺棄', 'The crew had to abandon the ship during the storm.', '/əˈbæn.dən/'],
      ['absorb', 'v.', '吸收', 'Plants absorb water through their roots.', '/əbˈzɔːrb/'],
      ['academic', 'adj.', '學術的', 'She is looking for academic articles about climate change.', '/ˌæk.əˈdem.ɪk/'],
      ['accompany', 'v.', '陪伴', 'A guide will accompany you through the old town.', '/əˈkʌm.pə.ni/'],
      ['accurate', 'adj.', '準確的', 'The weather report was surprisingly accurate.', '/ˈæk.jɚ.ət/'],
      ['adapt', 'v.', '適應', 'It took him a month to adapt to the new school.', '/əˈdæpt/'],
      ['admire', 'v.', '欽佩', 'I admire her courage to speak in public.', '/ədˈmaɪr/'],
      ['adopt', 'v.', '採用；收養', 'The city decided to adopt a new recycling policy.', '/əˈdɑːpt/'],
      ['advance', 'v./n.', '前進；進步', 'Technology continues to advance at a rapid pace.', '/ədˈvæns/'],
      ['adventure', 'n.', '冒險', 'Their trip across the desert became a great adventure.', '/ədˈven.tʃɚ/'],
      ['affect', 'v.', '影響', 'Lack of sleep can affect your memory.', '/əˈfekt/'],
      ['aggressive', 'adj.', '積極的；具攻擊性的', 'The company made an aggressive move into the market.', '/əˈɡres.ɪv/'],
      ['alternative', 'n./adj.', '替代方案；替代的', 'Cycling is a healthy alternative to driving.', '/ɔːlˈtɝː.nə.tɪv/'],
      ['analyze', 'v.', '分析', 'Researchers analyze the data before drawing conclusions.', '/ˈæn.əl.aɪz/'],
      ['annual', 'adj.', '每年的', 'The annual festival attracts thousands of visitors.', '/ˈæn.ju.əl/'],
      ['anxious', 'adj.', '焦慮的', 'She felt anxious before the job interview.', '/ˈæŋk.ʃəs/'],
      ['apparent', 'adj.', '明顯的', 'It became apparent that the plan would not work.', '/əˈper.ənt/'],
      ['approach', 'n./v.', '方法；接近', 'We need a different approach to this problem.', '/əˈproʊtʃ/'],
      ['appropriate', 'adj.', '適當的', 'Please choose appropriate clothing for the ceremony.', '/əˈproʊ.pri.ət/'],
      ['approve', 'v.', '批准；贊成', 'The committee will approve the budget next week.', '/əˈpruːv/']
    ],
    '4': [
      ['accelerate', 'v.', '加速', 'The car began to accelerate as it left the city.', '/əkˈsel.ə.reɪt/'],
      ['accumulate', 'v.', '累積', 'Dust can accumulate quickly in an empty room.', '/əˈkjuː.mjə.leɪt/'],
      ['adequate', 'adj.', '充足的', 'The shelter provides adequate food and water for everyone.', '/ˈæd.ə.kwət/'],
      ['adjust', 'v.', '調整', 'You may adjust the chair to a comfortable height.', '/əˈdʒʌst/'],
      ['administration', 'n.', '行政；管理', 'The administration announced a change in the schedule.', '/ədˌmɪn.ɪˈstreɪ.ʃən/'],
      ['advocate', 'v./n.', '提倡；倡導者', 'Many doctors advocate walking as daily exercise.', '/ˈæd.və.keɪt/'],
      ['aesthetic', 'adj.', '美學的', 'The building was designed with aesthetic value in mind.', '/esˈθet.ɪk/'],
      ['ambiguous', 'adj.', '模稜兩可的', 'His answer was ambiguous, so nobody was sure.', '/æmˈbɪɡ.ju.əs/'],
      ['anticipate', 'v.', '預期', 'We anticipate a large crowd at the opening.', '/ænˈtɪs.ə.peɪt/'],
      ['arbitrary', 'adj.', '任意的；武斷的', 'The rule seemed arbitrary and unfair to the students.', '/ˈɑːr.bə.trer.i/'],
      ['assess', 'v.', '評估', 'Teachers assess students through projects and tests.', '/əˈses/'],
      ['assume', 'v.', '假定；承擔', 'Do not assume that everyone agrees with you.', '/əˈsuːm/'],
      ['attribute', 'v./n.', '歸因於；特質', 'Scientists attribute the warming to human activity.', '/əˈtrɪb.juːt/'],
      ['authentic', 'adj.', '真實的；道地的', 'The restaurant serves authentic local dishes.', '/ɑːˈθen.tɪk/'],
      ['bias', 'n.', '偏見', 'Good research tries to reduce personal bias.', '/ˈbaɪ.əs/'],
      ['capacity', 'n.', '容量；能力', 'The hall has a capacity of five hundred people.', '/kəˈpæs.ə.t̬i/'],
      ['cease', 'v.', '停止', 'The factory will cease production at the end of the month.', '/siːs/'],
      ['coherent', 'adj.', '連貫的', 'A good essay presents a coherent argument.', '/koʊˈhɪr.ənt/'],
      ['collaborate', 'v.', '合作', 'The two teams collaborate on the research project.', '/kəˈlæb.ə.reɪt/'],
      ['comprehensive', 'adj.', '全面的', 'The report offers a comprehensive review of the issue.', '/ˌkɑːm.prəˈhen.sɪv/']
    ],
    '5': [
      ['abolish', 'v.', '廢除', 'The country decided to abolish the outdated law.', '/əˈbɑː.lɪʃ/'],
      ['abrupt', 'adj.', '突然的', 'The meeting came to an abrupt end.', '/əˈbrʌpt/'],
      ['absurd', 'adj.', '荒謬的', 'It seems absurd to blame the weather for every delay.', '/əbˈsɝːd/'],
      ['accessible', 'adj.', '可接近的；易理解的', 'The museum is accessible to wheelchair users.', '/əkˈses.ə.bəl/'],
      ['acclaim', 'n./v.', '讚譽', 'The novel received international acclaim.', '/əˈkleɪm/'],
      ['accommodate', 'v.', '容納；配合', 'The hall can accommodate up to eight hundred guests.', '/əˈkɑː.mə.deɪt/'],
      ['acknowledge', 'v.', '承認', 'She acknowledged that she had made a mistake.', '/əkˈnɑː.lɪdʒ/'],
      ['adverse', 'adj.', '不利的', 'The medicine may have adverse effects on some patients.', '/ədˈvɝːs/'],
      ['allocate', 'v.', '分配', 'The school will allocate more funds to the library.', '/ˈæl.ə.keɪt/'],
      ['analogy', 'n.', '類比', 'The teacher used an analogy to explain the theory.', '/əˈnæl.ə.dʒi/'],
      ['compromise', 'n./v.', '妥協', 'Both sides agreed to a compromise after long talks.', '/ˈkɑːm.prə.maɪz/'],
      ['conceive', 'v.', '構想；想像', 'It is hard to conceive of life without the internet.', '/kənˈsiːv/'],
      ['condemn', 'v.', '譴責', 'Leaders around the world condemned the attack.', '/kənˈdem/'],
      ['confront', 'v.', '面對', 'The team must confront the problems instead of avoiding them.', '/kənˈfrʌnt/'],
      ['consensus', 'n.', '共識', 'The group finally reached a consensus on the plan.', '/kənˈsen.səs/'],
      ['constitute', 'v.', '構成', 'These small choices constitute a healthy lifestyle.', '/ˈkɑːn.stə.tuːt/'],
      ['contemporary', 'adj.', '當代的', 'The gallery focuses on contemporary art.', '/kənˈtem.pə.rer.i/'],
      ['contempt', 'n.', '輕蔑', 'He looked at the rude remark with contempt.', '/kənˈtempt/'],
      ['contradict', 'v.', '反駁；與……矛盾', 'The new evidence seems to contradict the earlier report.', '/ˌkɑːn.trəˈdɪkt/'],
      ['controversial', 'adj.', '有爭議的', 'The proposal remains controversial among local residents.', '/ˌkɑːn.trəˈvɝː.ʃəl/']
    ],
    '6': [
      ['alleviate', 'v.', '緩解', 'The medicine helped alleviate the pain.', '/əˈliː.vi.eɪt/'],
      ['ambivalent', 'adj.', '矛盾的', 'She felt ambivalent about moving abroad.', '/æmˈbɪv.ə.lənt/'],
      ['anomaly', 'n.', '異常現象', 'The scientist noticed an anomaly in the data.', '/əˈnɑː.mə.li/'],
      ['arbitrate', 'v.', '仲裁', 'A neutral expert was invited to arbitrate the dispute.', '/ˈɑːr.bə.treɪt/'],
      ['articulate', 'v./adj.', '清楚表達；善於表達的', 'She can articulate complex ideas in simple words.', '/ɑːrˈtɪk.jə.leɪt/'],
      ['ascertain', 'v.', '查明', 'The police tried to ascertain the cause of the fire.', '/ˌæs.ɚˈteɪn/'],
      ['cohesive', 'adj.', '有凝聚力的', 'A cohesive team communicates openly.', '/koʊˈhiː.sɪv/'],
      ['conjecture', 'n./v.', '推測', 'The theory is still based on conjecture.', '/kənˈdʒek.tʃɚ/'],
      ['constrain', 'v.', '限制', 'Limited time may constrain the scope of the study.', '/kənˈstreɪn/'],
      ['correlate', 'v.', '相關', 'Researchers found that sleep and memory correlate strongly.', '/ˈkɔːr.ə.leɪt/'],
      ['deteriorate', 'v.', '惡化', 'The patient\'s condition began to deteriorate overnight.', '/dɪˈtɪr.i.ə.reɪt/'],
      ['discrepancy', 'n.', '不一致', 'There is a discrepancy between the two reports.', '/dɪˈskrep.ən.si/'],
      ['empirical', 'adj.', '實證的', 'The claim must be supported by empirical evidence.', '/ɪmˈpɪr.ɪ.kəl/'],
      ['feasible', 'adj.', '可行的', 'We need to find a feasible solution within the budget.', '/ˈfiː.zə.bəl/'],
      ['implicit', 'adj.', '隱含的', 'The message was implicit rather than stated directly.', '/ɪmˈplɪs.ɪt/'],
      ['inevitable', 'adj.', '不可避免的', 'Some change is inevitable as the city grows.', '/ɪnˈev.ə.t̬ə.bəl/'],
      ['inherent', 'adj.', '固有的', 'Every method has its inherent limitations.', '/ɪnˈhɪr.ənt/'],
      ['legitimate', 'adj.', '合理的；合法的', 'She has a legitimate reason to ask for more time.', '/ləˈdʒɪt.ə.mət/'],
      ['perceive', 'v.', '察覺；理解', 'People perceive the same event in different ways.', '/pɚˈsiːv/'],
      ['skeptical', 'adj.', '懷疑的', 'Many experts remain skeptical of the new claim.', '/ˈskep.tɪ.kəl/']
    ]
  };

  var words = [];
  Object.keys(raw).forEach(function (levelKey) {
    var level = Number(levelKey);
    raw[levelKey].forEach(function (row) {
      words.push({
        id: 'L' + level + '-' + U.slugify(row[0]),
        level: level,
        word: row[0],
        pos: row[1],
        meaning: row[2],
        example: row[3],
        phonetic: row[4]
      });
    });
  });

  window.CEEC.SAMPLE_VOCAB = words;
  window.CEEC.SAMPLE_META = {
    name: '內建範例詞庫',
    counts: words.reduce(function (map, word) {
      map[word.level] = (map[word.level] || 0) + 1;
      return map;
    }, {}),
    importedAt: null,
    isSample: true
  };
}());
