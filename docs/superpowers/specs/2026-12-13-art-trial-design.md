# Đợt 3: Thử art (bảng thông báo project, Hero, khu phố chợ, xe)

- **Ngày:** 2026-12-13
- **Trạng thái:** đã duyệt (2026-12-13); chỉnh ngày 2026-12-14: phong cách thành phố biển (D33), đổi §6.2, §6.6, §7.5, §9
- **Thuộc lộ trình:** đợt 3 trong D26 ([decisions.md](../../decisions.md))
- **Nhánh:** `feat/island-art-trial`
- **Tài liệu liên quan:** [CLAUDE.md](../../../CLAUDE.md), [decisions.md](../../decisions.md) (D1, D5, D20–D28), [portfolio-brief.md](../../portfolio-brief.md) mục 3.2, 5, 6, 7, [design.md](../../design.md), [assets.md](../../assets.md), [performance-a11y.md](../../performance-a11y.md), spec đợt 2 [2026-12-13-vertical-island-greybox-design.md](2026-12-13-vertical-island-greybox-design.md). Nếu spec này mâu thuẫn với `decisions.md` hay CLAUDE.md mà không nằm trong mục 13 (các quyết định mới), báo chủ dự án trước khi làm.
- **Mockup đã duyệt:** `.superpowers/brainstorm/5470-1797173621/content/` (gitignored, chỉ có trên máy chủ dự án): `project-shapes-v2.html` (bảng thông báo, phương án A), `board-placement.html` (phương án 2), `project-dialog.html` (phương án B). Spec tự đứng được, không cần mockup để làm.

---

## 1. Mục đích

Đợt 3 có hai phần, làm theo thứ tự:

- **Phần A, card project dạng bảng thông báo.** Card công ty đang bày hết chữ của 3 project nên cao khoảng 2400px, làm trang dài và loãng. Đổi thành: mỗi công ty là một **bảng thông báo gỗ đứng trên đảo**; mỗi project là một tờ giấy ghim trên bảng, chỉ hiện ảnh minh họa, tên và một dòng impact; bấm vào thì mở **dialog** chi tiết.
- **Phần B, thử art.** Làm art thật cho một lát cắt của trang (tranh chuẩn phong cách, Hero, khu phố chợ, sprite xe, ban đêm ở mức vừa đủ), ghép vào trang và chấm theo tiêu chí đo được. Mục tiêu là **chốt phong cách và quy trình**, chưa làm hàng loạt. Nếu ghép thử lộ kiểu "sticker dán lên nền" thì dừng lại chỉnh quy trình (mục 9.3).

Phần A làm trước vì nó đổi chiều cao card công ty, kéo theo kích thước vùng cụm cảnh mà phần B cần.

## 2. Mục tiêu / Không làm / Không được xảy ra

**Mục tiêu**
- Ba card công ty thành bảng thông báo; project là tờ giấy có hiệu ứng phất phơ khi hover; dialog chi tiết hai cột có Trước/Tiếp.
- Bỏ nhãn khu (chip "Chặng 1: Phố chợ"…) ở mọi card.
- Đo lại vùng cụm cảnh sau phần A, cập nhật `docs/assets.md`.
- Có quy trình tạo và xử lý ảnh lặp lại được: prompt, tên file, script hậu kỳ, nơi lưu, cách kiểm tra.
- Art thật cho: tranh chuẩn phong cách (không lên trang), Hero (ngày + đêm), khu phố mua sắm `market` (texture lát vỉa hè, 1 cụm cảnh ngày + đêm, 2 loại cây, 1 tòa nhà nhỏ), 3 ảnh minh họa project của Geocomply, sprite chibi trên Z2 tách lớp.
- Ban đêm vừa đủ (mục 7.7).
- Đo Lighthouse và FPS trước và sau, ghi vào `docs/performance-a11y.md`.
- Thêm e2e cho việc loop CSS dừng khi tab ẩn.

**Không làm trong đợt này**
- Art cho các khu khác (bãi biển ngoài tranh Hero, công viên, khu vui chơi, thành phố, công trường, nhà), tranh bản đồ, ngôi nhà, mây, 6 ảnh minh họa project của Saola Labs và Vietnam Silicon: đợt 4.
- Crossfade ngày/đêm A9, đèn nhấp nháy theo lớp ánh đèn, bánh xe quay và thân nhún A7, tóc phất theo gió, mây A1, biển A4: đợt 4. Đợt này đổi theme vẫn là đổi ngay.
- Lỗi xe tới chậm khi mở link có hash, tối ưu JS (lucide, next-intl phía client): đợt 5.
- Cơ chế chặn mock data (D9), analytics, OG image, favicon: đợt 5.
- Không sửa nội dung project (copy trong `companies.ts`) ngoài cấu trúc dữ liệu ảnh minh họa.
- Không thêm thư viện runtime mới. Chỉ được thêm `sharp` làm devDependency (mục 7.4) và component `dialog` của shadcn (mục 5.3).

**Không được xảy ra** (dù chạy được vẫn coi là hỏng)
- Đường vẽ sẵn trong bất kỳ tranh nào (D1).
- Chữ trong ảnh sai luật mục 6.3: chữ không phải tiếng Anh, chữ méo hoặc vô nghĩa, tên thương hiệu thật, chữ trong ảnh minh họa project.
- Watermark hiển thị trong ảnh đưa lên trang.
- Ảnh cá nhân của chủ dự án bị gửi lên bất kỳ dịch vụ nào. Chibi tạo từ mô tả (mục 6.5).
- Đường đè lên bảng thông báo (kể cả mái, chân), lên card hay chữ.
- Chữ trên giấy, trên card, trên Hero không đạt tương phản AA ở ngày hoặc đêm.
- LCP ≥ 2,5s, CLS ≥ 0,1, ảnh tải ban đầu > 400KB ở một bố cục.
- Animate thuộc tính khác `transform`/`opacity`. Lắc khi bật giảm chuyển động.
- Màu hex hay giá trị tùy ý trong component (luật CLAUDE.md).
- Dùng dấu chấm giữa (U+00B7) để nối chữ (D28).

## 3. Ràng buộc

- Mọi luật trong CLAUDE.md, trừ luật "không có chữ trong ảnh" được thay bằng mục 6.3 (D30).
- Trang vẫn render tĩnh lúc build. Lớp đường/xe/trang trí vẫn là client component duy nhất của đảo; phần A thêm một client component cho bảng project (mục 5.3).
- Dùng skill `hallmark` khi làm UI (D17), trong khuôn khổ các luật.
- Trước khi viết config hay dùng API của Next.js (`next/image`), Base UI Dialog, shadcn CLI, `sharp`: tra docs hiện hành (Context7). Phiên bản đang cài: `next` 16.5.1, `@base-ui/react` 1.9.x, `shadcn` 4.24.x, `sharp` 0.35.6 (đang là phụ thuộc gián tiếp của Next).
- Máy: Windows 11, Node 24, Python 3.12 (bản Microsoft Store) có `numpy` và `onnxruntime` (CPU); chưa có Pillow, ImageMagick, cwebp. GPU GTX 1650 4GB không cần dùng. **Ổ C chỉ còn khoảng 11GB:** model và venv đặt ở ổ D.

## 4. Các phương án đã cân nhắc

