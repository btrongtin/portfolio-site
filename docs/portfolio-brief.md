# Portfolio "Island Journey" — Brief & kế hoạch

> Tài liệu tổng hợp các quyết định đã chốt, dùng làm đầu vào cho Claude Code viết spec chi tiết.
> Mục nào đánh dấu **[CHƯA CHỐT]** là đề xuất mặc định, cần xác nhận trước khi code.
> **Các mục [CHƯA CHỐT] và mọi thay đổi sau đó được chốt tại [decisions.md](decisions.md). Nếu mâu thuẫn, `decisions.md` được ưu tiên.**

---

## 1. Mục tiêu

- Portfolio cá nhân gắn lên LinkedIn/GitHub để nhà tuyển dụng hình dung nhanh những gì Tin đã làm và thấy được thành tựu.
- Tự thiết kế, không dùng template.
- Nguyên tắc ưu tiên: **thông tin đọc được trong ~30 giây** > hiệu ứng. Hiệu ứng nhẹ, ưu tiên hiệu suất tải trang.

## 2. Concept tổng thể

> **Đổi concept ngày 2026-12-13 (D20).** Bản cũ (khung kính cố định, đường viền chạy quanh trang, xe chạy 1,5 vòng) đã bỏ.

- **Cả trang web là một hòn đảo dọc**, vẽ theo **phong cách anime, nhìn từ trên cao**, tươi sáng: trời xanh, mây trắng, biển trong. Biển bao quanh đảo (thấy ở trên, dưới, và hai bên trên desktop).
- **Chủ đề art (D33): thành phố biển Nhật kiểu Shonan** trên đảo: nhiều tòa nhà, xe đỗ, phố ven biển; không phải thị trấn nông thôn.
- Đảo chia thành các khu, mỗi khu gắn với một phần nội dung. Nền đảo **cuộn cùng nội dung**.
- Một **con đường uốn lượn** chạy từ bãi biển ở Hero xuống tới ngôi nhà ở cuối trang. Nhân vật chibi Tín lái chiếc **Kawasaki Z2 (Z750RS) đời 1973 màu đỏ** chạy trên con đường này theo tiến độ cuộn.
- Ảnh tham chiếu chỉ dùng cho vibe, màu sắc và phong cảnh; hòn đảo sẽ tự thiết kế.
- **Light mode = ban ngày, dark mode = ban đêm**: phố lên đèn, nhà sáng đèn, đèn đường vàng.

### 2.1 Bố cục

```
            biển
 ╭──────────────────────────────────╮
 │ Tín (Hero, chữ)     [tranh bãi   │  ← xe đậu trong tranh Hero
 │                      biển]  🏍   │
 │ ┌─────────────┐          ╲       │
 │ │ Hành trình  │  đường ── │  cảnh│  khu công viên
 │ └─────────────┘          ╱       │
 │ cảnh   ╱      ┌──────────────┐   │
 │       │       │ Geocomply    │   │  khu phố chợ
 │        ╲      └──────────────┘   │
 │              ... so le ...       │
 │  [nhà sáng │  ┌──────────────┐   │
 │   đèn] 🏍 ─╯  │ Liên hệ      │   │  khu nhà
 │              └──────────────┘    │
 ╰──────────────────────────────────╯
            biển
```

| Khu | Nội dung | Card |
|---|---|---|
| Bãi biển | Hero (rộng hết chiều ngang, chữ trái, tranh phải) | - |
| Công viên | Hành trình (bản đồ kiểu game) | trái |
| Phố chợ | Geocomply | phải |
| Khu vui chơi | Saola Labs | trái |
| Thành phố | Vietnam Silicon | phải |
| Công trường | Lời tựa | trái |
| Nhà | Liên hệ + ngôi nhà sáng đèn ở góc dưới trái | phải |

- Nội dung là các **card kính mờ xếp so le**. Đường chạy ở khoảng trống bên cạnh card, băng ngang qua khe giữa hai card, **không bao giờ đè lên chữ**.
- Desktop: đường chạy sát card; phía ngoài đường là vùng rộng để đặt cụm cảnh.
- Mobile: card gần full chiều ngang, đường chạy trong dải hẹp bên cạnh card. Cảnh chủ yếu hiện ở khe giữa các card.

