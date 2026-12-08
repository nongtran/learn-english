import { GrammarGuide, IdiomEntry, LibraryArticle } from '@/types/learning';

export const LIBRARY_ARTICLES: LibraryArticle[] = [
  {
    id: 'art-coffee-culture',
    title: 'Why Do British People Love Queuing — and Saying "Cheers"?',
    subtitle: 'Khám phá văn hóa xếp hàng và phép lịch sự tinh tế trong tiếng Anh-Anh hằng ngày',
    level: 'A2',
    source: 'Inspired by BBC Learning English & British Council',
    readMinutes: 3,
    category: 'Culture & Everyday Life',
    intro:
      'If you visit London for the first time, two things will stand out immediately: orderly queues outside cafés and the friendly word "Cheers!" heard on every street corner.',
    paragraphs: [
      'During the morning commute, thousands of Londoners stop to grab a bite or order a flat white for takeaway. Even when everyone is in a hurry, jumping the queue is considered a serious social mistake.',
      'Politeness in British English relies heavily on indirect questions. Instead of saying "Give me a coffee," locals almost always soften their request with "Could I have..." or "Would you mind...?".',
      'And do not be surprised when a barista hands you your cup and says "Cheers, lovely!" — in everyday UK English, "cheers" is one of the warmest ways to say both "thank you" and "goodbye".',
    ],
    keyVocabIds: ['v-queue', 'v-commute', 'v-takeaway', 'v-polite', 'v-cheers'],
    quiz: [
      {
        id: 'art-q-1',
        question: 'According to the article, what is considered a social mistake in London?',
        options: ['Ordering a flat white', 'Jumping the queue', 'Saying "Cheers!"', 'Taking the train'],
        correctIndex: 1,
        explanation: '"Jumping the queue" (chen hàng) bị coi là hành vi rất mất lịch sự tại Anh.',
        category: 'Vocabulary',
      },
      {
        id: 'art-q-2',
        question: 'How do British speakers typically make requests sound more polite?',
        options: [
          'Using indirect questions like "Could I have...?"',
          'Speaking very loudly',
          'Avoiding the word "please"',
          'Using only one-word commands',
        ],
        correctIndex: 0,
        explanation: 'Câu hỏi gián tiếp như "Could I have...?" giúp lời yêu cầu trở nên lịch sự và mềm mại hơn.',
        category: 'Nuance',
      },
    ],
  },
  {
    id: 'art-ai-workplace',
    title: '6-Minute Read: Is AI a Double-Edged Sword for the Modern Workplace?',
    subtitle: 'Trí tuệ nhân tạo đang tinh gọn công việc hay tạo ra những bài toán đạo đức mới?',
    level: 'B2',
    source: 'Inspired by BBC 6 Minute English & Oxford 5000',
    readMinutes: 4,
    category: 'Technology & Work',
    intro:
      'From drafting emails to summarising meetings, artificial intelligence has become ubiquitous in offices worldwide. Yet experts agree it is a classic double-edged sword.',
    paragraphs: [
      'On the positive side, recent breakthroughs in language models allow teams to streamline repetitive admin tasks. Instead of spending hours writing status updates, employees can focus on creative strategy and meet tight deadlines with less burnout.',
      'However, rapid adoption also poses an ethical dilemma. Who is responsible when an automated system makes a biased decision? And how do companies protect private customer data?',
      'Most workplace researchers suggest a balanced path: treat AI as a skilled assistant, never cut corners on human review, and keep building uniquely human skills like empathy and critical thinking.',
    ],
    keyVocabIds: ['v-ubiquitous', 'v-doubleedged', 'v-breakthrough', 'v-streamline', 'v-ethical'],
    quiz: [
      {
        id: 'art-ai-q1',
        question: 'What is one main benefit of AI mentioned in the article?',
        options: [
          'It eliminates the need for empathy',
          'It helps streamline repetitive administrative tasks',
          'It removes all privacy concerns',
          'It guarantees zero mistakes',
        ],
        correctIndex: 1,
        explanation: 'Bài viết nêu rõ AI giúp "streamline repetitive admin tasks" (tinh gọn các việc hành chính lặp lại).',
        category: 'Vocabulary',
      },
      {
        id: 'art-ai-q2',
        question: 'What do researchers recommend for using AI responsibly?',
        options: [
          'Cut corners on human review',
          'Avoid using technology altogether',
          'Use AI as an assistant while keeping human oversight',
          'Let AI make all final decisions alone',
        ],
        correctIndex: 2,
        explanation: 'Các chuyên gia khuyên dùng AI như trợ lý đắc lực nhưng không bao giờ bỏ qua khâu kiểm duyệt của con người.',
        category: 'Nuance',
      },
    ],
  },
  {
    id: 'art-climate-cities',
    title: 'Building Resilient Cities in an Era of Unprecedented Weather',
    subtitle: 'Cách các đô thị toàn cầu giảm thiểu rủi ro khí hậu bằng hạ tầng xanh',
    level: 'C1',
    source: 'Inspired by BBC Lingohack & Academic Word List',
    readMinutes: 4,
    category: 'Global Issues & Climate',
    intro:
      'As extreme heatwaves and coastal flooding occur at an unprecedented rate, urban planners are rethinking how cities are designed from the ground up.',
    paragraphs: [
      'There is now a broad scientific consensus that cutting carbon emissions must go hand in hand with adaptation. Cities from Singapore to Copenhagen are investing in "sponge parks" and urban forests to mitigate heat islands and absorb heavy rainfall.',
      'Meanwhile, major infrastructure developers have come under intense scrutiny from citizens demanding transparent environmental standards. Short-term fixes are no longer enough.',
      'Ultimately, true urban resilience depends not only on smart engineering, but also on strong local communities ready to support one another when crises strike.',
    ],
    keyVocabIds: ['v-unprecedented', 'v-consensus', 'v-mitigate', 'v-scrutiny', 'v-resilience'],
    quiz: [
      {
        id: 'art-cl-q1',
        question: 'Why are cities investing in "sponge parks" and urban forests?',
        options: [
          'To increase traffic speed',
          'To mitigate heat islands and absorb heavy rainfall',
          'To replace public transport',
          'To reduce tourism',
        ],
        correctIndex: 1,
        explanation: 'Các công viên thấm nước và rừng đô thị giúp giảm thiểu đảo nhiệt ("mitigate heat islands") và hấp thụ mưa lớn.',
        category: 'Vocabulary',
      },
    ],
  },
];