| Câu hỏi | Phương án | Chọn | Lý do |
|---|---|---|---|
| Mặt card project hiện gì | Chỉ ảnh / Ảnh + tên / Ảnh + tên + một dòng impact | **Ảnh + tên + impact** | Nhà tuyển dụng lướt qua vẫn thấy kết quả trong ~30 giây; card chỉ cao thêm hai dòng |
| Hình dạng card project | Polaroid trên dây phơi / Bưu thiếp có tem / Thẻ vật phẩm game / Bảng thông báo / Biển gỗ treo xích / Sổ tay phượt | **Bảng thông báo** | Chủ dự án chọn: hợp chủ đề đi phượt trên đảo. Ba kiểu đầu chưa hợp theme; biển gỗ khó đạt tương phản chữ |
| Đặt bảng | Bảng nằm trong card kính / Cả card công ty là tấm bảng đứng trên đảo | **Cả card là tấm bảng** | Là vật thật bên đường nên ít "sticker" hơn; bỏ `backdrop-filter` trên ba card dài nhất (FPS desktop có blur ~42, không blur ~55); chữ trên giấy đục dễ đạt AA |
| Dialog | Tờ giấy dọc / Tờ giấy ngang hai cột | **Ngang hai cột**, giữ Trước/Tiếp | Thấy hết một project không phải cuộn trên desktop |
| Khu thử art | Phố chợ / Công viên / Nhà | **Phố chợ** | Thử được bảng thông báo đứng trên nền thật cùng cụm cảnh; ba khu công ty theo cùng mẫu |
| Góc nhìn tranh | Thẳng từ trên xuống / Chéo từ trên cao ~45° | **Chéo ~45°** | Khớp xe nhìn ngang (D23) và bảng có chân; giữ được mặt tiền, hoa, bóng nắng của ảnh mẫu |
| Chibi | Từ ảnh thật / Từ mô tả | **Từ mô tả** | Ở cỡ 72px không nhận ra nét mặt; không gửi ảnh cá nhân ra ngoài |
| Ban đêm | Chưa làm / Vừa đủ / Đầy đủ + crossfade | **Vừa đủ** | Kiểm được cả quy trình D24 với ít ảnh nhất |
| Công cụ tạo ảnh | App Gemini + hậu kỳ bằng script / Tự chạy model mở trên Kaggle, HF Space / Mua asset, thuê vẽ | **Gemini + script** | Ít setup; Qwen-Image có giấy phép trọng số hạn chế thương mại và không rõ điều khoản của bản chat; mua/thuê khó đồng bộ phong cách |
| Mờ mép cụm cảnh, Hero | CSS `mask-image` trên ảnh đục / Mờ mép nằm sẵn trong ảnh có alpha | **CSS mask** | Một ảnh dùng cho nhiều kích thước vùng; chỉnh độ mờ không phải xuất lại; AVIF không alpha nhẹ hơn |
| JS 178KB > ngân sách 100KB | Sửa ngân sách, tối ưu ở đợt 5 / Sửa và tối ưu ngay / Giữ 100KB | **Sửa, tối ưu đợt 5** | Riêng framework Next App Router đã ~160KB gzip |

## 5. Phần A: bảng thông báo và dialog project

### 5.1 Bảng thông báo (card công ty)

Thay `IslandCard` cho ba khu công ty bằng component mới (gợi ý `NoticeBoard` trong `src/components/island/notice-board.tsx`). Hành trình, Lời tựa, Liên hệ **giữ** `IslandCard` kính mờ.

```
        ┌───────── mái ngói (CSS) ─────────┐
   ┌──────────────── khung gỗ ────────────────┐
   │  ● tờ giấy lớn ●                         │
   │  Geocomply  (h2)                         │
   │  Vai trò, thời gian, stack               │
   │                                          │
   │    ●             ●             ●         │
   │  [ảnh 4:3]     [ảnh 4:3]     [ảnh 4:3]   │
   │  Tên           Tên           Tên         │
   │  impact        impact        impact      │
   └──────────────────────────────────────────┘
         ║                          ║   ← hai chân
       ░░░░░░░░ bóng đổ trên nền ░░░░░░░░
```

- Phần tử gốc giữ `data-route="card"` và `data-side` như `IslandCard`, bao **cả mái, khung, chân và bóng**, để đường không đè lên phần nào của bảng. Kích thước và vị trí so le như `IslandCard` (desktop `min(44rem, 58%)`, mobile chừa `--road-gutter`).
- **Không** dùng `backdrop-filter`. Nền gỗ, mái, đinh, giấy, bóng đều vẽ bằng CSS (gradient, `box-shadow`, `clip-path`), không dùng ảnh. Hình dạng tham khảo: mockup `project-shapes-v2.html` phương án A và `board-placement.html` phương án 2.
- **Tờ giấy lớn** ở đầu bảng: chứa nội dung `CompanySection` hiện có (h2 tên công ty, `dl` vai trò, thời gian, stack). Hai đinh ở hai góc trên. Nghiêng tĩnh rất nhẹ (khoảng −0,6°).
- **Danh sách project:** `<ul>` có nhãn (giữ `t("projects")`, có thể `sr-only`), mỗi `<li>` là một tờ giấy (mục 5.2).
- Số cột theo **độ rộng của bảng** (container query, không theo viewport): 3 cột khi bảng ≥ 36rem, 2 cột khi ≥ 26rem, còn lại 1 cột. Desktop thường 3 cột, mobile 1 cột.
- Mỗi tờ giấy nghiêng tĩnh khác nhau trong khoảng ±2,5° (theo thứ tự, ví dụ −2,5°, 1,8°, −1°).
- **Token mới** (ngày/đêm): `--board-wood`, `--board-wood-edge`, `--board-roof`, `--board-leg`, `--paper`, `--paper-foreground`, `--paper-muted`, `--pin`, `--ground-shadow`. Ban đêm chỉ đổi giá trị token (gỗ tối hơn, giấy hơi ngả ấm). Chữ trên `--paper` đạt **AA 4.5:1** cả ngày lẫn đêm; ghi giá trị vào `docs/design.md`.
- Mờ dần/hiện dần khi cuộn (A11) không thuộc đợt này.

### 5.2 Tờ giấy project

- Mỗi tờ là một `<button type="button">` mở dialog của project đó. Tên truy cập của nút là tên project (h3 nằm trong nút hoặc `aria-labelledby`). Thứ tự Tab theo thứ tự project.
- Nội dung nhìn thấy: ảnh minh họa 4:3 (có nhãn nhỏ "Ảnh minh họa" / "Illustration" ở góc, chữ DOM), tên project, **một dòng impact** (`project.impact[locale]`, cho phép xuống tối đa 5 dòng rồi cắt bằng `line-clamp`; chủ dự án đổi 2026-12-14).
- Ảnh trong tờ giấy là trang trí: `alt=""` (tên project đã là tên nút).
- Một đinh đỏ ở giữa mép trên (CSS).
- **Hiệu ứng phất phơ (hover):** chỉ khi `@media (hover: hover) and (pointer: fine)`. Xoay quanh điểm ở đinh (`transform-origin: 50% 4px`): `0° → 4,5° → −3,5° → 2° → −0,8° → 0°`, thời lượng token mới `--duration-wobble: 1100ms`, easing `cubic-bezier(0.3, 0.6, 0.4, 1)`. Góc nghiêng tĩnh đặt ở phần tử bọc ngoài, animation chạy ở phần tử bên trong, để không ghi đè nhau. Chỉ `transform`.
- Focus bằng bàn phím: vòng focus `--ring` rõ, không lắc.
- `prefers-reduced-motion: reduce`: không lắc, hover chỉ đổi bóng/viền.
- Thiết bị cảm ứng: chạm là mở dialog luôn.

### 5.3 Dialog chi tiết

- Thêm component bằng `npx shadcn@latest add dialog` (bản Base UI, tra docs shadcn hiện hành cho đúng lệnh). Không viết tay dialog.
- **Một dialog cho mỗi bảng**, điều khiển bằng state (`open` + chỉ số project đang xem). Đây là client component mới (gợi ý `ProjectBoard` trong `src/components/sections/project-board.tsx`); phần tờ giấy lớn và dữ liệu vẫn render ở server.
- **Bố cục:** hình tờ giấy ngang, đinh ở giữa mép trên, nút đóng ✕ góc trên phải.
  - Desktop (dialog rộng ≥ 40rem): hai cột, ảnh 4:3 trái, chữ phải.
  - Hẹp hơn: một cột, gần full màn hình, cuộn bên trong.