### 2.2 Lộ trình xe

- Tiến độ: `p = scrollY / (scrollHeight − innerHeight)` (D2). `p` được ánh xạ sang **độ cao trên đường**, nên xe luôn nằm trong màn hình và trôi dần từ trên xuống dưới khung nhìn khi cuộn.
- `p = 0`: xe đậu trong tranh Hero, khoảng 58% chiều ngang, gần mép dưới Hero.
- `p = 1`: xe đậu trước cửa ngôi nhà ở góc dưới trái.

Quy tắc hành vi:
- Cuộn xuống: xe chạy tới. Cuộn lên: xe **quay đầu** chạy ngược.
- Ngừng cuộn: xe dừng, khói tắt.
- Khói ống pô phụ thuộc **tốc độ cuộn**.
- Bấm một vùng trên bản đồ Hành trình: trang tự cuộn, xe "phóng nhanh" tới nơi.
- Xe **nhìn ngang** (D23): lật trái/phải theo hướng chạy, nghiêng tối đa ±30° theo độ dốc của đường.
- Cây gần đường rung mạnh hơn khi xe chạy ngang.

### 2.3 Ngày / đêm

- Mặc định theo **giờ địa phương của người xem**: 6:00–18:00 là ngày, còn lại là đêm.
- Có nút switch trên header. Lựa chọn của user được ưu tiên và lưu lại (localStorage).
- Chạy script set theme **trước khi hydrate** để không bị nháy.
- Chỉ 2 trạng thái ngày và đêm, không có hoàng hôn.

## 3. Cấu trúc trang

| # | Section | Nội dung |
|---|---|---|
| 0 | Header (cố định) | Tên/logo, điều hướng, đổi ngôn ngữ VI/EN, nút ngày/đêm |
| 1 | Hero | Vài dòng ngắn về Tin: tên, Frontend Engineer, 4+ năm, React/Next.js/TS. CTA: **"Xem CV"** mở link Google Drive (public) ở tab mới, kèm Liên hệ, LinkedIn, GitHub |
| 2 | Hành trình (Map) | Bản đồ kiểu game, 4 vùng đất, mũi tên nét đứt theo thứ tự: dưới trái (1) → dưới phải (2) → trên phải (3) → trên trái (?) |
| 3–5 | Công ty ×3 | Mỗi công ty một section, theo thứ tự CV từ cũ đến mới |
| 6 | Lời tựa | "Continuous learner trong thời đại AI…", hiệu ứng gõ chữ + con trỏ nhấp nháy. Text thường (không dùng khung thoại), typography hợp theme |
| 7 | Liên hệ / footer | Chỉ hiển thị thông tin: email, GitHub, LinkedIn (không có form). Đích đến của slot "?" và CTA. Xe về nhà ở đây |

### 3.1 Map

- Là một **bản đồ kiểu game**: tranh hòn đảo nhỏ có 4 vùng đất (mỗi vùng mang hình ảnh của khu tương ứng trên đảo lớn), mũi tên nét đứt nối các vùng theo thứ tự thời gian. Vùng "?" phủ sương mờ. Tên và thời gian là chữ DOM, không nằm trong tranh.
- Mỗi slot có logo công ty, sau lưng là balo mở miệng, hé lộ mờ mờ các card project.
- Card mờ là **chính các card project thật được làm mờ bằng CSS**, không cần làm asset riêng.
- Desktop: hover để balo hé mở. Mobile: tap lần đầu để hé mở, nút trong đó để đi tới section.
- Slot focus được bằng bàn phím.
- Bấm slot: cuộn tới section công ty tương ứng.
- **Slot "?"** (phương án C):
  - VI: **Sẵn sàng cho chặng đường mới** · Mình đang tìm cơ hội Frontend / Fullstack tiếp theo. Cùng trò chuyện nhé! · [Liên hệ →]
  - EN: **Ready for the next leg** · Open to my next Frontend / Fullstack role. Let's talk! · [Contact me →]

### 3.2 Section công ty

