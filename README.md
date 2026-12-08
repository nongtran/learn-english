# LingoQuest — English Learning Journey Platform (A1 → C1)

Website học tiếng Anh đa trình độ (**A1 → C1**) xây dựng bằng **Next.js (Static Export)**, **TypeScript**, và **Tailwind CSS**, lấy cảm hứng nội dung từ **BBC Learning English** (*6 Minute English*, *The English We Speak*, *English at Work*, *Lingohack*), **British Council**, **Oxford 3000/5000**, **Cambridge English**, và **VOA Learning English**.

## Tính năng nổi bật

- **Bản đồ Journey theo Chủ đề (6 Worlds, A1 → C1)**:
  1. *Morning in London* (A1–A2) — Giao tiếp buổi sáng, gọi cà phê & lịch sự kiểu Anh
  2. *The Global Workplace* (B1) — Họp nhóm, email công việc & phrasal verbs công sở
  3. *World Explorer & Travel* (A2–B1) — Sân bay, hải quan, lịch trình du lịch
  4. *6-Minute English: Tech & AI* (B2) — Công nghệ, đột phá AI & đạo đức số
  5. *The English We Speak* (B2–C1) — Thành ngữ sống động như người bản xứ
  6. *News & Global Issues* (C1) — Báo chí quốc tế, biến đổi khí hậu & diễn ngôn học thuật
- **5 Chế độ Mini-game Gây nghiện trong mỗi Journey**:
  - **Flashcard Forge**: Thẻ lật có IPA, phát âm UK/US, ví dụ, mẹo dùng từ + Mini-game Ghép thẻ.
  - **Listening & Dictation Lab**: Luyện nghe chuẩn giọng UK/US (tốc độ 1.0x & 0.75x) bằng Web Speech API.
  - **Sentence Builder**: Ghép mảnh câu hoàn chỉnh kèm giải thích ngữ pháp tức thì.
  - **Speed Quiz**: Đấu trí đếm ngược 18 giây + Nhân điểm Combo Streak (`x2`, `x3`, `x4`).
  - **Boss Challenge**: Đánh trùm cuối Journey với thanh máu Boss HP + Luyện phát âm bằng `SpeechRecognition` (có chế độ nghe thay thế nếu không tiện mở mic).
- **Hệ thống Giữ chân & Ôn tập Thông minh**:
  - **Leitner SRS (Box 1 → 5)** tự động lưu từ vựng đã học và nhắc ôn đúng chu kỳ.
  - **XP, Daily Streak, Hearts (Tim), Gems, Nhiệm vụ hằng ngày, Huy hiệu & Bảng xếp hạng League**.
  - **Hiệu ứng âm thanh Web Audio API** mượt mà, hỗ trợ **Dark Mode**.
- **Thư viện Chuẩn Quốc tế**: Bài đọc kiểu *6 Minute English* (nghe đọc cả bài + chạm từ vựng + quiz), *The English We Speak* (thành ngữ + hội thoại), và *Ngữ pháp trọng tâm* (kèm cảnh báo lỗi người Việt hay mắc).

## Chạy Local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Build & Deploy (Static Export)

Dự án đã cấu hình sẵn `output: 'export'` trong `next.config.mjs`, xuất toàn bộ website tĩnh ra thư mục `out/`.

### 1. Deploy lên Vercel
- Push code lên GitHub và import repo vào [Vercel](https://vercel.com) — tự động nhận diện Next.js và deploy trong 1 phút.

### 2. Deploy lên Cloudflare Pages
- Connect repo trên Cloudflare Pages:
  - **Build command**: `npm run build`
  - **Build output directory**: `out`

### 3. Deploy lên GitHub Pages
- Workflow `.github/workflows/deploy-pages.yml` đã được cấu hình sẵn.
- Trên GitHub repo → **Settings → Pages → Source: GitHub Actions**, sau đó push lên nhánh `main` là tự động publish!