- **Thứ tự chữ:** dòng công ty và thời gian (`Geocomply, 05/2022 – 06/2024`, dùng `formatPeriod`), tên project (tiêu đề dialog), **Kết quả** (khối nhấn mạnh, viền trái `--primary`), mô tả (`summary`), **Phần mình làm** (`contribution`), stack (chip).
- Ảnh trong dialog có nhãn "Ảnh minh họa" như trên tờ giấy, `alt=""`.
- **Trước/Tiếp:** chân dialog có "← Trước", "1 / 3", "Tiếp →". Chỉ trong các project cùng công ty, không vòng lại; ở đầu/cuối thì nút tương ứng `disabled`. Đổi project không đóng dialog, focus giữ trên nút vừa bấm (nếu nút đó bị disabled thì chuyển sang nút còn lại).
- **Đóng:** nút ✕, phím Esc, bấm ra ngoài. Sau khi đóng, focus về **tờ giấy của project đang hiện** trong dialog (có thể khác tờ đã bấm mở).
- **Hiệu ứng mở/đóng:** popup `scale(0.96) → 1` và `opacity 0 → 1`, nền tối `opacity`, `--duration-base` (250ms). Giảm chuyển động: không hiệu ứng.
- **HTML tĩnh:** ưu tiên chi tiết project có sẵn trong HTML lúc build (ví dụ `keepMounted` trên `Dialog.Portal` nếu Base UI render được portal ở server). Nếu không làm được mà không hack, chấp nhận chi tiết chỉ vào DOM khi mở và ghi lại lý do trong `decisions.md`.
- Axe không có vi phạm khi dialog mở, ở ngày và đêm.

### 5.4 Bỏ nhãn khu

- Xóa prop `label` khỏi `IslandCard`, bỏ chỗ truyền `zones(...)` trong `src/app/[locale]/page.tsx`, xóa nhóm key `zones` trong `messages/vi.json` và `messages/en.json`.
- Sửa e2e đang dùng `vi.zones.market` (`e2e/island.spec.ts`) để nhận diện card bằng cách khác (ví dụ heading).

### 5.5 Dữ liệu ảnh minh họa

- `PrivateProject.illustration` đổi thành bắt buộc có trường ảnh dùng được với `next/image` (khuyến nghị `StaticImageData` từ static import). `alt` bỏ hoặc giữ, tùy người làm, vì ảnh là trang trí.
- 3 project của Geocomply dùng ảnh thật của đợt này (mục 6.6). 6 project còn lại chưa có ảnh: tờ giấy hiện **khối placeholder** 4:3 bằng CSS (nền token, họa tiết đơn giản), vẫn có nhãn "Ảnh minh họa". Kiểu dữ liệu cho phép thiếu ảnh (ví dụ `illustration?: …`), component tự rẽ sang placeholder.

### 5.6 i18n

Thêm vào cả hai file messages (VI / EN):

| Key | VI | EN |
|---|---|---|
| `project.open` | Xem chi tiết {name} | See details of {name} |
| `project.previous` | Trước | Previous |
| `project.next` | Tiếp | Next |
| `project.position` | {current} / {total} | {current} / {total} |
| `project.close` | Đóng | Close |

- `project.open` chỉ dùng làm chữ `sr-only` bổ sung nếu cần; tên nút vẫn bắt đầu bằng tên project.
- Key sẵn có giữ nguyên: `project.illustration`, `project.contribution`, `project.impact`, `company.*`. Test "hai file messages cùng bộ key" phải pass.

### 5.7 Đo lại vùng cụm cảnh

Sau khi xong 5.1–5.6: đo lại bảng "Kích thước vùng cụm cảnh" trong `docs/assets.md` (1280, 1440, 1920; `/vi`; viewport cao 900) bằng cách cũ của đợt 2. Ước tính khu công ty còn khoảng 500 đến 700px chiều cao, tức vùng dọc từ khoảng 1:2 (1280) tới gần 1:1 (1920). Đợt 3 chỉ dùng **một** cụm cảnh cho vùng này (mục 7.5). Nếu đo ra vùng cao hơn 1100px ở bất kỳ độ rộng nào thì dừng và báo chủ dự án trước khi tạo ảnh cụm cảnh.

## 6. Phần B: phong cách và luật ảnh

### 6.1 Chia việc

| Ai | Làm gì |
|---|---|
| **Chủ dự án** | Tạo ảnh trong app Gemini (Nano Banana) theo prompt mục 6.6, chọn bản ưng nhất, lưu vào `local/art/raw/` đúng tên file. Tắt watermark hiển thị trong cài đặt Gemini (Settings, Media Watermark) trước khi tạo. Duyệt kết quả theo tiêu chí mục 9 |
| **Người làm (model implement)** | Viết và chạy script hậu kỳ (xóa nền, cắt, ghép texture liền mạch, tách lớp ánh đèn, nén), ghép vào code, đo, chụp ảnh màn hình để chủ dự án duyệt, cập nhật tài liệu |

Mọi bước cần ảnh mới, plan phải ghi rõ **"chờ chủ dự án tạo ảnh"** kèm tên file cần có. Người làm không tự tạo ảnh bằng dịch vụ khác.

Nếu Gemini không tạo được ảnh đạt sau 5 lần thử cho một mục, chủ dự án có thể thử Qwen Chat **sau khi** tự đọc điều khoản của Qwen; ghi công cụ thực dùng vào `docs/assets.md`.

### 6.2 Phong cách chung

Lấy từ hai ảnh mẫu `local/vibe-1.jpg`, `local/vibe-2.jpg` (gitignored), chỉ lấy màu, ánh sáng, mood và chất phố, **không** lấy bố cục hay góc nhìn.

**Chủ đề (D33): thành phố biển Nhật, kiểu vùng Shonan**, không phải thị trấn nông thôn. Trang vẫn là một hòn đảo (D20); trên đảo là phố thị ven biển. Áp dụng cho mọi khu, cả các khu làm ở đợt 4.

- Anime nền vẽ tay, trong sáng, tươi: trời xanh cobalt đậm, mây tích trắng lớn, lá xanh vàng tươi, điểm hồng (cẩm tú cầu, anh đào), tường kem và trắng, điểm gỗ ấm.
- **Chất thành phố:** nhà 3 đến 5 tầng, mái bằng có điều hòa và bồn nước, ban công, mặt tiền cửa hàng ở tầng trệt, máy bán nước, cột điện và dây điện, lan can, bờ kè và lối đi dạo ven biển, cửa hàng ván lướt.
- **Xe đỗ:** ô tô cỡ nhỏ, xe tay ga, xe đạp, xe giao hàng, đỗ ở sân trước hay ô đỗ, màu dịu (trắng, xanh nhạt, bạc hà, kem). Không có mô tô và không có xe màu đỏ, để không tranh chỗ với xe của Tín. Không thương hiệu, không logo.
- Nắng hè gắt, **nguồn sáng từ trên-trái**, bóng lá lốm đốm (komorebi) trên mặt đất, bóng đổ xanh tím lạnh, không bao giờ đen.
- Nét sạch, chi tiết vừa phải. Phố thị dễ thành nhiễu sau card (cụm cảnh chỉ rộng 324–631px): ưu tiên ít khối nhà lớn, dây điện thưa, đồ vật nhỏ tiết chế.
- **Góc nhìn chéo từ trên cao khoảng 45°**: thấy cả mái và mặt tiền nhà, cây có thân và tán. Riêng xe của Tín nhìn ngang (D23), texture nhìn gần như thẳng từ trên xuống.
- Không người. **Không đường cho xe chạy** trong mọi tranh cảnh (D1): không lòng đường, làn xe, vạch kẻ, vạch qua đường, không đường ray lộ ra, không xe đang chạy.

### 6.3 Luật chữ trong ảnh (thay luật cũ, D30)

- Chữ trong ảnh **chỉ để trang trí cảnh** (biển cửa hàng, máy bán nước): **tiếng Anh**, từ ngắn, viết đúng chính tả và có nghĩa (BAKERY, FLOWERS, CAFE, FRUIT, DRINKS, SURF…).
- Không đưa thông tin nội dung vào ảnh (tên công ty, tên project, tên Tín, số liệu); nội dung vẫn là chữ DOM qua `next-intl`.
- Không tên thương hiệu thật, không logo. Xe không có chữ hay logo trên thân.
- **Không có chữ** trong: ảnh minh họa project (NDA: dễ trông như UI thật), tranh bản đồ (đợt 4), texture, cây, sprite xe.
- Bản đêm giữ đúng chữ của bản ngày.

### 6.4 Watermark và giấy phép