> **Cách hiện đã đổi (D29):** mỗi công ty là một bảng thông báo gỗ; project là tờ giấy (ảnh, tên, một dòng impact), chi tiết nằm trong dialog.

- Mỗi section gồm: tên công ty, vai trò, thời gian, stack.
- Có 2–4 project; hiện tại dùng mock data.
- Mỗi project gồm: tên, mô tả ngắn, phần mình làm, **impact (ưu tiên có số liệu)**, stack.
  - Project public: có link xem.
  - Project private: ảnh minh họa do AI tạo, gắn nhãn *illustration*. Chỉ minh họa ở mức khái niệm, không lộ UI hay flow thật (rà NDA).
- Thứ tự công ty (từ cũ đến mới), khớp với các slot trên Map:
  1. **Geocomply** (05/2022 – 06/2024): slot dưới trái
  2. **Saola Labs** (07/2024 – 03/2025): slot dưới phải
  3. **Vietnam Silicon** (05/2025 – nay): slot trên phải
  4. **"?"**: slot trên trái

### 3.3 Đa ngôn ngữ

- Giai đoạn 1: VI + EN. Sau này thêm KO + JA.
- Dùng i18n từ đầu (ví dụ `next-intl`). **Chữ trong ảnh asset chỉ là trang trí bằng tiếng Anh (D30).**
- Font KO/JA rất nặng, cần subset khi tới giai đoạn đó.

## 4. Kiến trúc kỹ thuật

- **Stack:** Next.js (App Router, static), TypeScript, Tailwind, `next-intl`.
- **Không dùng Three.js.** Phong cách anime là ảnh 2D; render bằng các lớp ảnh + CSS là đủ.

| Lớp (từ dưới lên) | Nội dung | Kỹ thuật |
|---|---|---|
| Biển | Nền trang quanh đảo | Màu/texture CSS |
| Đảo | Texture nền từng khu, cụm cảnh mờ mép, tranh Hero, nhà, cây | Texture lặp bằng CSS `background-image` (D25); tranh qua `next/image`, tải lazy theo khu |
| Đường + đèn đường | Đường uốn lượn, đèn | SVG do code tính từ vị trí thật của card, tính lại khi kích thước đổi |
| Lớp phủ đêm + ánh đèn | Phủ tối lên đảo ban đêm; cửa sổ, đèn vẫn sáng | `opacity` (D24) |
| Xe + khói | Xe, khói, tương tác với cây | JS, chỉ `transform`/`opacity` |
| Nội dung | Card kính mờ, header | DOM chuẩn, chữ thật, SEO + a11y |

- Hiệu ứng phụ (section hiện dần khi cuộn) dùng CSS scroll-driven animations, giờ đã Baseline trên mọi trình duyệt lớn.
- Nếu sau này muốn biển gợn sóng thật: viết shader WebGL nhỏ cho riêng vùng biển, không cần cả Three.js.
- **Bắt buộc:**
  - Tôn trọng `prefers-reduced-motion`: xe nhảy thẳng tới vị trí, không có loop.
  - Dừng animation khi tab bị ẩn.
  - Có ảnh OG riêng cho preview khi dán link lên LinkedIn.
- **Ngân sách hiệu năng (D5):** LCP < 2,5s trên 4G; ảnh ban đầu ≤ ~400KB mỗi bố cục (chỉ Hero + texture khu đầu); ảnh các khu sau tải lazy.

## 5. Danh sách asset

### 5.1 Đảo (khối lượng chính, D22)

