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

- **Cả trang web là một hòn đảo** (phố, nhà, cửa hàng, công viên, bờ biển), vẽ theo **phong cách anime, nhìn từ trên cao**, tươi sáng: trời xanh, mây trắng, biển trong.
- Ảnh tham chiếu chỉ dùng cho vibe, màu sắc và phong cảnh; hòn đảo sẽ tự thiết kế.
- **Nền cố định theo màn hình** (fixed), chỉ có vùng nội dung ở giữa cuộn.
- Quanh vùng nội dung là **đường vòng ven biển** (khung viền). Nhân vật chibi Tin lái chiếc **Kawasaki Z2 (Z750RS) đời 1973 màu đỏ** chạy trên con đường này theo tiến độ cuộn.
- **Light mode = ban ngày, dark mode = ban đêm**: phố lên đèn, công viên có đèn vàng nhỏ lung linh.

### 2.1 Bố cục khung

```
┌──────────────── đường (viền) ────────────────┐
│        [Bãi biển: xe đậu lúc đầu]            │
│   ┌──────────────────────────────────────┐   │
│   │                                      │   │
│   │   Nội dung trang (cuộn)              │   │
│   │   Hero → Map → Công ty ×3 → Lời tựa  │   │
│   │   → Liên hệ                          │   │
│   │                                      │   │
│   └──────────────────────────────────────┘   │
│                       [Nhà: finish]          │
└──────────────────────────────────────────────┘
```

- Desktop: viền đường rộng khoảng 48–64px **[CHƯA CHỐT]**.
- Mobile: vẫn chạy đủ 4 cạnh, viền mỏng khoảng 24–28px, xe thu nhỏ.
- Chi tiết của tranh (phố, nhà, công viên, bãi biển) dồn ra **viền**. Vùng giữa là vùng "yên tĩnh" (đồi cỏ, vịnh, mây) vì bị nội dung che.
- Khung nội dung dạng **kính mờ bán trong suốt** để vừa đọc được chữ vừa thấy cảnh.

### 2.2 Lộ trình xe

- Xe chạy **1,5 vòng** theo **chiều kim đồng hồ**.
- Tiến độ: `p = scrollY / (scrollHeight − innerHeight)`, đã chuẩn hóa nên độ dài trang thay đổi theo ngôn ngữ vẫn đúng.

| Tiến độ cuộn | Trạng thái xe |
|---|---|
| 0% | Đậu ở bãi biển (cạnh trên, ~40% từ trái) |
| ~34% | Chạy ngang qua nhà (cạnh dưới) |
| ~66% | Quay lại ngang qua bãi biển |
| 100% | Về đậu ở nhà (cạnh dưới, ~60% từ trái) |

Quy tắc hành vi:
- Cuộn xuống: xe chạy tới. Cuộn lên: xe **quay đầu** chạy ngược.
- Ngừng cuộn: xe dừng, khói tắt.
- Khói ống pô phụ thuộc **tốc độ cuộn**.
- Bấm slot trên Map: trang tự cuộn, xe "phóng nhanh" tới nơi.
- Khi chạy trên cạnh dọc: **giữ góc nhìn ngang**, chỉ nghiêng đầu xe lên/xuống vài độ (cách 1). Không làm thêm góc nhìn trước/sau.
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
| 2 | Map (4 slot) | Bản đồ nhiệm vụ. Thứ tự: dưới trái (1) → dưới phải (2) → trên phải (3) → trên trái (?) |
| 3–5 | Công ty ×3 | Mỗi công ty một section, theo thứ tự CV từ cũ đến mới |
| 6 | Lời tựa | "Continuous learner trong thời đại AI…", hiệu ứng gõ chữ + con trỏ nhấp nháy. Text thường (không dùng khung thoại), typography hợp theme |
| 7 | Liên hệ / footer | Chỉ hiển thị thông tin: email, GitHub, LinkedIn (không có form). Đích đến của slot "?" và CTA. Xe về nhà ở đây |

### 3.1 Map

- Mỗi slot có logo công ty, sau lưng là balo mở miệng, hé lộ mờ mờ các card project.
- Card mờ là **chính các card project thật được làm mờ bằng CSS**, không cần làm asset riêng.
- Desktop: hover để balo hé mở. Mobile: tap lần đầu để hé mở, nút trong đó để đi tới section.
- Slot focus được bằng bàn phím.
- Bấm slot: cuộn tới section công ty tương ứng.
- **Slot "?"** (phương án C):
  - VI: **Sẵn sàng cho chặng đường mới** · Mình đang tìm cơ hội Frontend / Fullstack tiếp theo. Cùng trò chuyện nhé! · [Liên hệ →]
  - EN: **Ready for the next leg** · Open to my next Frontend / Fullstack role. Let's talk! · [Contact me →]

### 3.2 Section công ty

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
- Dùng i18n từ đầu (ví dụ `next-intl`). **Không có chữ nằm trong ảnh asset.**
- Font KO/JA rất nặng, cần subset khi tới giai đoạn đó.

## 4. Kiến trúc kỹ thuật

- **Stack:** Next.js (App Router, static), TypeScript, Tailwind, `next-intl`.
- **Không dùng Three.js.** Phong cách anime là ảnh 2D; render bằng các lớp ảnh + CSS là đủ.

| Lớp | Nội dung | Kỹ thuật |
|---|---|---|
| 0. Nền | Tranh đảo tĩnh, bản ngày và đêm cùng bố cục | AVIF/WebP, `<picture>` theo hướng màn hình. Bản đúng giờ tải trước, bản còn lại lazy |
| 1. Phần động | Mây, tán cây, mặt biển lấp lánh, đèn đêm | PNG tách lớp, chỉ animate `transform`/`opacity` |
| 2. Đường + xe | Xe, khói, tương tác với cây | JS + SVG path (`getPointAtLength`); path tính riêng cho từng bố cục, tính lại khi resize |
| 3. Nội dung | Các section | DOM chuẩn, chữ thật, SEO + a11y |