- Gemini (D34): ở Việt Nam, gói free không tắt được watermark hiển thị (chỉ AI Ultra có mục Media Watermark). Mọi ảnh lên trang được tạo với lề thừa rồi **cắt 15% mép phải và 15% mép dưới** (giữ 85% từ góc trên trái, giữ nguyên tỉ lệ khung) trước mọi bước hậu kỳ khác. Cặp ngày/đêm và các lớp xe cắt giống hệt nhau. `style-ref` không lên trang nên không cần cắt. Footer ghi "Tranh minh họa được tạo bằng AI (Gemini)" (VI) và "Illustrations generated with AI (Gemini)" (EN). Watermark ẩn SynthID và metadata C2PA luôn có, chấp nhận được; không cần xóa.
- Ngoại lệ (D38): cụm cảnh A chỉ cắt mép dưới (giữ 864×979), ngày và đêm như nhau, vì dấu nằm sát đáy còn cắt mép phải sẽ mất nội dung.
- Real-ESRGAN (upscale, brief mục 7 bước 6): giấy phép BSD-3-Clause. Dùng bản `realesrgan-ncnn-vulkan` (chạy GPU qua Vulkan, được trên GTX 1650) với model anime (`realesrgan-x4plus-anime`). Tải về ổ D, ngoài repo.
- BiRefNet: giấy phép MIT. Dùng file ONNX chính thức `BiRefNet-general-epoch_244.onnx` (bản phát hành v1 trên GitHub của BiRefNet, hoặc bản sao MIT `moonbox-dev/BiRefNet-ONNX` trên Hugging Face). **Không** dùng RMBG-2.0 (phi thương mại).
- `sharp`: Apache-2.0.
- Ghi vào cột Nguồn và Giấy phép của `docs/assets.md` cho từng ảnh: "Gemini (Nano Banana), chủ dự án tạo ngày …, điều khoản Gemini Apps; có SynthID", và công cụ hậu kỳ đã dùng.

### 6.5 Mô tả chibi (không dùng ảnh thật)

- Tóc đen dài ngang vai, mái rẽ hai bên (curtain bangs), lòi ra dưới mũ.
- Kính gọng oval dẹt (không tròn), màu xanh rêu.
- Mũ bảo hiểm 3/4 hở mặt, màu vàng.
- Áo thun trắng, quần jean xanh, giày da đen.
- Tỉ lệ chibi: đầu khoảng 1/3 chiều cao người.
- Xe: Kawasaki Z2 (Z750RS) đời 1973 màu đỏ: bình xăng giọt nước đỏ kẹo có sọc mảnh, đèn pha tròn, yên phẳng dài, bánh căm, cụm pô 4 ống crôm (nhìn ngang thấy 2 ống bên phía mình nhìn). Không chữ, không logo trên xe.
- Chủ dự án có thể đính kèm một ảnh Z2 nhìn ngang (ảnh xe, không có người) làm tham chiếu khi tạo; ảnh đó không đăng lên trang.

### 6.6 Danh sách ảnh và prompt

Mọi prompt của ảnh lên trang (S1 đến S11, trừ prompt chuyển đêm và tách lớp) thêm câu cuối: `Leave a wide empty margin: nothing important in the right 18% or the bottom 18% of the image.` (vì sẽ cắt góc, mục 6.4). Riêng S1, S4, S6 đã ghi vùng cụ thể trong prompt nên không thêm.

Prompt viết bằng tiếng Anh để Gemini hiểu tốt nhất. Mọi prompt cảnh (trừ S0) đính kèm **tranh chuẩn phong cách** `style-ref` làm tham chiếu đầu tiên. Gemini không xuất nền trong suốt, nên vật cần tách nền được tạo trên **nền phẳng một màu** rồi xóa nền bằng BiRefNet.

**Khối phong cách chung** (chèn vào cuối mọi prompt cảnh, ghi là `[STYLE]`):

```
Bright, clean anime background art with a hand-painted look and soft cel shading.
A lively Japanese seaside city in the Shonan coast style: a modern coastal city,
not a countryside village. Mid-rise buildings of three to five floors with flat
roofs, rooftop air conditioners and water tanks, balconies, shopfronts on the
ground floor, vending machines, a few utility poles with sparse overhead wires,
white guard rails, palm trees.
Saturated cobalt-blue summer sky with large white cumulus clouds, fresh yellow-green
foliage, pink hydrangea and cherry-blossom accents, cream and white walls, some warm
wood.
Strong summer sunlight from the upper left, dappled leaf shadows on the ground,
cool blue-violet shadows (never black). Clean edges, moderate detail, a few large
readable shapes, uncluttered.
Vivid, highly saturated colours with strong light and shadow contrast, like a hot
midsummer noon; no haze, no washed-out or pastel tones.
High-angle three-quarter view from about 45 degrees above, showing both roofs and
building fronts.
Vehicles are welcome only when parked on paved forecourts or parking spaces: small
cars, scooters, bicycles, a delivery van, in soft colours (white, pale blue, mint,
cream). No motorcycles, no red vehicles, no moving vehicles.
No people. No drivable roads, no street lanes, no road markings, no crosswalks, no
visible rail tracks.
Any visible text must be short, correctly spelled English words on signs
(for example BAKERY, FLOWERS, CAFE, SURF). No Japanese or other non-English
characters, no brand names, no logos, no watermark.
```

| ID | File trong `local/art/raw/` | Tỉ lệ khi tạo | Đính kèm | Ghi chú |
|---|---|---|---|---|
| S0 | `style-ref.png` | 1:1 | `vibe-1.jpg`, `vibe-2.jpg` | Không lên trang. Chủ dự án tạo 3–4 bản, chọn 1 |
| S1 | `hero-day.png` | 16:9 | style-ref | |
| S2 | `hero-night.png` | giữ nguyên | hero-day | Chuyển đêm từ S1 |
| S3 | `market-tiles.png` | 1:1 | style-ref | Texture |
| S4 | `market-vignette-a-day.png` | 3:4 (dọc) | style-ref | Cụm cảnh A: dãy phố mua sắm |
| S5 | `market-vignette-a-night.png` | giữ nguyên | vignette-a-day | Chuyển đêm từ S4 |
| S6 | (không làm ở đợt 3) | | | Cụm cảnh B, prompt giữ lại cho đợt 4 |
| S7 | `tree-round.png`, `tree-blossom.png` | 1:1 | style-ref | Mỗi loại một ảnh |
| S8 | `shop-building.png` | 1:1 | style-ref | Tòa nhà cửa hàng nhỏ, thay "nhà nhỏ" placeholder ở khu `market` |
| S9 | `bike-full.png` | 4:3 | style-ref (+ ảnh Z2 nếu có) | Sprite gốc |
| S10 | `bike-no-rider.png`, `bike-rider.png`, `bike-no-wheels.png`, `bike-rider-no-hair.png` | giữ nguyên | bike-full | Sửa từ S9 để tách lớp |
| S11 | `project-transaction-map.png`, `project-onboarding-sdk.png`, `project-anti-fraud-detections.png` | 4:3 | style-ref | Không chữ |

S11 không làm ở đợt 3: project giữ placeholder, sau này dùng ảnh chụp giao diện mock (D41).

**Style lưu sẵn trong Gemini (gọi bằng `@tên`).** Phần "Nguyên tắc" chỉ tả **nét vẽ**, không tả nội dung cảnh, góc nhìn hay giờ trong ngày (những thứ đó nằm trong từng prompt), vì nội dung cảnh sẽ lẫn vào texture, cây, xe và ảnh project:

```
Hand-painted anime background art with vivid, punchy colour like a hot midsummer
noon. High saturation and strong contrast between sunlit areas and shadows. Soft
cel shading combined with gentle painterly gradients, thin clean outlines in darker
tones of each colour (not black), crisp edges.

Do
- Palette: rich deep cobalt sky and turquoise sea, intense fresh yellow-green
  foliage, warm cream and clean white, warm wood brown, bright pink, red and yellow
  accents.
- In daylight: blazing summer sun from the upper left, bright sunlit surfaces,
  clearly defined dappled leaf shadows, deep cool blue-violet shadows.
- Keep colours clear and separate: neighbouring objects differ in hue or brightness.
- Surfaces: subtle hand-painted texture and light weathering on walls, wood, tiles
  and metal.
- Foliage painted as layered leaf clusters; when sky or sea is visible, large bright
  white cumulus clouds and sparkling water.
- Rich but readable detail: clear main shapes first, small details kept tidy.
- Follow the camera angle, subject, background and time of day given in each prompt.

Don't
- No washed-out, faded, pastel, hazy or milky tones, no flat even lighting, no grey
  veil over the image.
- No pure black shadows, no muddy or cluttered linework, no flat vector look, no
  3D render or photo look.
- Do not add objects, buildings, vehicles, people, scenery or text that the prompt
  does not ask for.
- No Japanese or other non-English characters, no brand names, no logos, no
  watermark.
- Do not copy layouts or text from reference images.
```

Dùng `@tên` cho các prompt tạo ảnh mới (S1, S3, S4, S6, S7, S8, S9, S11), thay câu "Using the attached image as the style reference..."; vẫn đính kèm `style-ref` để giữ đúng màu. Prompt sửa từ ảnh có sẵn (S2, S5, S10) không gọi `@tên`. Các câu cấm và `[STYLE]` trong từng prompt giữ nguyên.

**S0, tranh chuẩn phong cách**
```
Use the two attached images only as references for colour palette, sunlight, mood
and Japanese coastal street character. Do not copy their composition, their
eye-level perspective or the road in them.
Paint a corner of a sunny Japanese seaside city: a paved pedestrian plaza with
light warm-grey tiles in front, a row of three to five storey buildings with shops
and striped awnings at street level, two vending machines, a few parked scooters,
bicycles and one small parked car, a utility pole with sparse wires, one round
street tree in a planter and two palm trees. Behind, a seawall promenade with a
white railing, a sandy beach and turquoise sea in the top-right corner, and more
city buildings fading into the distance. [STYLE]
```

**S1, Hero ngày**
```
Using the attached image as the style reference (same palette, light, line quality
and 45-degree view), paint a wide sunny city beach scene on the Shonan coast.
Turquoise sea with white foam lines fills the top-right area. A seawall promenade
with a white railing, two palm trees, a red-and-white beach umbrella, a surf shop
with a short English sign (SURF) and a few mid-rise seaside buildings stand on the
right half, with a small parked car and two bicycles beside the shop.
The lower part of the image, from 60% down to the bottom edge and from 8% to 62%
of the width, must be open flat light sand or paved ground with nothing standing on
it: a vehicle will be placed there later. Keep the left third calm and simple (sand
and a few small plants), because it will fade out. The right 15% and the bottom 15%
will be cut off, so put nothing important there. [STYLE]
```

**Chuyển đêm (S2 từ S1, S5 từ S4)**
```
Turn this exact image into a night scene. Keep the composition, every object, its
position, size and outline exactly the same; do not add, remove or move anything,
and keep any text identical. Deep blue-violet night sky with a few stars, soft
moonlight from the upper left, warm yellow light glowing from windows, lamps,
vending machines and shop signs, gentle glow around light sources. Parked vehicles
stay parked with their lights off. Same art style.
```

**S3, texture lát vỉa hè**
```
Using the attached image as the style reference, paint a seamless, tileable texture
of a city sidewalk paved with light warm-grey rectangular stone pavers, seen from
directly above, with subtle colour variation and a few tiny fallen leaves. Even
soft lighting, no shadows cast by objects, no objects, no markings, no manhole
covers, no text. Square image.
```

**S4, cụm cảnh A (dãy phố mua sắm)**
```
Using the attached image as the style reference, paint a short city shopping block:
three narrow buildings of three to four floors side by side, shops with colourful
striped awnings at street level, balconies and rooftop units above, one vending
machine, two parked scooters, one parked bicycle, potted plants and one bench,
standing on light warm-grey stone pavers.
Short English shop signs only (BAKERY, FLOWERS, CAFE). Keep all objects inside the
area from 12% to 72% of both the width and the height; everything outside it is
plain paving with nothing on it. [STYLE]
```

Prompt S4 tạo ở tỉ lệ 3:4 dọc vì vùng cụm cảnh dọc (mục 5.7); nếu Gemini không chọn được tỉ lệ thì thêm câu "Portrait 3:4 image." vào cuối prompt.

**S6, cụm cảnh B (góc cửa hàng ven biển), để dành cho đợt 4, không tạo ở đợt 3**
```
Using the attached image as the style reference, paint a corner of a seaside city
block: a two-storey convenience shop with a sign DRINKS only, two vending machines,
a surfboard rack, a flower stand, one small parked delivery van and one street tree
in a square planter, on light warm-grey stone pavers. Keep all objects inside the
area from 12% to 72% of both the width and the height; everything outside it is
plain paving with nothing on it. [STYLE]
```

**S7, cây (hai ảnh riêng)**
```
Using the attached image as the style reference, paint a single round leafy
deciduous tree (second image: a small tree with pink blossoms), seen from about
45 degrees above, whole tree visible with trunk base, centred, on a plain flat
light-grey background. No ground, no shadow, no other objects, no text.
```

**S8, tòa nhà cửa hàng nhỏ**
```
Using the attached image as the style reference, paint a single small two-storey
city shop building with a flat roof, a rooftop air conditioner, a balcony, a
striped awning and one vending machine by the door, seen from about 45 degrees
above, centred, on a plain flat light-grey background. No ground, no shadow, no
people, no vehicles, no text.
```

**S9, chibi trên Z2**
```
Using the attached image as the style reference for colours and line quality, draw
a cute chibi rider on a 1973 Kawasaki Z2 (Z750RS) motorcycle, pure side view
(profile), facing right, whole bike visible, centred, on a plain flat light-grey
background. Bike: candy-red teardrop fuel tank with a thin pinstripe, round
headlight, long flat seat, spoked wheels, chrome four-pipe exhaust (two mufflers
visible on this side). Rider: chibi proportions (head about one third of body
height), black shoulder-length hair with curtain bangs showing below the helmet,
flat oval moss-green glasses, yellow open-face three-quarter helmet, white T-shirt,
blue jeans, black leather shoes, hands on the handlebars. No logos, no lettering,
no shadow, no ground.
```

**S10, tách lớp (sửa từ `bike-full.png`, mỗi lệnh một ảnh)**
```
bike-no-rider:      Same image. Remove the rider completely. Keep the motorcycle
                    exactly identical in position, size and detail.
bike-rider:         Same image. Keep only the rider in exactly the same pose,
                    position and size; remove the motorcycle.
bike-no-wheels:     From the motorcycle-only image: remove both wheels and tyres,
                    keep everything else exactly identical.
bike-rider-no-hair: From the rider-only image: remove the hair that shows below
                    the helmet, keep everything else exactly identical.
```

**S11, ảnh minh họa project** (khái niệm, không UI, không chữ). Chung cho cả ba: `Using the attached image as the style reference, paint a conceptual illustration, 4:3. No user interface, no screens, no text, no numbers, no logos. Bright anime style, simple composition with one clear subject.`
- `transaction-map`: `A miniature model of a seaside city on a small floating island, seen from above, with many glowing red location pins and soft light pulses spreading between them.`
- `onboarding-sdk`: `A friendly open gate with a large ID card floating in front of it and a big green check mark, a small queue of paper-plane envelopes flying through.`
- `anti-fraud-detections`: `A glowing shield and a large magnifying glass hovering over a stream of coins and dots, one suspicious dot highlighted in orange.`

## 7. Phần B: hậu kỳ và ghép vào trang

### 7.1 Nơi lưu

| Loại | Đường dẫn | Commit |
|---|---|---|
| Ảnh gốc từ Gemini | `local/art/raw/` | Không (gitignored) |
| Ảnh trung gian (sau xóa nền, cắt) | `local/art/work/` | Không |
| Ảnh qua `next/image` | `src/assets/art/<nhóm>/…` (static import) | Có |
| Texture CSS | `public/art/textures/market-tiles.webp` | Có |
| Script | `scripts/art/` | Có |
| Model BiRefNet | ngoài repo, ổ D (ví dụ `D:/models/birefnet/`), đường dẫn qua biến môi trường `BIREFNET_MODEL` | Không |
| Real-ESRGAN ncnn-vulkan (chương trình + model) | ngoài repo, ổ D (ví dụ `D:/tools/realesrgan/`), đường dẫn qua biến môi trường `REALESRGAN_BIN` | Không |
| Venv Python | `local/art/.venv` | Không |