export const IDIOM_GUIDE: IdiomEntry[] = [
  {
    id: 'idm-break-ice',
    phrase: 'Break the ice',
    level: 'B2',
    meaningVi: 'Phá tan bầu không khí ngượng ngùng ban đầu',
    meaningEn: 'To make people who have just met feel more relaxed and comfortable.',
    originNote: 'Xuất phát từ những con tàu phá băng mở đường cho tàu khác đi qua vùng biển đóng băng.',
    dialogue: [
      { speaker: 'Lan', line: 'The new international team seemed really quiet at first.' },
      { speaker: 'Tom', line: 'Yeah, so we played a 2-minute trivia game to break the ice!' },
    ],
    example: 'Asking about someone\'s favourite travel destination is a great way to break the ice.',
  },
  {
    id: 'idm-nail-head',
    phrase: 'Hit the nail on the head',
    level: 'B2',
    meaningVi: 'Nói trúng phóc, chỉ đúng trọng tâm vấn đề',
    meaningEn: 'To say something that is completely accurate about a situation or problem.',
    originNote: 'Ví von như người thợ mộc đóng búa trúng chính xác đầu đinh ngay cú đầu tiên.',
    dialogue: [
      { speaker: 'Anna', line: 'I think our users drop off because the onboarding form is too long.' },
      { speaker: 'Ben', line: 'You hit the nail on the head! Let us simplify it today.' },
    ],
    example: 'Her analysis of the market shift really hit the nail on the head.',
  },
  {
    id: 'idm-midnight-oil',
    phrase: 'Burn the midnight oil',
    level: 'B2',
    meaningVi: 'Thức khuya làm việc hoặc ôn thi chăm chỉ',
    meaningEn: 'To stay up very late working or studying.',
    originNote: 'Trước khi có đèn điện, người học phải đốt đèn dầu (oil lamp) xuyên đêm để đọc sách.',
    dialogue: [
      { speaker: 'Mai', line: 'You look tired today. Everything okay?' },
      { speaker: 'David', line: 'I was burning the midnight oil to finish my thesis draft!' },
    ],
    example: 'Instead of burning the midnight oil before the exam, review 15 minutes every day.',
  },
  {
    id: 'idm-under-weather',
    phrase: 'Under the weather',
    level: 'B1',
    meaningVi: 'Cảm thấy hơi mệt, không khỏe trong người',
    meaningEn: 'Feeling slightly ill, fatigued, or out of sorts.',
    originNote: 'Xuất phát từ thuật ngữ hàng hải: thủy thủ bị say sóng sẽ xuống boong dưới để tránh gió mưa ("under the weather").',
    dialogue: [
      { speaker: 'Sarah', line: 'Are you joining us for football tonight?' },
      { speaker: 'Ken', line: 'I think I will skip it — I am feeling a bit under the weather.' },
    ],
    example: 'Drink some ginger tea if you are feeling under the weather.',
  },
  {
    id: 'idm-cut-corners',
    phrase: 'Cut corners',
    level: 'B2',
    meaningVi: 'Làm ẩu, làm tắt bỏ qua quy trình chuẩn',
    meaningEn: 'To do something cheaply or hastily, sacrificing quality or safety.',
    originNote: 'Hình ảnh người lái xe hoặc chạy bộ "cắt cua" qua góc đường để đi nhanh hơn nhưng gây nguy hiểm.',
    dialogue: [
      { speaker: 'Manager', line: 'Can we skip user testing to launch two days earlier?' },
      { speaker: 'Lead', line: 'I strongly advise against cutting corners on quality.' },
    ],
    example: 'Cutting corners during software testing usually leads to costly bugs later.',
  },
  {
    id: 'idm-double-edged',
    phrase: 'A double-edged sword',
    level: 'B2',
    meaningVi: 'Con dao hai lưỡi (vừa lợi vừa hại)',
    meaningEn: 'Something that has both favourable and unfavourable consequences.',
    originNote: 'Thanh kiếm sắc cả hai lưỡi có thể hạ đối thủ nhưng cũng dễ làm chính người cầm bị thương.',
    dialogue: [
      { speaker: 'Host', line: 'Do you think remote work is always better?' },
      { speaker: 'Guest', line: 'It is a double-edged sword: great flexibility, yet harder to switch off.' },
    ],
    example: 'Fame can be a double-edged sword for young athletes.',
  },
];

