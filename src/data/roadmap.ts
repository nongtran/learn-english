import { CEFRLevel, PlacementQuestion, RoadmapTier } from '@/types/learning';
import { GENERATED_JOURNEYS } from './generated';

function generatedIdsForTier(targetLevel: CEFRLevel): string[] {
  return GENERATED_JOURNEYS.filter((j) =>
    targetLevel === 'A2'
      ? j.primaryLevel === 'A1' || j.primaryLevel === 'A2'
      : j.primaryLevel === targetLevel
  ).map((j) => j.id);
}

export const ROADMAP_TIERS: RoadmapTier[] = [
  {
    id: 'tier-a2',
    tierNumber: 1,
    levelLabel: 'A1 – A2',
    targetLevel: 'A2',
    title: 'Chặng 1: Nền Tảng Giao Tiếp Đời Sống',
    subtitle: 'British Council Foundation • ESL Lab • Oxford 3000 Core',
    theme: 'emerald',
    emoji: '🌱',
    estimatedHours: '~25 giờ thực hành',
    canDoStatements: [
      'Gọi cà phê, đặt bàn nhà hàng, báo dị ứng thực phẩm và thanh toán lịch sự.',
      'Nghe hiểu các đoạn hội thoại đời thường tại nhà ga, quán ăn với giọng Anh & Mỹ.',
      'Tránh các lỗi phát âm kinh điển như âm câm trong "receipt" hay "queue".',
    ],
    journeyIds: ['journey-london', 'journey-dining', ...generatedIdsForTier('A2')],
    recommendedArticleId: 'art-coffee-culture',
  },
  {
    id: 'tier-b1',
    tierNumber: 2,
    levelLabel: 'B1',
    targetLevel: 'B1',
    title: 'Chặng 2: Tự Tin Nơi Công Sở & Du Lịch Quốc Tế',
    subtitle: 'BBC English at Work • VOA Learning English • News in Levels',
    theme: 'sky',
    emoji: '🚀',
    estimatedHours: '~40 giờ thực hành',
    canDoStatements: [
      'Viết email follow-up, tham gia họp stand-up và dùng phrasal verbs công sở tự nhiên.',
      'Tự tin làm thủ tục sân bay, quá cảnh, khai báo hải quan khi đi công tác/du lịch.',
      'Nghe hiểu bản tin sức khỏe & đời sống VOA và bàn luận về cân bằng cuộc sống.',
    ],
    journeyIds: ['journey-workplace', 'journey-travel', 'journey-health', ...generatedIdsForTier('B1')],
    recommendedArticleId: 'art-voa-sleep',
  },
  {
    id: 'tier-b2',
    tierNumber: 3,
    levelLabel: 'B2',
    targetLevel: 'B2',
    title: 'Chặng 3: Bứt Phá Thuyết Trình & Thành Ngữ Bản Xứ',
    subtitle: 'BBC 6 Minute English • The English We Speak • TED-Ed',
    theme: 'amber',
    emoji: '🔥',
    estimatedHours: '~55 giờ thực hành',
    canDoStatements: [
      'Thảo luận sắc sảo về công nghệ, AI và các vấn đề hai mặt (double-edged sword).',
      'Sử dụng thành ngữ tự nhiên như người bản xứ mà không bị dịch từng chữ ngô nghê.',
      'Mở bài thuyết trình lôi cuốn, khơi dậy tò mò và truyền tải key takeaway chuẩn TED.',
    ],
    journeyIds: ['journey-tech', 'journey-idioms', 'journey-ted', ...generatedIdsForTier('B2')],
    recommendedArticleId: 'art-ted-storytelling',
  },
  {
    id: 'tier-c1',
    tierNumber: 4,
    levelLabel: 'C1',
    targetLevel: 'C1',
    title: 'Chặng 4: Đỉnh Cao Học Thuật, Báo Chí & IELTS 7.5+',
    subtitle: 'BBC Lingohack • Cambridge Academic • Oxford 5000 & AWL',
    theme: 'violet',
    emoji: '👑',
    estimatedHours: '~70 giờ thực hành',
    canDoStatements: [
      'Đọc hiểu và phân tích tin tức thời sự toàn cầu, biến đổi khí hậu chuẩn BBC News.',
      'Sử dụng cấu trúc đảo ngữ nhấn mạnh (Not only... did...) và ngôn ngữ khách quan (hedging).',
      'Mô tả biểu đồ, tương quan dữ liệu và bảo vệ luận điểm học thuật ở cấp độ IELTS 7.5–8.0.',
    ],
    journeyIds: ['journey-global', 'journey-ielts', ...generatedIdsForTier('C1')],
    recommendedArticleId: 'art-ielts-urban',
  },
];

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pq-1',
    level: 'A2',
    skill: 'Grammar',
    question: 'Which is the most polite way to order tea in a London café?',
    options: [
      'Give me a hot tea now.',
      'Could I have a hot tea for takeaway, please?',
      'I wanting a hot tea.',
      'Tea for me, quick.',
    ],
    correctIndex: 1,
    explanation: '"Could I have..., please?" là cấu trúc gọi món lịch sự chuẩn A1–A2.',
  },
  {
    id: 'pq-2',
    level: 'A2',
    skill: 'Listening',
    audioText: 'Could I have a receipt for my company expenses, please?',
    question: 'Nghe câu nói và chọn từ chính xác người nói vừa yêu cầu:',
    options: ['A recipe (công thức nấu ăn)', 'A receipt (biên lai thanh toán)', 'A ticket (vé tàu)', 'A menu (thực đơn)'],
    correctIndex: 1,
    explanation: '"Receipt" phát âm là /rɪˈsiːt/ (âm p câm), nghĩa là biên lai thanh toán.',
  },
  {
    id: 'pq-3',
    level: 'B1',
    skill: 'Vocabulary',
    question: '"We are running out of time, so let\'s ___ the meeting and share the notes."',
    options: ['wrap up', 'break into', 'fall behind', 'look after'],
    correctIndex: 0,
    explanation: '"Wrap up" là phrasal verb công sở chuẩn B1 mang nghĩa kết thúc/tổng kết cuộc họp.',
  },
  {
    id: 'pq-4',
    level: 'B1',
    skill: 'Grammar',
    question: 'Choose the grammatically CORRECT sentence:',
    options: [
      'Although the flight was delayed, but we stayed calm.',
      'Despite the flight was delayed, we stayed calm.',
      'Although the flight was delayed, we stayed calm.',
      'If the flight delayed, we would stayed calm.',
    ],
    correctIndex: 2,
    explanation: 'Trong tiếng Anh, đã dùng "Although" thì tuyệt đối không dùng "but" ở mệnh đề sau.',
  },
  {
    id: 'pq-5',
    level: 'B2',
    skill: 'Vocabulary',
    question: 'Calling generative AI "a double-edged sword" means:',
    options: [
      'It is completely obsolete and useless',
      'It brings both major benefits and serious risks',
      'It is twice as fast as older computers',
      'It only works in two languages',
    ],
    correctIndex: 1,
    explanation: '"A double-edged sword" (con dao hai lưỡi) diễn tả sự vật vừa có lợi lớn vừa tiềm ẩn rủi ro.',
  },
  {
    id: 'pq-6',
    level: 'B2',
    skill: 'Listening',
    audioText: 'Her honest message about resilience resonated deeply with young audiences.',
    question: 'Nghe câu nói: Cụm "resonated deeply with" mang ý nghĩa gì?',
    options: [
      'Gây tranh cãi gay gắt với khán giả',
      'Chạm tới cảm xúc và tạo sự đồng cảm sâu sắc với khán giả',
      'Khiến khán giả cảm thấy buồn ngủ',
      'Bị khán giả phản đối kịch liệt',
    ],
    correctIndex: 1,
    explanation: '"Resonate with someone" (B2) nghĩa là tạo tiếng vang cảm xúc, chạm tới sự đồng cảm của người nghe.',
  },
  {
    id: 'pq-7',
    level: 'C1',
    skill: 'Grammar',
    question: 'Complete the C1 negative inversion: "Not only ___ congestion, but the new metro line also cut emissions."',
    options: [
      'it alleviated',
      'did it alleviate',
      'alleviated it',
      'was it alleviate',
    ],
    correctIndex: 1,
    explanation: 'Đảo ngữ C1 với "Not only" đầu câu: Not only + trợ động từ (did) + S + V nguyên mẫu!',
  },
  {
    id: 'pq-8',
    level: 'C1',
    skill: 'Vocabulary',
    question: 'Which sentence demonstrates appropriate C1 academic hedging?',
    options: [
      'Remote work destroys teamwork 100% of the time.',
      'Extended remote work may weaken informal knowledge sharing in some teams.',
      'Nobody ever learns anything when working from home.',
      'Offices are always terrible for everyone.',
    ],
    correctIndex: 1,
    explanation: 'Ngôn ngữ học thuật C1 dùng hedging ("may weaken", "in some teams") để giữ tính khách quan khoa học.',
  },
];

export const MASCOT_QUOTES = [
  '“Mỗi ngày 15 phút đều đặn đánh bại 3 tiếng học dồn vào Chủ nhật!” — Cáo Lingo 🦊',
  '“Đừng sợ sai mất Tim nhé! Não bộ nhớ từ lâu gấp đôi ngay sau một cú sập bẫy đấy!” — Cáo Lingo 🦊',
  '“Mệt rồi hả? Rẽ qua Game Arcade gỡ vài quả Bom Từ Vựng cho tỉnh ngủ nào!” — Cáo Lingo 🦊',
  '“Bí kíp BBC 6 Minute English: Đừng học từ đơn lẻ, hãy học cả cụm collocation!” — Cáo Lingo 🦊',
];