### 7.2 Script hậu kỳ

- **Node + `sharp`** (`scripts/art/*.mjs`), thêm `sharp` làm devDependency đúng bản đang có (0.35.6). Các việc:
  - cắt, đổi cỡ, xuất WebP (có alpha) hoặc ảnh nguồn chất lượng cao cho `next/image`;
  - làm texture liền mạch: dịch nửa ô rồi trộn mép chồng (overlap blend), xuất ô 512×512;
  - tách lớp ánh đèn từ bản đêm: giữ các điểm sáng màu ấm (độ sáng cao, sắc độ vàng cam), ngưỡng chỉnh được, làm mờ nhẹ, xuất WebP alpha;
  - kiểm tra: in kích thước và dung lượng; tính độ lệch màu OKLab giữa dải mép cụm cảnh và màu trung bình của texture (mục 9.1).
  - Hàm toán thuần (chuyển màu OKLab, trọng số trộn mép) tách riêng và có unit test Vitest.
- **Python** (`scripts/art/remove_bg.py`): xóa nền bằng BiRefNet ONNX qua `onnxruntime` (CPU), Pillow để đọc/ghi ảnh. Venv ở `local/art/.venv`, chỉ cài `pillow` thêm (numpy, onnxruntime đã có; nếu venv không thấy thì cài lại trong venv). Đầu vào ảnh nền phẳng, đầu ra PNG có alpha trong `local/art/work/`.
- **Upscale** (`scripts/art/upscale.mjs` gọi `REALESRGAN_BIN`): Gemini bản thường xuất khoảng 1K (ví dụ 1344×768 ở 16:9, 1024×1024 ở 1:1). Ảnh nào có cạnh nhỏ hơn cột "Nguồn trong repo" của bảng 7.3 thì upscale x2 (hoặc x4 rồi thu nhỏ) bằng model anime trước các bước khác; ảnh đã đủ lớn (ví dụ chủ dự án có gói cho ảnh 2K/4K) thì bỏ qua. Upscale **trước** xóa nền và **trước** tách lớp ánh đèn. Cặp ngày/đêm phải upscale cùng cách để T6 còn ý nghĩa.
- Lệnh chạy cụ thể và kiểm tra tay ghi trong plan và trong mục "Quy trình" mới của `docs/assets.md`.

### 7.3 Kích thước, định dạng, dung lượng

"Gửi về" là dung lượng trình duyệt nhận được sau khi `next/image` tối ưu, đo bằng DevTools hoặc Lighthouse ở bố cục nêu.

| Ảnh | Hiển thị lớn nhất (px CSS) | Nguồn trong repo | Gửi về tối đa | Tải |
|---|---|---|---|---|
| Hero ngày | ~1040 × 640 (desktop 1920) | WebP q90, rộng 2400 | 180KB desktop, 70KB mobile | Sớm (mục 7.6) |
| Hero đêm | như trên | như trên | như trên | Chỉ khi theme đêm |
| Lớp ánh đèn Hero | như trên | WebP alpha, rộng 2400 | 40KB | Chỉ khi theme đêm |
| Texture gạch | ô 256 × 256 | WebP 512 × 512 | 50KB (file tĩnh) | CSS |
| Cụm cảnh A ngày | theo bảng 5.7, ước ≤ 631 × 700 | WebP q90, 1050 × 1400 (3:4) | 90KB | Lazy |
| Cụm cảnh A đêm + lớp đèn | như trên | như trên | 90KB + 30KB | Lazy, chỉ đêm |
| Cây (2 loại) | ≤ 42 (desktop) | WebP alpha 128 × 128 | 10KB mỗi ảnh | Lazy |
| Tòa nhà nhỏ | ≤ 58 | WebP alpha 160 × 160 | 12KB | Lazy |
| Lớp xe (thân, 2 bánh, người, tóc) | khung 72 × 62 | WebP alpha, khung 288 × 248 | tổng 35KB | Sớm (xe ở màn đầu) |
| Ảnh minh họa project | ~360 × 270 (dialog) | WebP q90, 1200 × 900 | 50KB | Lazy |

- Ảnh tải ban đầu (Hero đúng theme + texture + lớp xe) ≤ **400KB mỗi bố cục** (D5).
- `next/image` có xuất AVIF hay không: tra docs (`images.formats`) và cân hạn mức tối ưu ảnh của gói Vercel miễn phí (D7). Người làm chọn, ghi vào `decisions.md`.

### 7.4 Hero

- Thay SVG placeholder trong `src/components/island/hero-art.tsx` bằng hai `next/image` (ngày, đêm) cùng khung, `object-fit: cover`, `object-position` neo **dưới-trái**. Thêm lớp ánh đèn đêm phía trên ảnh đêm.
- Hiện ảnh theo theme bằng CSS (`.dark`), component không rẽ nhánh theo theme.
- Giữ `data-route="hero-art"`, `aria-hidden`. Mờ mép bằng CSS mask: desktop mép trái (như hiện tại, 26%) **và** mép dưới (khoảng 12%) để tranh hòa vào nền khu; mobile mép trên (như hiện tại).
- Xe đậu ở `p = 0` (desktop tại 58% chiều ngang đảo, tức khoảng 28% chiều ngang khung tranh; mobile tại 62%) phải rơi vào dải đất trống mà prompt S1 chừa sẵn (đáy, từ 10% tới 70% chiều ngang ảnh). Không đổi hằng số đường trong `config.ts`; nếu không khớp thì tạo lại ảnh.
- Màu nền khu bãi biển (`--zone-beach`) chỉnh cho khớp màu mép tranh Hero.

### 7.5 Khu phố chợ

- **Texture:** `[data-zone="market"]` dùng `public/art/textures/market-tiles.webp` làm `background-image` lặp (D25), `background-size` 256px. Mép trên và dưới chuyển mềm sang khu công viên và khu vui chơi (ví dụ texture đặt ở pseudo-element có `mask-image` gradient dọc), giữ cảm giác gradient hiện có.
- **Cụm cảnh:** thay khối placeholder `.vignette` ở khu phố chợ bằng ảnh cụm A, `object-fit: cover` căn giữa (vật chính nằm trong 70% giữa ảnh nên vẫn thấy ở vùng hẹp 1:2), giữ mask radial hiện có (`black 45%, transparent 72%`, chỉnh được). Các khu khác vẫn placeholder.
- **Cây và tòa nhà nhỏ:** trong khu phố chợ, vật trang trí loại `tree` dùng hai ảnh cây (chọn theo seed), loại `building` dùng ảnh tòa nhà cửa hàng nhỏ. Mỗi vật có bóng tiếp đất hình elip bằng CSS (`--ground-shadow`, lệch về phải-dưới theo hướng sáng). Ảnh không có bóng sẵn. Giữ nguyên `placeDecor`, `SWAY_EVERY`, rung khi xe qua (A3). Các khu khác vẫn placeholder.
- **Bảng thông báo** đứng trên texture, bóng đổ dưới chân theo cùng hướng sáng.

### 7.6 Tải ảnh

- Ảnh đúng theme bắt đầu tải sớm (không chờ hydrate), ảnh của theme còn lại không tải lúc đầu (CLAUDE.md). Cách gợi ý: cả hai ảnh Hero `loading="lazy"`; ảnh không đúng theme bị `display: none` bằng CSS (`.dark`) nên trình duyệt không tải; ảnh đúng theme đặt `fetchPriority="high"`. Đo LCP trước và sau; nếu LCP tệ hơn mốc trước đợt 3 quá 0,2s thì thêm preload chọn theo theme trong script theme chạy trước hydrate. Tra docs `next/image` bản 16.5 (`preload`/`priority`, `fetchPriority`, `getImageProps`) trước khi chọn.
- Ảnh các khu bên dưới (cụm cảnh, cây, tòa nhà nhỏ, ảnh minh họa) lazy.