| Asset | Biến thể | Ghi chú |
|---|---|---|
| Tranh "chuẩn phong cách" | 1 | Chỉ dùng làm tham chiếu khi tạo các ảnh khác, không đưa lên trang |
| Tranh Hero bãi biển | ngày + đêm | Mép trái mờ dần vào nền; chừa chỗ cho xe đậu ở ~58% chiều ngang, gần mép dưới |
| Ngôi nhà sáng đèn | ngày + đêm | Góc dưới trái; mép mờ dần; cửa chính nhìn về phía đường |
| Tranh bản đồ Hành trình | ngày + đêm | 4 vùng đất + vùng "?" phủ sương; không có chữ |
| Cụm cảnh theo khu | ~2 cụm/khu × 6 khu, ngày + đêm | Công viên, phố chợ, khu vui chơi, thành phố, công trường, vườn nhà. Mép mờ dần |
| Texture nền lặp | 5 | Cỏ, cát, gạch lát, đường phố, đất. Ban đêm dùng lớp phủ (D24) |
| Cây tách lẻ | 3–4 loại | Có điểm xoay ở gốc, để đung đưa và rung |
| Mây | 3–5 | Trôi trên biển |
| Lớp ánh đèn đêm | theo tranh lớn | Cửa sổ, đèn; nằm trên lớp phủ đêm |

> **Không vẽ đường trong bất kỳ tranh nào** (D1, D20): đường do code vẽ.

### 5.2 Nhân vật

| Asset | Ghi chú |
|---|---|
| Chibi Tin trên Z2 đỏ, **nhìn ngang** | Một ảnh duy nhất, tách lớp: thân xe, bánh trước, bánh sau, người (+ tóc/khăn nếu có). Animation dạng cut-out bằng code |
| Khói pô | 2–3 dạng puff, hoặc vẽ bằng CSS |
| Tư thế đậu xe | Dùng chung ảnh, hoặc thêm chân chống **[CHƯA CHỐT]** |

> Soát kỹ chi tiết xe cổ (bình xăng, cụm pô 4 ống) vì AI hay vẽ sai.

### 5.3 Khác

- Logo 3 công ty, balo mở (1 asset), ảnh minh họa cho project private, icon mặt trời/mặt trăng, ảnh OG, favicon.

## 6. Spec animation

| ID | Đối tượng | Trigger | Hành vi | Reduced motion |
|---|---|---|---|---|
| A1 | Mây | Loop | Trôi ngang rất chậm (60–120s/chu kỳ), mỗi lớp một tốc độ | Đứng yên |
| A2 | Cây (idle) | Loop | Xoay ±1–2° quanh gốc, 3–5s, lệch pha giữa các cây | Đứng yên |
| A3 | Cây (xe qua) | Xe vào bán kính R | Rung ±4°, ~0,6s rồi tắt dần | Bỏ |
| A4 | Biển | Loop | Highlight dịch chuyển/nhấp nháy 4–6s | Đứng yên |
| A5 | Đèn đêm | Loop, chỉ ban đêm | Opacity 0,7–1 ngẫu nhiên, 2–4s | Sáng cố định |
| A6 | Xe: vị trí | Scroll | Di chuyển theo đường uốn lượn (tiến độ → độ cao trên đường); lật hướng khi đi ngược; nghiêng tối đa ±30° theo độ dốc | Nhảy tới vị trí, không tween |
| A7 | Xe: bánh + nhún | Khi xe di chuyển | Bánh quay tỉ lệ với quãng đường; thân nhún nhẹ | Bỏ |
| A8 | Khói pô | Vận tốc > 0 | Sinh puff, mật độ tỉ lệ vận tốc; puff phóng to + mờ dần ~0,8s | Bỏ |
| A9 | Ngày ↔ đêm | Toggle / lúc tải trang | Crossfade ~800ms (tranh lớn đổi bản, lớp phủ đêm hiện dần), đèn sáng dần | Đổi ngay |
| A10 | Lời tựa | Section vào khung nhìn | Gõ ~30–40 ký tự/s, con trỏ nhấp nháy 1s; toàn bộ text có sẵn trong DOM | Hiện full text |
| A11 | Section | Scroll (CSS scroll-driven) | Fade + trượt nhẹ khi xuất hiện | Hiện ngay |
| A12 | Vùng trên bản đồ | Hover / focus / tap | Balo hé mở, card mờ nhô lên; vùng "?" hiện tooltip | Hiện tĩnh |
| A13 | Bấm vùng trên bản đồ | Click | Smooth scroll tới section; xe chạy nhanh theo | Nhảy ngay |

## 7. Pipeline tạo asset bằng AI (ưu tiên miễn phí)