export const GRAMMAR_GUIDES: GrammarGuide[] = [
  {
    id: 'gram-present-perfect',
    title: 'Present Perfect vs. Past Simple',
    level: 'A2',
    source: 'British Council Grammar Reference',
    summary:
      'Dùng Past Simple cho hành động đã kết thúc hẳn ở một thời điểm xác định trong quá khứ (yesterday, in 2022). Dùng Present Perfect khi kết quả còn liên quan tới hiện tại hoặc không nêu rõ thời gian.',
    formula: 'S + have/has + V3 (Present Perfect)  ≠  S + V2 (Past Simple + time)',
    examples: [
      {
        en: 'I have visited London twice. (kinh nghiệm tính đến hiện tại)',
        vi: 'Tôi đã từng đến London hai lần.',
        highlight: 'have visited',
      },
      {
        en: 'I visited London last summer. (có mốc thời gian cụ thể)',
        vi: 'Tôi đã đến London vào mùa hè năm ngoái.',
        highlight: 'visited ... last summer',
      },
    ],
    commonMistake: {
      wrong: 'I have seen him yesterday.',
      right: 'I saw him yesterday.',
      why: 'Khi đã có mốc thời gian quá khứ xác định ("yesterday", "last week", "in 2020"), bắt buộc dùng Past Simple!',
    },
  },
  {
    id: 'gram-although-despite',
    title: 'Although / Even though vs. Despite / In spite of',
    level: 'B1',
    source: 'BBC Learning English Grammar',
    summary:
      'Cả hai nhóm đều mang nghĩa "mặc dù", nhưng khác nhau hoàn toàn về cấu trúc phía sau và TUYỆT ĐỐI không đi kèm từ "but" trong cùng một câu.',
    formula: 'Although + S + V, S + V   |   Despite + Noun / V-ing, S + V',
    examples: [
      {
        en: 'Although the deadline was tight, we delivered on time.',
        vi: 'Mặc dù hạn chót rất gấp, chúng tôi vẫn bàn giao đúng hạn.',
        highlight: 'Although + S + V',
      },
      {
        en: 'Despite the tight deadline, we delivered on time.',
        vi: 'Bất chấp hạn chót gấp gáp, chúng tôi vẫn bàn giao đúng hạn.',
        highlight: 'Despite + Noun phrase',
      },
    ],
    commonMistake: {
      wrong: 'Although it rained heavily, but we still went out.',
      right: 'Although it rained heavily, we still went out.',
      why: 'Trong tiếng Việt ta nói "Mặc dù... nhưng...", nhưng tiếng Anh chỉ dùng MỘT liên từ ("Although" HOẶC "but").',
    },
  },
  {
    id: 'gram-polite-modals',
    title: 'Polite Requests & Softening Language',
    level: 'B1',
    source: 'Cambridge English Communication',
    summary:
      'Để giao tiếp tự nhiên trong môi trường quốc tế, hãy thay các câu mệnh lệnh trực tiếp bằng động từ khuyết thiếu (Could, Would) và câu hỏi gián tiếp.',
    formula: 'Could I have...? / Would you mind + V-ing? / I was wondering if...',
    examples: [
      {
        en: 'Would you mind sending me the updated itinerary?',
        vi: 'Bạn có phiền gửi giúp tôi lịch trình đã cập nhật không?',
        highlight: 'Would you mind + V-ing',
      },
      {
        en: 'I was wondering if we could touch base tomorrow.',
        vi: 'Tôi tự hỏi liệu ngày mai chúng ta có thể trao đổi nhanh được không.',
        highlight: 'I was wondering if',
      },
    ],
    commonMistake: {
      wrong: 'Would you mind to open the window?',
      right: 'Would you mind opening the window?',
      why: 'Sau "Would you mind" luôn là danh động từ (V-ing), không dùng "to + V".',
    },
  },
  {
    id: 'gram-c1-inversion',
    title: 'Negative Inversion for Emphasis (C1)',
    level: 'C1',
    source: 'Oxford Advanced Grammar & BBC News',
    summary:
      'Đặt trạng từ phủ định (Not only, Rarely, Never, Seldom) lên đầu câu và đảo trợ động từ lên trước chủ ngữ để tạo sắc thái nhấn mạnh cực kỳ ấn tượng trong văn nói/viết C1 & IELTS.',
    formula: 'Not only / Rarely / Never + Auxiliary (do/did/have/can) + S + V',
    examples: [
      {
        en: 'Not only did the policy cut emissions, but it also created new jobs.',
        vi: 'Chính sách đó không chỉ giảm khí thải mà còn tạo ra việc làm mới.',
        highlight: 'Not only did the policy cut',
      },
      {
        en: 'Rarely have scientists reached such a rapid global consensus.',
        vi: 'Hiếm khi các nhà khoa học đạt được sự đồng thuận toàn cầu nhanh đến vậy.',
        highlight: 'Rarely have scientists reached',
      },
    ],
    commonMistake: {
      wrong: 'Not only it saves time, but also reduces cost.',
      right: 'Not only does it save time, but it also reduces cost.',
      why: 'Khi "Not only" đứng đầu câu, bắt buộc phải đảo trợ động từ ("does") lên trước chủ ngữ ("it").',
    },
  },
];