### 7.7 Ban đêm (vừa đủ)

- **Có bản đêm vẽ riêng:** Hero (S2), cụm cảnh A (S5), mỗi bản có lớp ánh đèn tách bằng script. Lớp ánh đèn đợt này để tĩnh; nhấp nháy A5 theo lớp đèn là đợt 4.
- **Lớp phủ đêm** (token mới `--night-overlay`: trong suốt ban ngày, xanh tím bán trong suốt ban đêm), **chỉ trong khu phố chợ** ở đợt này, phủ lên: texture, đường, cây, tòa nhà nhỏ. Các khu placeholder khác không phủ (đã có màu token đêm).
- **Nằm trên lớp phủ:** tranh có bản đêm (Hero, cụm cảnh A), lớp ánh đèn, quầng đèn đường. Bảng thông báo đổi màu bằng token, không bị phủ. Cụm cảnh không giao đường hay cây (đợt 2 đã đảm bảo), nên đặt chúng trên lớp phủ không làm lệch thứ tự hiển thị.
- Xe: thử ban đêm với sprite thật; nếu quá sáng so với cảnh thì giảm độ sáng bằng token (ví dụ `--bike-night-dim` qua `filter: brightness()` tĩnh, không animate). Người làm chọn và ghi lại.
- Đổi theme vẫn là đổi ngay (A9 crossfade ở đợt 4).

### 7.8 Sprite xe

- Hậu kỳ: xóa nền từng ảnh S9/S10 bằng BiRefNet, cắt về cùng khung theo `bike-full` (khớp vị trí bằng cách căn theo ảnh gốc), xuất các lớp: thân xe (từ `bike-no-wheels`), bánh trước và bánh sau (cắt từ `bike-no-rider` theo hình tròn), người (từ `bike-rider-no-hair`), tóc (phần khác nhau giữa `bike-rider` và `bike-rider-no-hair`). Lưu một file manifest (gợi ý `src/assets/art/bike/bike.json`: thứ tự lớp, toạ độ, tâm bánh).
- Nếu Gemini không tách được tóc sau 3 lần thử: bỏ lớp tóc (tóc nằm trong lớp người), ghi lại.
- Thay `bike-sprite.tsx` (SVG placeholder) bằng các lớp ảnh chồng nhau trong cùng khung 72 × 62 (gốc toạ độ, `transform-origin` 50% 85% giữ nguyên để bánh nằm trên tim đường). Mobile `k = 0.62` như cũ. Đợt này các lớp đứng yên (bánh quay, tóc bay là đợt 4).
- Ảnh ghép các lớp phải trùng ảnh `bike-full` (mục 9.2).

## 8. Hiệu năng

- **Đo mốc ban đầu** ngay đầu plan, trước khi sửa gì: Lighthouse 3 lượt (cách đo ở `docs/performance-a11y.md`, `lighthouse@13.8.0`) và FPS (`npx playwright test -c playwright.perf.config.ts`) trên nhánh này. Ghi lại làm mốc "trước đợt 3".
- **Đo lại** sau phần A và sau phần B, cùng máy, cùng cách.
- **Ngân sách** (D5 đã sửa, xem D31):

| Chỉ số | Ngưỡng |
|---|---|
| LCP (mobile, Lighthouse, trung vị 3 lượt) | < 2,5s |
| CLS | < 0,1 |
| Ảnh tải ban đầu mỗi bố cục | ≤ 400KB |
| Tổng JS trang chính (gzip) | ≤ ~190KB (mốc hiện tại 178KB + Dialog) |
| FPS cuộn 1440×900 và 390×844, CPU 4× | không thấp hơn mốc ban đầu quá 10% |

- Nếu FPS tụt vì cây ảnh thật: thử theo thứ tự (1) `SWAY_EVERY` lớn hơn, (2) gom cây không đung đưa vào ít lớp hơn; ghi số đo từng lần thử như bảng đợt 2.
- Ghi tất cả vào `docs/performance-a11y.md` (mục mới "Đợt 3"), kèm tổng dung lượng ảnh tải ban đầu ở 1440×900 và 390×844.

## 9. Tiêu chí đạt / không đạt

Mỗi mục có cách kiểm. Chủ dự án chấm "đạt" hoặc "không đạt" trên bộ ảnh chụp màn hình do người làm chuẩn bị (mục 9.4), không chấm theo cảm giác chung.

### 9.1 Đo tự động

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| T1 | Ngân sách mục 8 | Lighthouse, script FPS |
| T2 | Dung lượng từng ảnh ≤ bảng 7.3 | Script kiểm tra trong `scripts/art/` + DevTools |
| T3 | Màu mép cụm cảnh khớp nền | Độ lệch OKLab (ΔE) giữa màu trung bình dải mép ảnh (15% ngoài cùng) và màu trung bình ô texture ≤ **0,08** |
| T4 | Texture liền mạch | Ghép 3×3 ô bằng script, độ lệch trung bình theo đường nối ≤ độ lệch trung bình giữa hai cột pixel kề nhau bất kỳ bên trong ô × 1,5 |
| T5 | Xe ghép đúng | Ghép các lớp xe, so với `bike-full` đã xóa nền: ≥ 97% điểm ảnh có alpha > 0,5 trùng nhau |
| T6 | Bản đêm không lệch bố cục | Chồng bản đêm lên bản ngày ở 50%: cạnh của các vật chính (mái, cây, tòa nhà nhỏ) lệch ≤ 8px ở cỡ hiển thị lớn nhất. Đo bằng mắt trên ảnh chồng do script tạo |
| T7 | Tương phản | Chữ trên giấy, card, Hero ≥ 4.5:1 ngày và đêm (tính tay như đợt 2) |
| T8 | Đường không đè bảng, test sẵn có | `npm run test:e2e` |

### 9.2 Soát bằng mắt (có checklist)

| # | Tiêu chí | Đạt khi |
|---|---|---|
| M1 | Hướng sáng | Mọi ảnh và bóng CSS đều sáng từ trên-trái, bóng đổ về phải-dưới |
| M2 | Góc nhìn | Mọi cảnh chéo ~45°; texture từ trên xuống; xe nhìn ngang |
| M3 | Bảng màu | Cùng tông với `style-ref`: không ảnh nào xỉn hơn hoặc rực hơn rõ rệt khi đặt cạnh nhau |
| M4 | Không đường trong tranh | Không có lòng đường, làn xe, vạch kẻ, đường ray lộ ra hay xe đang chạy trong ảnh; xe chỉ đỗ |
| M5 | Chữ | Chỉ tiếng Anh, đọc được, đúng chính tả, không thương hiệu; không chữ ở ảnh project, texture, cây, xe |
| M6 | Không watermark | Không có dấu hiển thị ở góc ảnh |
| M7 | Tỉ lệ | Cây, tòa nhà nhỏ, bảng, xe đỗ, cửa nhà trong cụm cảnh cùng thước đo (cửa nhà cao hơn xe tay ga, ô tô không to hơn mặt tiền một cửa hàng, cây không nhỏ hơn bảng) |
| M8 | Xe đọc được | Ở 72px (desktop) và 45px (mobile) vẫn nhận ra: mũ vàng, tóc đen dài, áo trắng, xe đỏ, hai bánh căm |
| M9 | Chi tiết Z2 | Bình giọt nước, đèn tròn, yên phẳng, pô crôm; không chi tiết sai rõ (thừa bánh, pô mọc lung tung) |
| M10 | Ảnh project | Khái niệm, không giống UI hay màn hình, cùng phong cách |
| M11 | Mép Hero | Không thấy đường cắt cứng ở mép trái và mép dưới tranh, ngày và đêm |

### 9.3 Kiểm tra "sticker" và luật dừng