> **Đã chốt sau đợt 3 (D32, D30), thay các chỗ khác trong mục này:** Gemini (Nano Banana) là công cụ chính; ảnh được có chữ trang trí tiếng Anh theo D30; upscale bằng Real-ESRGAN. Quy trình thực tế ở [assets.md](assets.md), mục "Quy trình".
>
> **Đợt 4:** chủ dự án sẽ gửi link asset miễn phí trên các store, để dùng lại thay vì tạo mọi thứ.

Máy hiện tại: GTX 1650 4GB, chỉ dùng cho việc nhẹ.

| Bước | Công cụ | Chạy ở đâu |
|---|---|---|
| 1. Tranh chuẩn phong cách, rồi từng tranh/cụm cảnh ban ngày | Gemini (Nano Banana 2) / Qwen Chat, đưa ảnh vibe **và tranh chuẩn phong cách** làm tham chiếu | App miễn phí |
| 2. Bản đêm cho tranh lớn (giữ bố cục) | Đưa ảnh ngày vào, yêu cầu chuyển sang đêm và lên đèn | App miễn phí |
| 3. Tách lớp (mây, cây, ánh đèn) | Qwen-Image-Layered | HF Space (5 phút GPU/ngày) hoặc Kaggle |
| 4. Chibi + Z2 | Qwen-Image-Edit-2511 / Gemini, từ ảnh thật + ảnh xe | Kaggle (30 giờ GPU/tuần, T4 16GB) hoặc app |
| 5. Xóa nền | rembg / BiRefNet (MIT) | Máy local (CPU) |
| 6. Upscale | Real-ESRGAN (model anime) | Máy local |

> Prompt luôn ghi "không vẽ đường". Chữ trong ảnh theo D30: tranh cảnh được có chữ trang trí tiếng Anh; ảnh project, bản đồ, texture, cây và xe ghi "không chữ". Cụm cảnh và tranh lớn làm mờ mép (mask) khi xuất ảnh.
> Ghi chú: kiểm tra watermark hiển thị của các app; đọc điều khoản Kaggle về chạy web UI; tránh RMBG-2.0 (giấy phép phi thương mại).

## 8. Lộ trình

> **Đã thay bằng lộ trình mới trong D26** ([decisions.md](decisions.md)).

| Đợt | Việc | Kết quả |
|---|---|---|
| **1. Nền móng** (xong) | Next.js, i18n, theme, nội dung, section | Nội dung đọc được VI + EN |
| **2. Greybox đảo dọc** | Bỏ khung cũ; các khu; đường + xe chạy theo cuộn; Hero, nhà, bản đồ kiểu game bằng placeholder; cả desktop và mobile | Kiểm chứng "cảm giác" và hiệu năng trước khi làm art |
| **3. Thử art** | Tranh chuẩn phong cách, Hero, một khu hoàn chỉnh, sprite xe; ghép thử | Chốt phong cách và quy trình |
| **4. Art + ghép** | Các khu còn lại, ban đêm, hiệu ứng cây/mây/biển/đèn | Bản chạy đầy đủ |
| **5. Hoàn thiện + ra mắt** | Responsive, a11y, hiệu năng, OG image, chặn mock data, deploy, analytics | Live |

### 8.1 Ghi chú hosting

- ~~Build bằng `output: 'export'`~~. **Đã đổi (xem D7 trong [decisions.md](decisions.md))**: deploy lên host hỗ trợ Next.js, mặc định **Vercel**, dự phòng Netlify. Không dùng GitHub Pages.
- Các trang vẫn được render tĩnh lúc build (SSG). Dùng `next/image` có tối ưu ảnh, và middleware/proxy của next-intl để nhận diện ngôn ngữ.

### 8.2 Link CV

- File trên Google Drive phải đặt quyền **"Anyone with the link – Viewer"**.
- Dùng link dạng `/view`.
- Lưu link trong file cấu hình nội dung, không hard-code trong component, để sau này có thể thêm bản CV tiếng Anh/Việt riêng.

## 9. Câu hỏi còn mở

1. Có cần analytics không (ví dụ Vercel Analytics, Umami, GA)?
2. Có cần domain riêng không, hay dùng subdomain miễn phí trước?