- Hiệu ứng phụ (section hiện dần khi cuộn) dùng CSS scroll-driven animations, giờ đã Baseline trên mọi trình duyệt lớn.
- Nếu sau này muốn biển gợn sóng thật: viết shader WebGL nhỏ cho riêng vùng biển, không cần cả Three.js.
- **Bắt buộc:**
  - Tôn trọng `prefers-reduced-motion`: xe nhảy thẳng tới vị trí, không có loop.
  - Dừng animation khi tab bị ẩn.
  - Có ảnh OG riêng cho preview khi dán link lên LinkedIn.
- **Ngân sách hiệu năng [CHƯA CHỐT: con số]:** LCP < 2,5s trên 4G; ảnh nền ban đầu ≤ ~400KB mỗi bố cục.

## 5. Danh sách asset

### 5.1 Nền đảo (khối lượng chính)

| Asset | Biến thể | Ghi chú |
|---|---|---|
| Tranh đảo nhìn từ trên cao | 2 bố cục (ngang ~16:9 khoảng 2560×1440, dọc ~9:19,5 khoảng 1170×2532) × ngày/đêm = **4 ảnh** | Đường vòng ven biển nằm sát mép; bãi biển ở cạnh trên, nhà ở cạnh dưới |
| Lớp mây | 3–5 PNG | Tách riêng để trôi |
| Tán cây đung đưa | 4–8 PNG | Tách tán khỏi thân, xác định điểm xoay ở gốc |
| Mặt biển lấp lánh | 1 lớp mask/highlight | |
| Lớp đèn đêm | 1 PNG/bố cục | Cửa sổ, đèn đường, đèn công viên |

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
| A6 | Xe: vị trí | Scroll | Di chuyển theo path 1,5 vòng; lật hướng khi đi ngược; nghiêng vài độ trên cạnh dọc | Nhảy tới vị trí, không tween |
| A7 | Xe: bánh + nhún | Khi xe di chuyển | Bánh quay tỉ lệ với quãng đường; thân nhún nhẹ | Bỏ |
| A8 | Khói pô | Vận tốc > 0 | Sinh puff, mật độ tỉ lệ vận tốc; puff phóng to + mờ dần ~0,8s | Bỏ |
| A9 | Ngày ↔ đêm | Toggle / lúc tải trang | Crossfade nền ~800ms, đèn sáng dần | Đổi ngay |
| A10 | Lời tựa | Section vào khung nhìn | Gõ ~30–40 ký tự/s, con trỏ nhấp nháy 1s; toàn bộ text có sẵn trong DOM | Hiện full text |
| A11 | Section | Scroll (CSS scroll-driven) | Fade + trượt nhẹ khi xuất hiện | Hiện ngay |
| A12 | Slot Map | Hover / focus / tap | Balo hé mở, card mờ nhô lên; slot "?" hiện tooltip | Hiện tĩnh |
| A13 | Bấm slot | Click | Smooth scroll tới section; xe chạy nhanh theo | Nhảy ngay |

## 7. Pipeline tạo asset bằng AI (ưu tiên miễn phí)

Máy hiện tại: GTX 1650 4GB, chỉ dùng cho việc nhẹ.

| Bước | Công cụ | Chạy ở đâu |
|---|---|---|
| 1. Tranh nền ban ngày | Gemini (Nano Banana 2) / Qwen Chat, đưa ảnh vibe làm tham chiếu | App miễn phí |
| 2. Tranh ban đêm (giữ bố cục) | Đưa ảnh ngày vào, yêu cầu chuyển sang đêm và lên đèn | App miễn phí |
| 3. Tách lớp (mây, cây, biển) | Qwen-Image-Layered | HF Space (5 phút GPU/ngày) hoặc Kaggle |
| 4. Chibi + Z2 | Qwen-Image-Edit-2511 / Gemini, từ ảnh thật + ảnh xe | Kaggle (30 giờ GPU/tuần, T4 16GB) hoặc app |
| 5. Xóa nền | rembg / BiRefNet (MIT) | Máy local (CPU) |
| 6. Upscale | Real-ESRGAN (model anime) | Máy local |

> Ghi chú: kiểm tra watermark hiển thị của các app; đọc điều khoản Kaggle về chạy web UI; tránh RMBG-2.0 (giấy phép phi thương mại).

## 8. Lộ trình

| Giai đoạn | Việc | Kết quả |
|---|---|---|
| **P0. Nội dung** | Viết copy hero, lời tựa, text liên hệ; mock data cho 3 công ty | Nội dung VI + EN |
| **P1. Greybox** | Dựng layout + **cơ chế xe chạy theo scroll với nền placeholder**: path 1,5 vòng, quay đầu, khói, cả 2 bố cục ngang/dọc | Kiểm chứng "cảm giác" trước khi tốn công làm art |
| **P2. Art** | Tạo tranh đảo (4 ảnh) + tách lớp + nhân vật theo pipeline mục 7 | Bộ asset hoàn chỉnh |
| **P3. Ghép** | Thay placeholder, căn path theo tranh thật, ngày/đêm, hiệu ứng cây/mây/biển/đèn | Bản chạy đầy đủ |
| **P4. Hoàn thiện** | Responsive, a11y, reduced motion, hiệu năng, OG image | Đạt ngân sách hiệu năng |
| **P5. Ra mắt** | Deploy bản miễn phí (Vercel / Netlify / GitHub Pages), kiểm tra preview LinkedIn, analytics **[CHƯA CHỐT]** | Live |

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