- **S-test:** chủ dự án xem ảnh chụp khu phố chợ ở 1440×900 (ngày và đêm) và 390×844 (ngày), liệt kê mọi vật trông như dán lên nền (cụm cảnh, cây, tòa nhà nhỏ, bảng, xe).
- **Đạt** khi không có vật nào bị liệt kê, và T3, T4, M1, M3, M7, M11 đạt.
- **Không đạt:** người làm sửa theo thứ tự: chỉnh mask, chỉnh màu nền khu/texture, chỉnh bóng tiếp đất, tạo lại ảnh với prompt đã sửa. Tối đa **2 vòng sửa**.
- Sau 2 vòng vẫn không đạt: **dừng**, không làm thêm ảnh, ghi lại vấn đề và đề xuất đổi quy trình vào `docs/decisions.md`, báo chủ dự án. Đợt 4 không bắt đầu khi chưa đạt.

### 9.4 Bộ ảnh chụp để duyệt

Người làm chụp (build production, `/vi`) và lưu ngoài repo, gửi đường dẫn cho chủ dự án:
- 1440×900 và 390×844: màn đầu (Hero, xe đậu), khu phố chợ, một bảng thông báo, dialog mở; ngày và đêm.
- Ảnh ghép 3×3 texture, ảnh chồng ngày/đêm (T6), ảnh xe phóng to cạnh `bike-full`.

## 10. Accessibility

- Tờ giấy là `<button>`, có tên truy cập là tên project, focus rõ ở cả hai theme, Tab theo thứ tự project.
- Dialog: có tiêu đề (tên project), bẫy focus, Esc đóng, focus trả về đúng tờ giấy (mục 5.3); nút Trước/Tiếp/Đóng có tên rõ (i18n mục 5.6).
- Mọi ảnh art (Hero, cụm cảnh, cây, tòa nhà nhỏ, xe, lớp đèn, lớp phủ đêm) `aria-hidden` hoặc `alt=""`, không nhận chuột/focus. Ảnh minh họa project `alt=""` (trang trí), nhãn "Ảnh minh họa" là chữ DOM.
- Giảm chuyển động: không lắc tờ giấy, dialog không hiệu ứng, mọi yêu cầu cũ giữ nguyên.
- Axe (wcag2a, wcag2aa): 0 vi phạm ở VI/EN, ngày/đêm, có và không có dialog mở.

## 11. Kiểm thử

Lệnh phải pass: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`.

**Unit (Vitest)**
- Hàm thuần của script art: chuyển sRGB → OKLab và ΔE (giá trị mẫu đã biết), trọng số trộn mép texture (tổng bằng 1, đối xứng).
- Logic chỉ số Trước/Tiếp nếu tách thành hàm (không vượt biên, disabled đúng).

**E2E (Playwright, bản build production)**
- Bảng thông báo: ba khu công ty có bảng, mỗi bảng đúng số tờ giấy; mỗi tờ hiện tên và impact; không còn chip nhãn khu ở mọi card.
- Mở dialog bằng chuột và bằng bàn phím (Enter/Space trên tờ giấy); dialog có tiêu đề đúng tên project, có "Kết quả", "Phần mình làm".
- Trước/Tiếp: đổi nội dung, "1 / 3" đổi, nút đầu/cuối disabled.
- Đóng bằng Esc và nút ✕: focus về tờ giấy của project đang hiện.
- `reducedMotion: 'reduce'`: hover tờ giấy không tạo animation (`getAnimations()` rỗng).
- Thiết bị cảm ứng (`hasTouch`, 390×844): chạm mở dialog.
- **Loop CSS dừng khi tab ẩn (mới):** giả lập `visibilitychange` sang hidden (ghi đè `document.visibilityState` rồi phát sự kiện), kiểm tra `html[data-tab-hidden]` có mặt và mọi animation của cây đung đưa và đèn đêm có `playState === "paused"`; hiện lại thì chạy tiếp.
- Đường không đè bảng: test sẵn có trong `e2e/island.spec.ts` vẫn pass (bảng mang `data-route="card"`).
- Axe theo mục 10.
- Sửa các test sẵn có đang kiểm nội dung project (đóng góp, impact hiện đầy đủ trong card) cho khớp cách hiện mới; sửa test dùng `zones.*`.

## 12. Tài liệu cần cập nhật

- `docs/decisions.md`: thêm D29–D32 (mục 13).
- `CLAUDE.md`:
  - Mục "Nội dung và i18n": thay "Không có chữ nằm trong ảnh asset" bằng luật mục 6.3 (trỏ D30).
  - Mục "Animation và hiệu năng": ngân sách JS theo D31.
  - Bản đồ tài liệu: thêm spec và plan đợt 3. Trạng thái hiện tại: đợt 3 đang làm; khi xong ghi "kế tiếp: đợt 4".
- `docs/portfolio-brief.md`: ghi chú ở mục 3.2 (project hiện trên bảng thông báo + dialog, D29) và mục 7 (luật chữ D30, Gemini là công cụ chính).
- `docs/design.md`: token mới (bảng, giấy, đinh, bóng tiếp đất, lớp phủ đêm, `--duration-wobble`), pattern `NoticeBoard`, tờ giấy project, dialog; bỏ nhắc tới chip nhãn khu; mục 7 bố cục đảo thêm lớp phủ đêm và thứ tự lớp ảnh.
- `docs/assets.md`: trạng thái, nguồn, prompt (trỏ về spec này), giấy phép từng ảnh đợt 3; bảng kích thước vùng cụm cảnh đo lại; mục "Quy trình" (tạo ảnh, tên file, lệnh script, cách kiểm). Thêm dòng "Quầy hàng nhỏ (tách lẻ)" vào danh sách asset.
- `docs/performance-a11y.md`: mục "Đợt 3" (mục 8), checklist a11y thêm dialog và test loop CSS.

## 13. Quyết định mới (ghi vào `decisions.md`)

- **D29, Project trên bảng thông báo.** Card ba công ty thành bảng thông báo gỗ đứng trên đảo (không kính); project là tờ giấy chỉ hiện ảnh minh họa, tên, một dòng impact; chi tiết trong dialog hai cột có Trước/Tiếp. Bỏ nhãn khu ở mọi card. Thay cách hiện project ở brief mục 3.2. Lý do: trang ngắn lại, hợp chủ đề đi phượt, bớt `backdrop-filter`.
- **D30, Chữ trang trí trong ảnh.** Thay luật "không có chữ trong ảnh": cho phép chữ trang trí tiếng Anh theo mục 6.3; ảnh project, bản đồ, texture, cây, xe vẫn không chữ. Lý do: ảnh không chữ trông chung chung; nội dung thật vẫn là chữ DOM.
- **D31, Ngân sách JS.** Sửa D5: tổng JS trang chính ≤ ~190KB gzip tới hết đợt 4; đợt 5 tối ưu (lucide, next-intl phía client) và đặt lại mục tiêu. Lý do: framework Next App Router đã ~160KB gzip, 100KB không đạt được với stack đã chốt (D7, D21).
- **D32, Quy trình art.** Gemini (Nano Banana) là công cụ chính, chủ dự án tạo ảnh; hậu kỳ bằng script trên máy (`sharp`, BiRefNet ONNX); mờ mép bằng CSS mask; góc nhìn chéo ~45°, sáng từ trên-trái; chibi tạo từ mô tả, không dùng ảnh thật; ban đêm đợt 3 ở mức vừa đủ (mục 7.7).

- **D33, Phong cách thành phố biển (2026-12-14, chủ dự án yêu cầu).** Art theo thành phố biển Nhật kiểu Shonan thay vì thị trấn nông thôn: nhiều tòa nhà, có xe đỗ; vẫn không người, không đường cho xe chạy (D1), trang vẫn là hòn đảo (D20). Lý do: hợp mood chủ dự án muốn và hai ảnh mẫu.

## 14. Phần để người làm tự quyết

- Tên file, tên component, cách chia component server/client (miễn chỉ một client component mới cho bảng project, ngoài phần đảo đã có).
- Hình dạng chi tiết của mái, khung, chân bảng, đinh; giá trị token, miễn đạt AA.
- Ngưỡng tách lớp ánh đèn, tham số trộn mép texture, chất lượng WebP, miễn đạt mục 7.3 và 9.
- Cách xếp lớp phủ đêm trong DOM, miễn đúng thứ tự mục 7.7.
- Dùng AVIF hay không (mục 7.3).
