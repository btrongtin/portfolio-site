# Đợt 2 — Greybox đảo dọc: các khu, đường uốn lượn, xe chạy theo cuộn

- **Ngày:** 2026-12-13
- **Trạng thái:** đã duyệt (2026-12-13)
- **Thuộc lộ trình:** đợt 2 trong D26 ([decisions.md](../../decisions.md))
- **Tài liệu liên quan:** [CLAUDE.md](../../../CLAUDE.md), [decisions.md](../../decisions.md) (đặc biệt D1, D2, D5, D20–D26), [portfolio-brief.md](../../portfolio-brief.md), [design.md](../../design.md), spec đợt 1 [2026-12-13-foundation-design.md](2026-12-13-foundation-design.md). Nếu spec này mâu thuẫn với `decisions.md`, báo lại chủ dự án trước khi làm.
- **Mockup đã duyệt:** `.superpowers/brainstorm/<session>/content/island-concept-v2.html` (gitignored, chỉ có trên máy chủ dự án). Spec này tự đứng được, không cần mockup để implement. Những chỗ spec khác mockup được ghi rõ.

---

## 1. Mục đích

Thay concept "khung kính + đường viền" của đợt 1 bằng concept **đảo dọc** (D20), trên nền placeholder, chưa có art. Khi xong đợt này:

- Cả trang là một hòn đảo (các khu tô màu placeholder) nằm giữa biển. Nội dung là các card kính mờ xếp so le trái/phải.
- Một con đường uốn lượn do code vẽ chạy từ Hero xuống ngôi nhà cuối trang, không bao giờ đè lên card.
- Xe (sprite placeholder, nhìn ngang) chạy trên đường theo tiến độ cuộn: đậu trong Hero lúc đầu, đậu trước cửa nhà ở cuối trang, quay đầu khi cuộn lên, có khói pô.
- Hành trình là bản đồ kiểu game có mũi tên nét đứt.
- Đo được hiệu năng thật và ghi vào `docs/performance-a11y.md`.

**Vì sao làm greybox trước art:** phải kiểm chứng "cảm giác" xe chạy, bố cục so le trên desktop và mobile, và ngân sách hiệu năng trước khi tốn công tạo khoảng 30–40 ảnh (D22, D26).

## 2. Mục tiêu / Không làm / Không được xảy ra

**Mục tiêu**
- Bỏ khung 4 lớp L0–L3 và các token khung của đợt 1 (D21).
- Đảo dọc với 7 khu, biển bao quanh, header nổi cố định.
- Card so le, đường uốn lượn tính từ vị trí thật của card, tính lại khi kích thước thay đổi.
- Xe chạy theo cuộn với các mốc đầu/cuối đúng như mục 7; khói pô; cây placeholder đung đưa và rung khi xe qua; đèn đường sáng ban đêm.
- Bản đồ Hành trình kiểu game (placeholder).
- Phần toán là hàm thuần có unit test.
- Có e2e kiểm tra: xe nằm đúng chỗ ở đầu/cuối trang, đường không đè card, giảm chuyển động.
- Đo hiệu năng, tạo `docs/performance-a11y.md`; ghi kích thước vùng cụm cảnh vào `docs/assets.md`.
- Cập nhật `docs/design.md` cho khớp code mới.

**Không làm trong đợt này**
- Art thật: tranh Hero, nhà, bản đồ, cụm cảnh, texture, cây, mây, sprite xe thật (đợt 3–4).
- Lớp phủ đêm cho art (D24) và crossfade ngày/đêm A9. Đợt này đổi theme vẫn là đổi ngay.
- Mây A1, biển lấp lánh A4, bánh xe quay và thân nhún A7.
- Gõ chữ ở Lời tựa A10, section hiện dần A11, balo hé mở trên bản đồ A12.
- Logo công ty, ảnh minh họa project, ảnh OG, favicon riêng.
- Cơ chế chặn mock data (D9), analytics, domain.
- Không sửa nội dung (copy, dữ liệu công ty) ngoài những key i18n nêu ở mục 11.
- Không thêm thư viện mới (không thư viện animation, không thư viện đo bundle).

**Không được xảy ra** (dù chạy được vẫn coi là hỏng)
- Đường đè lên card, lên khối chữ Hero, hoặc lên **thân nhà** (phần nhà phía trên mặt đất, mục 5.6).
- Xe che chữ. Xe luôn nằm **dưới** card và header (thứ tự lớp mục 6.4), nên nếu xe chạm mép card thì bị card che, không che chữ.
- Lúc vừa tải trang (`p = 0`), xe nằm ngoài khung nhìn ở các kích thước nêu trong mục 7.4.
- Tràn ngang ở bất kỳ độ rộng nào từ 320px.
- Theme bị nháy khi tải trang (giữ nguyên cơ chế đợt 1).
- Animate thuộc tính khác `transform`/`opacity`.
- Đọc layout (`getBoundingClientRect`, `offsetTop`, …) bên trong handler scroll hoặc trong vòng rAF của xe.
- Màu hex hoặc giá trị tùy ý (`p-[13px]`) trong component. Số đo hình học trong TypeScript (mục 6.6) không bị luật này cấm.
- Chữ trên card, trên Hero hoặc trên biển không đạt tương phản AA ở ngày hoặc đêm.

## 3. Ràng buộc

- Mọi luật trong CLAUDE.md, đặc biệt: chỉ animate `transform`/`opacity`; tôn trọng `prefers-reduced-motion`; dừng rAF và loop khi tab ẩn; scroll listener passive, gom vào một rAF; component không rẽ nhánh theo ngày/đêm; token cho mọi màu/khoảng cách/bo góc/bóng/motion.
- Trang vẫn render tĩnh lúc build. Phần đường/xe/trang trí là client component, chỉ render sau khi hydrate (nằm tuyệt đối, không gây layout shift).
- Cuộn bằng window, `p = scrollY / (scrollHeight − innerHeight)` (D2).
- Breakpoint desktop/mobile dùng `md` của Tailwind (48rem = 768px). Dưới `md` là bố cục mobile.
- Dùng skill `hallmark` khi implement UI (D17), trong khuôn khổ các luật trên.

## 4. Các phương án đã cân nhắc

| Câu hỏi | Phương án | Chọn | Lý do |
|---|---|---|---|
| Code đợt 1 | Giữ và thay phần khung / Revert làm lại | **Giữ** (D21) | ~80% code không phụ thuộc concept |
| Art cho bản chính thức | Một tranh dọc vẽ sẵn cả đảo và đường / Kết hợp tranh lớn + cụm cảnh mờ mép + texture + đường bằng code / Toàn bộ bằng code | **Kết hợp** (D22) | Tranh dọc không responsive, quá nặng; toàn code không đạt chất anime. Đợt 2 chỉ dựng chỗ cắm (placeholder) cho cách kết hợp |
| Đường lấy vị trí từ đâu | Cố định theo % trang / Tính từ vị trí thật của card | **Từ card** | Độ cao card đổi theo độ rộng màn hình và theo VI/EN |
| Tiến độ ánh xạ sang | Quãng đường trên đường / Độ cao trên đường | **Độ cao** | Xe luôn nằm trong màn hình, trôi dần từ trên xuống dưới khung nhìn. Đổi lại xe băng ngang khe giữa hai card khá nhanh, mockup cho thấy cảm giác vẫn ổn |
| Vị trí đường trên desktop | Giữa vùng trống / Sát card | **Sát card** | Chừa vùng rộng phía ngoài cho cụm cảnh (đã thống nhất ở bước đánh giá) |
| Góc nhìn xe | Nhìn ngang / Nhìn từ trên | **Nhìn ngang** (D23) | Thấy rõ chibi |

## 5. Bố cục trang

### 5.1 Cấu trúc từ trên xuống

```
<body>  nền = biển (--sea)
  skip link
  header nổi, fixed                          (mục 5.4)
  khoảng biển phía trên đảo                  (--sea-top)
  <main id="main"> = hòn đảo                 (bo góc, viền cát + bọt sóng)
     khu bãi biển   : Hero (chữ + tranh placeholder)
     khu công viên  : card trái  : Hành trình
     khu phố chợ    : card phải  : Geocomply
     khu vui chơi   : card trái  : Saola Labs
     khu thành phố  : card phải  : Vietnam Silicon
     khu công trường: card trái  : Lời tựa
     khu nhà        : nhà (trái) + card phải : Liên hệ
     lớp phủ đường/xe/trang trí (client, aria-hidden)
  </main>
  <footer> trên biển: dòng copyright
```

- Section Liên hệ chuyển **vào trong `main`** (khu nhà). `<footer>` chỉ còn dòng copyright, nằm trên biển dưới đảo. `id="contact"` giữ nguyên.
- Mọi `id` anchor giữ nguyên: `hero`, `journey`, `geocomply`, `saola-labs`, `vietnam-silicon`, `foreword`, `contact`. Thứ tự DOM của các section giữ nguyên như đợt 1.
- Mỗi khu là một phần tử bao trình bày (ví dụ `<div data-zone="park">`), không phải landmark. Section nội dung nằm bên trong vẫn giữ `<section aria-labelledby>` như đợt 1.

### 5.2 Hòn đảo và biển

- Biển: nền `body` là `--sea`, có họa tiết chấm bọt sóng nhẹ bằng CSS (như mockup). Không animate.
- Đảo (`main`): lề ngang `clamp(0px, 4vw, 4rem)` trên desktop, `0.625rem` trên mobile; bo góc lớn ở bốn góc; viền cát và bọt sóng bằng `box-shadow` (token `--coast`, `--sea-foam`). `overflow: hidden` để trang trí không lọt ra ngoài.
- Khoảng biển trên đảo `--sea-top` (gợi ý 6.875rem desktop, 5.5rem mobile), dưới đảo khoảng 9rem chứa footer.
- Mỗi khu có màu nền placeholder bằng token (`--zone-beach`, `--zone-park`, …; mục 10), chuyển màu mềm giữa các khu bằng gradient như mockup.

### 5.3 Card

- Card là wrapper mới (gợi ý `IslandCard`): nền `--glass-bg`, `backdrop-filter: blur(var(--glass-blur))`, viền `--glass-border`, bo góc, đổ bóng nhẹ, padding. Fallback khi không hỗ trợ `backdrop-filter`: `--glass-bg-fallback` (D25).
- Card mang thuộc tính dữ liệu cho phần đo đường: `data-route="card"` và `data-side="left" | "right"`.
- **Desktop:** rộng `min(44rem, 58%)` của cột nội dung; card trái cách mép trái cột 3%, card phải cách mép phải cột 3%. Cột nội dung rộng tối đa `--content-max-width`, căn giữa trong đảo.
- **Mobile:** rộng `calc(100% − var(--road-gutter))` với `--road-gutter: 3.5rem`, cách mép đảo `0.5rem` ở phía có card. Dải trống phía còn lại là chỗ của đường.
- Khoảng cách dọc giữa hai card liên tiếp (khe để đường băng ngang): **tối thiểu 10rem trên desktop, 7.5rem trên mobile** (padding của khu).
- Company card: nội dung `CompanySection` giữ nguyên, danh sách project chuyển thành **1 cột** ở mọi độ rộng (card giờ hẹp hơn đợt 1).
- Đầu mỗi card (trừ Hero) có **nhãn khu** dạng chip nhỏ (mục 11), ví dụ "Chặng 1: Phố chợ".

### 5.4 Header

- Header **nổi, `position: fixed`**, cách ba mép trên/trái/phải `--header-inset` (gợi ý 0.75rem), cao `--header-height` (4rem), bo góc, nền `--header-bg` + `backdrop-filter` (giữ fallback của đợt 1). Nội dung header không đổi so với đợt 1.
- `html` có `scroll-padding-top: calc(var(--header-inset) + var(--header-height) + 1rem)`.
- Header nằm trên mọi lớp của đảo (kể cả xe), dưới skip link.

### 5.5 Hero (khu bãi biển)

**Desktop:**
- Hero rộng hết chiều ngang đảo. Chiều cao `clamp(30rem, 100svh − var(--sea-top), 40rem)`, nội dung căn giữa theo chiều dọc.
- Chữ ở bên trái, rộng `min(35rem, 44%)`, căn theo mép trái cột nội dung. Chữ nằm trực tiếp trên nền khu bãi biển, **không có card** (giống ảnh Hero mẫu). Nội dung Hero giữ nguyên đợt 1.
- Tranh placeholder (`data-route="hero-art"`, `aria-hidden`) nằm tuyệt đối bên phải, rộng 58%, cao bằng Hero, mép trái mờ dần bằng `mask-image` (trong suốt → đục trong 26% đầu). Placeholder là SVG inline đơn giản: góc biển trên-phải có đường bọt sóng, vài hình tròn/elip làm cây dừa và dù. Màu lấy từ token.
- Xe đậu trong tranh (mục 7.1).

**Mobile** (*khác mockup v2, quyết định của Claude*: mockup đặt tranh dưới chữ, khiến xe nằm ngoài màn hình lúc vừa vào trang):
- Tranh ở **trên**, cao 13.75rem, mép trên mờ dần. Chữ Hero ở **dưới** tranh.
- Khối chữ Hero chừa dải trống `--road-gutter` ở **bên phải** và mang `data-route="hero-text"` (đường chạy xuống dọc bên phải khối chữ).

### 5.6 Khu nhà (cuối trang)

- Card Liên hệ ở **bên phải**. Ngôi nhà placeholder (`data-route="house"`, `aria-hidden`) ở **góc dưới bên trái**.
- **Desktop:** nhà nằm bên trái card, đáy nhà ngang đáy card. Bố cục bằng CSS (flex/grid), không đặt bằng JS. Rộng `min(21rem, chỗ trống)`. Mép phải nhà phải cách tim đường (mục 6.2) ít nhất `nửa độ rộng đường + 1rem`.
- **Mobile:** nhà nằm **dưới** card Liên hệ, cách card 3rem, rộng `min(14.5rem, 100% − 5.5rem)`, lệch sang phải sao cho mép trái nhà cách mép phải dải đường ít nhất 0.5rem.
- Placeholder nhà là SVG inline (viewBox `0 0 320 250`, như mockup): tường, mái, ống khói, 2 cửa sổ + 1 cửa sổ tròn trên mái sáng màu `--window-light`, cửa chính ở giữa (tâm cửa ở `x = 166/320`), hàng rào, một cây. Ban đêm cửa sổ có quầng sáng (`--lamp-glow`), chỉ đổi qua token.
- Điểm "trước cửa" dùng cho đích của đường: `doorX = house.left + 0.52 × house.width`, `groundY = house.top + 0.936 × house.height` (hằng số trong `config.ts`, đợt 4 chỉnh lại theo tranh thật).
- **Thân nhà** (vùng đường không được đi vào) là hình chữ nhật `house.left … house.right` × `house.top … groundY`. Phần dưới `groundY` là sân trước, đường được đi qua.
- Khu nhà có padding dưới đủ chỗ cho đích `E` và xe (gợi ý ≥ 10rem desktop, ≥ 8rem mobile), để xe không chạm mép bo góc của đảo.

## 6. Con đường

### 6.1 Nguyên tắc

- Đường là một đường cong liên tục qua các điểm mốc (waypoint) có **y tăng dần nghiêm ngặt**. Giữa hai mốc liên tiếp `A → B` là một đoạn Bézier bậc 3 với tiếp tuyến dọc: `C(A.x, A.y + h) (B.x, B.y − h) B`, `h = (B.y − A.y) / 2`. Nhờ vậy y đơn điệu trên toàn đường, nên tra được điểm theo độ cao.
- Mọi toạ độ tính theo hệ toạ độ của phần tử đảo (`main`): gốc ở góc trên-trái của `main`.
- Đường **không bao giờ** đi vào trong hình chữ nhật của card, của khối chữ Hero và của **thân nhà** (mục 5.6), cộng biên an toàn `nửa độ rộng đường + 4px`. Không có ngoại lệ: đoạn cuối đi xuống thấp hơn thân nhà rồi mới rẽ vào sân trước cửa.

### 6.2 Điểm mốc trên desktop (≥ md)

Gọi `W` là độ rộng đảo; `c` là hình chữ nhật một card; `roadX(c) = c.right + 48` nếu card trái, `c.left − 48` nếu card phải.

1. **Bắt đầu** `S = (0.58 × W, heroArt.bottom − 80)`. Màn hình thấp (D28): y kéo lên còn 24px trên mép dưới màn hình đầu, nhưng không cao hơn `heroArt.top + 64`. Áp dụng cả mobile.
2. Với mỗi card **trừ card cuối** (theo thứ tự DOM): `(roadX, c.top)`, `(roadX ± 24, (c.top + c.bottom)/2)` với dấu sao cho lệch **ra xa** card, rồi `(roadX, c.bottom)`.
3. Card cuối (Liên hệ, bên phải): `(roadX, c.top)`, `(roadX, groundY + 26)`.
4. **Kết thúc** `E = (doorX, groundY + 96)`. Đoạn từ mốc 3 tới `E` là lối vào sân: mọi điểm của nó có y ≥ `groundY + 26`, nên luôn nằm dưới thân nhà cộng biên an toàn (18 + 4 = 22px).

### 6.3 Điểm mốc trên mobile (< md)

`roadX(c)` là tâm dải trống: `(c.right + W)/2` nếu card trái, `c.left / 2` nếu card phải. Khối chữ Hero được coi như một card trái.

1. **Bắt đầu** `S = (0.62 × W, heroArt.bottom − 30)`.
2. Khối chữ Hero: `(roadX, heroText.top)`, `(roadX, heroText.bottom)`. Không lệch zigzag.
3. Mỗi card trừ card cuối: `(roadX, c.top)`, `(roadX, (c.top + c.bottom)/2)`, `(roadX, c.bottom)`.
4. Card cuối: `(roadX, c.top)`, `(roadX, groundY + 18)`.
5. **Kết thúc** `E = (doorX, groundY + 72)`. Tương tự desktop: lối vào sân luôn có y ≥ `groundY + 18` (biên an toàn mobile 12 + 4 = 16px).

### 6.4 Vẽ

- Một `<svg>` tuyệt đối phủ toàn đảo, `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`, nằm **dưới** card. Kích thước bằng `main.offsetWidth × main.offsetHeight` (dùng `offsetHeight`, **không** dùng `scrollHeight`: mockup v1 bị lỗi đảo dài thêm vì đo bằng `scrollHeight`).
- Ba path chồng nhau dùng cùng `d`: lề đường (`--road-edge`, rộng `--road-width + 10px`), mặt đường (`--road-surface`, rộng `--road-width`), vạch giữa nét đứt (`--road-line`, `stroke-dasharray: 14 14`, rộng 2px mobile / 3px desktop). `stroke-linecap: round`.
- `--road-width`: 24px mobile, 36px desktop (token, thay giá trị 26/56 của đợt 1).
- **Thứ tự lớp trong đảo, từ dưới lên:** nền khu → vùng cụm cảnh → đường → đèn, cây, nhà nhỏ → khói → xe → tranh Hero và nhà (nếu chồng) → **card và chữ Hero** → header (ngoài đảo, fixed) → skip link. Gợi ý: đặt lớp phủ (`island-overlay`) bằng `z-index` thấp hơn card, card `position: relative` với `z-index` cao hơn.

### 6.5 Khi nào tính lại

- Sau khi mount, sau `document.fonts.ready`, và mỗi khi `ResizeObserver` trên `main` báo đổi kích thước. Gom các lần báo trong cùng một frame vào **một** lần tính (rAF).
- Mỗi lần tính lại: đo các hình chữ nhật (đây là chỗ **duy nhất** được đọc layout), dựng mốc, dựng path, lấy mẫu, đặt lại đèn và trang trí. Giữ nguyên tiến độ hiện tại của xe (xe nhảy tới vị trí mới, không tween).

### 6.6 Hằng số

Đặt chung trong `src/lib/route/config.ts`, có kiểu, tách hai bộ desktop/mobile:

| Hằng số | Desktop | Mobile |
|---|---|---|
| Khoảng cách mép card → tim đường | 48 | (tâm dải trống) |
| Lệch zigzag giữa card | 24 | 0 |
| Điểm bắt đầu (x theo W, y từ đáy tranh Hero) | 0.58, −80 | 0.62, −30 |
| Mốc trước khi rẽ vào sân, y so với `groundY` | +26 | +18 |
| Đích `E`: y so với `groundY` | +96 | +72 |
| Bước lấy mẫu đường | 3px | 3px |
| Tỉ lệ cửa nhà (`doorX`, `groundY`) | 0.52, 0.936 | 0.52, 0.936 |

Độ rộng đường **không** đặt trong config: đọc từ token `--road-width` (một lần mỗi lần tính lại, `getComputedStyle`) để TypeScript và CSS không lệch nhau.

## 7. Xe

### 7.1 Vị trí theo tiến độ

- `p = clamp(scrollY / (scrollHeight − innerHeight), 0, 1)`; nếu mẫu số ≤ 0 thì `p = 0`.
- Độ cao đích `yTarget = S.y + p × (E.y − S.y)`. Tra trong bảng mẫu (đã sắp theo y) bằng tìm kiếm nhị phân, nội suy tuyến tính ra **quãng đường đích** `sTarget`.
- Xe theo quãng đường, không theo y: `s` tiến về `sTarget` bằng làm mượt mũ không phụ thuộc tốc độ khung hình: `s += (sTarget − s) × (1 − exp(−dt / 90ms))`; khi `|sTarget − s| < 0.5px` thì gán bằng.
- Vị trí và tiếp tuyến lấy từ bảng mẫu tại `s` (nội suy giữa hai mẫu).

### 7.2 Hướng và góc nghiêng (sprite nhìn ngang, D23)

- Hướng chuyển động `m = sign(sTarget − s)`; khi gần như đứng yên thì giữ `m` cũ.
- Vector đi `(dx, dy) = m × tiếp tuyến` (tính từ hai mẫu cách nhau ±12px quãng đường).
- `facing`: đổi thành `sign(dx)` chỉ khi `|dx|` vượt ngưỡng (gợi ý 1.5px trên cửa sổ ±12px); ngược lại giữ `facing` cũ. Lúc đầu `facing = 1` (nhìn sang phải).
- Góc nghiêng `tilt = clamp(atan2(dy, |dx|), −30°, 30°) × |dx| / hypot(dx, dy)` (D28): đường càng dốc đứng xe càng nằm ngang.
- Biến đổi: phần tử bao xe `translate(x, y)`; sprite `translate(−50%, −85%) scale(k) scaleX(facing) rotate(tilt)`, `transform-origin: 50% 85%` (bánh xe đặt lên tim đường). `k = 1` desktop, `0.62` mobile.
- Phần tử xe có `data-facing="1|-1"` để e2e đọc được.

### 7.3 Vòng cập nhật

- **Một** vòng rAF cho xe, khói và cây rung. Handler scroll là passive, chỉ xin một frame (không đọc layout).
- Vòng tự dừng khi xe đã tới đích và không còn khói. Khi `document.hidden`: hủy frame đang chờ, không xin frame mới; khi hiện lại thì xin một frame.
- Khi tab ẩn, thêm một cờ trên `<html>` (ví dụ `data-tab-hidden`) để CSS đặt `animation-play-state: paused` cho mọi loop CSS (cây đung đưa, đèn).

### 7.4 Mốc bắt buộc

- `p = 0`: xe nằm **trọn trong khung nhìn** ở 1440×900, 1280×650, 390×844, 360×640. Trên desktop, tâm xe nằm trong hình chữ nhật tranh Hero và trong khoảng 50–66% độ rộng đảo.
- `p = 1`: tâm xe cách điểm `E` không quá 40px, `facing` hướng về phía cửa nhà.

### 7.5 Khói pô (A8)

- Khi tốc độ quãng đường > 40px/s: cứ mỗi 70ms sinh một puff ở phía sau xe (lùi 30px theo hướng đi, cao hơn tim đường 12px).
- **Dùng lại một nhóm cố định 12 phần tử** (không tạo/xóa DOM liên tục như mockup). Mỗi puff chạy Web Animations API: `transform: scale(0.4) → scale(1.8) translateY(−10px)`, `opacity: 0.85 → 0`, 800ms, `ease-out`. Màu `--smoke`.

### 7.6 Sprite placeholder

- SVG inline nhìn ngang, nhìn về bên phải, **kích thước gốc 72×62px** (viewBox `0 −6 72 62`, `k = 1`), nên trên mobile xe rộng khoảng 45px, vừa dải đường. Hình: hai bánh, thân đỏ, người lái đầu to (như mockup). Màu lấy từ token (`--bike-body`, `--bike-tire`, …) hoặc `currentColor`, không hex trong component.
- Xe đậu ở `p = 0` và `p = 1` dùng chung sprite (D6; chân chống để sau).

### 7.7 Giảm chuyển động (bắt buộc)

- `prefers-reduced-motion: reduce`: `s = sTarget` ngay (không làm mượt), không khói, không rung cây, không đung đưa, đèn sáng cố định, không smooth scroll. Xe vẫn hiển thị và vẫn lật/nghiêng theo vị trí.

## 8. Trang trí placeholder

### 8.1 Đèn đường (A5)

- Dọc đường, bắt đầu ở quãng 160px, cứ 300px (desktop) / 260px (mobile) một đèn, xen kẽ hai bên, cách tim đường `nửa độ rộng đường + 10px`. Bỏ qua đèn nào rơi vào trong card/Hero/nhà.
- Đèn là chấm tròn 9px. Ban ngày: `--lamp` có viền. Ban đêm: quầng sáng `--lamp-glow` (chỉ đổi token) và loop `opacity` 0.75 ↔ 1, 3s.

### 8.2 Cây và nhà nhỏ

- Đặt bằng hàm thuần `placeDecor` (mục 12): mỗi khu rải vật trang trí vào vùng trống, **tránh** card/Hero/nhà/vùng cụm cảnh (biên 6px) và **tránh** đường (khoảng cách tới tim đường ≥ `nửa độ rộng đường + 0.55 × kích thước vật + 6px`).
- Mật độ: 1 vật / 26.000px² diện tích khu (desktop), 1 / 15.000px² (mobile), tối đa 46 vật/khu. Bộ sinh số ngẫu nhiên có seed cố định theo khu (ví dụ mulberry32), để vị trí ổn định giữa các lần tải.
- Hình placeholder vẽ bằng CSS/SVG đơn giản, **không dùng emoji**: cây = tán tròn trên thân, nhà nhỏ = khối chữ nhật có mái. Màu token (`--decor-tree`, `--decor-building`). Mỗi khu có tỉ lệ cây/nhà khác nhau (công viên nhiều cây; phố chợ, thành phố nhiều nhà).
- Cây đung đưa A2: `rotate(−2° ↔ 2°)` quanh gốc, 4s, lệch pha ngẫu nhiên. Chỉ **1 trong 8 cây** đung đưa (D28); A3 vẫn áp dụng cho mọi cây.
- Cây rung khi xe qua A3: cây trong bán kính 85px quanh xe rung (−6°, 5°, −3°, 0°) trong 600ms; mỗi cây không rung lại khi đang rung. Kiểm tra tối đa 10 lần/giây, chỉ duyệt các cây trong dải ±90px theo y quanh xe (mảng cây sắp theo y).

### 8.3 Vùng cụm cảnh (chỗ cắm art, chỉ desktop)

- Ở mỗi khu có card (công viên → nhà), phía **ngoài** đường: hình chữ nhật từ `tim đường + nửa độ rộng đường + 24px` tới mép đảo `− 24px`, cao từ `c.top` tới `c.bottom`. Chỉ vẽ nếu rộng ≥ 220px.
- Placeholder: khối bo góc màu `--vignette-placeholder`, mép mờ dần bằng `mask-image` (radial), để mô phỏng cách cụm cảnh thật hòa vào nền (D22).
- Mobile không có vùng cụm cảnh trong đợt này.
- **Ghi lại** độ rộng × cao của các vùng này ở độ rộng màn hình 1280, 1440, 1920 (VI) vào `docs/assets.md` (tạo mới), làm đầu vào cho đợt 3.

## 9. Hành trình: bản đồ kiểu game

- Thay lưới 4 ô của đợt 1 (`journey-map` trong `globals.css`, [map-slot.tsx](../../../src/components/sections/map-slot.tsx)) bằng component mới (gợi ý `JourneyMap`).
- Khung tỉ lệ 600:360, bo góc. Bên trong là SVG placeholder `aria-hidden` (viewBox `0 0 600 360`): biển, hòn đảo nhỏ (viền cát + đất cỏ), **4 vùng elip** ở 4 góc tô bằng token của khu tương ứng (dưới trái = phố chợ, dưới phải = khu vui chơi, trên phải = thành phố, trên trái = công trường phủ lớp trắng mờ như sương), vài hình đơn giản trong mỗi vùng, và **3 mũi tên nét đứt** (màu `--primary`, có đầu mũi tên) theo thứ tự dưới trái → dưới phải → trên phải → trên trái.
- **Điểm dừng** là link HTML đặt tuyệt đối theo `company.mapSlot`:

| Vị trí | left, top (%) |
|---|---|
| `bottom-left` | 28, 70 |
| `bottom-right` | 72, 70 |
| `top-right` | 72, 33 |
| "?" (trên trái) | 28, 33 |

- Mỗi điểm dừng: huy hiệu số (1, 2, 3 theo thứ tự thời gian; "?" cho chặng tiếp theo) + tên công ty + khoảng thời gian (`formatPeriod`). Link tới `#<company.id>`; "?" link tới `#contact` với tiêu đề `journey.next.title`.
- Thứ tự DOM (và Tab): 3 công ty từ cũ đến mới, rồi "?".
- Dưới bản đồ: đoạn `journey.next.body`.
- **Mobile:** tên và thời gian trong điểm dừng ẩn bằng `sr-only` (vẫn là tên truy cập của link), chỉ hiện huy hiệu. Dưới bản đồ có danh sách chú thích dạng chữ thường (`aria-hidden`, không phải link): "1. Geocomply, 05/2022 – 06/2024", …
- Hover/focus: viền đổi sang `--primary`, phóng nhẹ `scale(1.06)` (transform). Focus ring `--ring` rõ ràng.

## 10. Token và `docs/design.md`

### 10.1 Bỏ

`--frame-radius`, `--frame-padding`, `--scene-bg` và các ánh xạ Tailwind liên quan (`spacing-frame`, `radius-frame`, class `p-frame`/`px-frame`/`pt-frame`/`rounded-t-frame`). Mọi chỗ đang dùng (kể cả trang styleguide) chuyển sang token mới hoặc spacing chuẩn của Tailwind.

### 10.2 Thêm / đổi (giá trị tạm, có bản ngày và đêm)

| Token | Vai trò |
|---|---|
| `--sea`, `--sea-foam` | Biển, chấm bọt sóng và vòng bọt quanh đảo |
| `--coast` | Viền cát quanh đảo |
| `--sea-top` | Khoảng biển phía trên đảo |
| `--island-radius` | Bo góc đảo (desktop, mobile) |
| `--zone-beach`, `--zone-park`, `--zone-market`, `--zone-fun`, `--zone-city`, `--zone-build`, `--zone-home` | Màu placeholder từng khu |
| `--road-width` | Đổi: 24px mobile, 36px desktop |
| `--road-surface`, `--road-edge`, `--road-line` | Đường |
| `--road-gutter` | Dải trống cho đường trên mobile (3.5rem) |
| `--header-inset` | Khoảng cách header nổi tới mép màn hình |
| `--lamp`, `--lamp-glow`, `--window-light` | Đèn đường, quầng sáng, cửa sổ nhà |
| `--decor-tree`, `--decor-building`, `--vignette-placeholder` | Placeholder trang trí |
| `--bike-*`, `--smoke` | Sprite placeholder và khói |

- Giá trị tham khảo: bảng màu của mockup (mục `:root` / `.dark`), chuyển sang `oklch` cho đồng bộ với token hiện có.
- **Tương phản AA (4.5:1)** ở cả ngày và đêm cho: chữ trên card (tính `--glass-bg` chồng lên màu khu **tệ nhất**), chữ Hero trên `--zone-beach`, chữ footer trên `--sea`, chữ header. Vòng focus ≥ 3:1. Ghi giá trị thấp nhất vào `docs/design.md`.

### 10.3 Cập nhật `docs/design.md`

Viết lại các mục đang có ghi chú "Sẽ thay ở đợt 2": mục 4 (kính mờ: header + card, D25), mục 5 (token khoảng cách mới), mục 7 (thay "Bố cục 4 lớp" bằng "Bố cục đảo": các lớp, z-index, chỗ đọc layout), mục 8 (bỏ "Slot Map", thêm điểm dừng bản đồ, `IslandCard`). Bỏ các ghi chú "Sẽ thay ở đợt 2" khi xong.

## 11. i18n

Thêm vào cả `messages/vi.json` và `messages/en.json` (bản nháp, chủ dự án duyệt sau):

| Key | VI | EN |
|---|---|---|
| `zones.park` | Công viên: bản đồ hành trình | The park: journey map |
| `zones.market` | Chặng 1: Phố chợ | Stop 1: Market street |
| `zones.fun` | Chặng 2: Khu vui chơi | Stop 2: Fun park |
| `zones.city` | Chặng 3: Thành phố | Stop 3: Downtown |
| `zones.build` | Công trường: chặng tiếp theo | Construction site: the next stop |
| `zones.home` | Về nhà | Back home |

- Bỏ key `journey.next.cta` (không còn dùng). Sửa `journey.intro`: VI "Ba chặng đã qua, một chặng đang chờ. Chọn một vùng đất để xem chi tiết." / EN "Three stops behind, one ahead. Pick a place to see the details."
- Test sẵn có "hai file messages cùng bộ key" phải vẫn pass.

## 12. Kiến trúc code

**Hàm thuần** (không import DOM, không đọc `window`), mỗi file có test cùng tên `*.test.ts`:

```ts
// src/lib/route/types.ts
export type Point = { x: number; y: number }
export type Rect = { left: number; top: number; right: number; bottom: number }
export type Side = "left" | "right"
export type Layout = "desktop" | "mobile"
export type Sample = { x: number; y: number; s: number } // s = quãng đường từ đầu

// src/lib/route/build-route.ts
export type RouteInput = {
  layout: Layout
  width: number              // độ rộng đảo
  heroArt: Rect
  heroText: Rect             // chỉ dùng ở mobile
  cards: { rect: Rect; side: Side }[] // theo thứ tự DOM, card cuối là Liên hệ
  house: Rect
}
export function buildWaypoints(input: RouteInput, cfg: RouteConfig): Point[]

// src/lib/route/path.ts
export function toSvgPath(points: Point[]): string           // các đoạn Bézier mục 6.1
export function samplePath(points: Point[], step: number): Sample[] // tính trực tiếp từ Bézier, không dùng DOM

// src/lib/route/progress.ts
export function scrollProgress(scrollY: number, scrollHeight: number, innerHeight: number): number
export function arcAtProgress(samples: Sample[], p: number): number // p → y → s
export function smoothArc(current: number, target: number, dtMs: number, tauMs: number): number

// src/lib/route/pose.ts
export type Pose = { x: number; y: number; facing: 1 | -1; tiltDeg: number }
export function bikePose(samples: Sample[], s: number, motion: 1 | -1, prevFacing: 1 | -1): Pose

// src/lib/route/placement.ts
export function placeLamps(samples: Sample[], opts: LampOptions, solids: Rect[]): Point[]
export function placeDecor(opts: DecorOptions): PlacedDecor[] // seed cố định → kết quả cố định
export function vignetteSlots(input: RouteInput, samples: Sample[], roadWidth: number): Rect[]

// src/lib/route/config.ts — hằng số mục 6.6, 7, 8
```

Tên hàm và kiểu trên là gợi ý; người làm có thể đổi tên nhưng phải giữ cách chia: **toán thuần tách khỏi DOM**.

**Component** (gợi ý vị trí):
- `src/components/island/island.tsx`: `main` đảo (server).
- `src/components/island/zone.tsx`: phần tử bao khu (server).
- `src/components/island/island-card.tsx`: card kính mờ có `data-route`/`data-side` (server).
- `src/components/island/hero-art.tsx`, `home-house.tsx`, `bike-sprite.tsx`: SVG placeholder (server, `aria-hidden`).
- `src/components/island/island-overlay.tsx` (`"use client"`): đo, dựng đường, vẽ SVG đường, đèn, trang trí, cụm cảnh, xe, khói; chạy vòng rAF. Đây là **client component duy nhất mới** của đợt này.
- `src/components/sections/journey-map.tsx`: bản đồ kiểu game; `journey-section.tsx` dùng nó; xóa `map-slot.tsx`.
- Xóa `frame-layers.tsx`, `scene-background.tsx` và CSS L0–L3, `.content-shell`, `.journey-map`.
- `src/app/[locale]/layout.tsx`: bỏ `FrameLayers` và `content-shell`; header nổi; footer copyright trên biển.
- `src/app/[locale]/page.tsx`: ghép đảo theo mục 5.1.

## 13. Hiệu năng

Tạo `docs/performance-a11y.md` (thêm vào Bản đồ tài liệu của CLAUDE.md), ghi kết quả đo trên **bản build production** (`npm run build && npm run start`), trang `/vi`. **Người implement tự đo**, không cài thêm dependency:

- **Lighthouse:** chạy một lần bằng `npx lighthouse@latest http://localhost:3000/vi --preset=perf --form-factor=mobile --screenEmulation.mobile --output=json --output-path=<scratch>/lh.json --chrome-flags="--headless=new"` (không thêm vào `package.json`; nếu máy không có Chrome, đặt `CHROME_PATH` tới Chromium mà Playwright đã cài). Kiểm tra cờ CLI bằng `npx lighthouse@latest --help` trước khi chạy. Ghi phiên bản Lighthouse đã dùng, LCP, CLS, TBT, tổng JS tải về. Mục tiêu: LCP < 2,5s, CLS < 0,1, JS ≤ ~100KB gzip (D5). Nếu lệnh không chạy được trong môi trường của người implement: ghi rõ vào tài liệu là "chủ dự án đo tay bằng DevTools" kèm các bước, không chặn việc hoàn thành đợt.
- **JS riêng của lớp đảo:** cộng dung lượng nén của các chunk chỉ có ở trang chủ sau thay đổi (so với trước, đọc từ bảng `transferSize` của Lighthouse hoặc từ Playwright `response.request().sizes()`). Mục tiêu ≤ ~12KB gzip.
- **Cuộn mượt (đo tự động):** viết một script Playwright đặt ở `e2e/perf/scroll-fps.ts` (dùng `@playwright/test` sẵn có; **không** nằm trong `npm run test:e2e`, chạy tay bằng `npx playwright test e2e/perf`). Script: mở `/vi` ở 1440×900 và 390×844, bật CPU chậm 4× qua CDP (`Emulation.setCPUThrottlingRate`), cuộn đều từ đầu tới cuối trong 5 giây bằng `mouse.wheel`, đếm khung hình bằng `requestAnimationFrame` trong trang, in ra FPS trung bình và số khung > 50ms. Chạy hai lần: card có blur và card không blur (tắt bằng một class/attribute chỉ dùng cho script đo, hoặc tiêm CSS từ script).
- **Ngưỡng bỏ blur trên card:** nếu ở **mobile 4×** FPS trung bình khi có blur **< 45** *và* thấp hơn bản không blur **≥ 15%**, thì chuyển card sang nền bán trong suốt không blur (`--glass-bg-fallback`), ghi số đo và cập nhật D25. Ngược lại giữ blur.
- Checklist a11y (mục 14) và kết quả axe.

## 14. Accessibility

- Toàn bộ lớp đường/xe/trang trí/cụm cảnh, tranh Hero, nhà, SVG bản đồ: `aria-hidden="true"`, `pointer-events: none`, không nhận focus.
- Heading, landmark, skip link như đợt 1 (một `h1`; `main` chứa mọi section kể cả Liên hệ; `footer` chỉ còn copyright).
- Điểm dừng bản đồ: link có tên truy cập đầy đủ (tên + thời gian), focus thấy rõ ở cả hai theme, Tab đi theo thứ tự thời gian.
- Giảm chuyển động theo mục 7.7.
- Tương phản theo mục 10.2.

## 15. Kiểm thử

Lệnh phải pass: `lint`, `typecheck`, `test`, `test:e2e`, `build`.

**Unit (Vitest)**
- `buildWaypoints`: với dữ liệu card giả cho desktop và mobile, y tăng nghiêm ngặt; điểm đầu/cuối đúng công thức mục 6.2/6.3; với mỗi card, khối chữ Hero (mobile) và thân nhà, mọi mẫu của đường cách hình chữ nhật đó ≥ `nửa độ rộng đường + 4`; zigzag lệch ra xa card.
- `samplePath`: mẫu đầu = mốc đầu, mẫu cuối = mốc cuối; `s` tăng; y không giảm; khoảng cách giữa hai mẫu liên tiếp ≈ `step`.
- `toSvgPath`: đúng số đoạn `C`, bắt đầu bằng `M`.
- `scrollProgress`: 0 ở đầu, 1 ở cuối, kẹp ngoài khoảng, mẫu số ≤ 0 → 0.
- `arcAtProgress`: `p = 0` → 0; `p = 1` → tổng quãng đường; đơn điệu theo `p`.
- `smoothArc`: hội tụ; không vượt đích; `dt = 0` không đổi.
- `bikePose`: đi sang phải → `facing = 1`; sang trái → `−1`; đoạn gần thẳng đứng giữ `facing` cũ; `tilt` luôn trong ±30°; đổi `motion` thì `facing` đảo khi đường có thành phần ngang.
- `placeDecor`: cùng seed → cùng kết quả; không vật nào trong vùng cấm (card, đường); không vượt mật độ/tối đa; nằm trong biên khu.
- `placeLamps`: khoảng cách đều, xen kẽ hai bên, bỏ đèn trong vùng cấm.
- `vignetteSlots`: không giao card và đường; bỏ vùng hẹp hơn 220px.

**E2E (Playwright, bản build production)** — file mới `e2e/island.spec.ts`:
- Ở 1440×900, 1280×650, 390×844, 360×640: lúc tải (`p = 0`) xe nằm trọn trong khung nhìn; desktop: tâm xe trong tranh Hero và trong 50–66% độ rộng đảo.
- Cuộn tới cuối, chờ xe dừng: tâm xe cách điểm trước cửa nhà ≤ 40px.
- Đường không đè card/khối chữ Hero/thân nhà: lấy điểm trên path bằng `getPointAtLength` mỗi 8px, kiểm tra khoảng cách tới từng hình chữ nhật ≥ `nửa độ rộng đường + 4` (sai số 1px). "Tâm xe" trong các test là gốc của phần tử bao xe (điểm trên tim đường). Chạy ở desktop và mobile, `/vi` và `/en`.
- Đổi kích thước 1440 → 390 rồi chờ một frame: kiểm tra lại "đường không đè card".
- Cuộn xuống rồi cuộn lên ở một đoạn đường ngang: `data-facing` đổi dấu.
- `reducedMotion: 'reduce'`: cuộn tới giữa trang, sau 2 frame vị trí xe không đổi thêm trong 300ms; không có puff nào hiện (`opacity > 0`); cây không chạy animation.
- Không có lỗi console.

**E2E sửa/bỏ trong file sẵn có**
- `e2e/layout.spec.ts`: bỏ "road width token" (hoặc sửa theo giá trị mới), "layers are decorative" (thay bằng kiểm tra các lớp trang trí mới `aria-hidden`), "L3 is masked", "header inside frame"; sửa "header sticks" thành header nổi luôn hiện khi cuộn. Giữ: skip link, đổi ngôn ngữ giữ hash, giữ theme đêm, không tràn ngang, axe.
- `e2e/sections.spec.ts`: các test "map slot …" chuyển sang điểm dừng bản đồ mới (điều hướng, "?" về `#contact`, thứ tự Tab, vị trí hiển thị: điểm 1 ở dưới-trái, 2 dưới-phải, 3 trên-phải, "?" trên-trái); "section order" cập nhật vì Liên hệ nằm trong `main`. Giữ các test nội dung, CV, liên hệ, số điện thoại, 320px, axe.

**Kiểm tra bằng mắt** (ghi trong plan, người làm chụp và soát)
- Cuộn toàn trang ở 1440×900 và 390×844, ngày và đêm, VI và EN: đường uốn mượt, không đè chữ; xe lật đúng hướng; khói và cây rung hợp lý; đầu/cuối trang đúng như mục 7.4.

## 16. Phần để người làm tự quyết

- Tên file, tên component và hàm cụ thể (giữ cách chia mục 12).
- Hình dạng chi tiết của các placeholder (Hero, nhà, bản đồ, cây), miễn đúng bố cục và dùng token.
- Giá trị token tạm, miễn đạt AA.
- Cách lắp `IslandCard` với các section sẵn có (bọc ngoài trong `page.tsx` hay bên trong section), miễn `id`, heading và thứ tự DOM giữ nguyên.
- Cách vẽ placeholder cây/nhà nhỏ (DOM hay SVG), miễn chỉ animate `transform`/`opacity`.

## 17. Cập nhật tài liệu khi xong

- `docs/design.md` theo mục 10.3.
- Tạo `docs/performance-a11y.md` (mục 13) và `docs/assets.md` (mục 8.3, kèm danh sách asset từ brief mục 5 với trạng thái "chưa làm").
- CLAUDE.md: Bản đồ tài liệu (thêm hai file mới, bỏ chữ "chưa tạo"), Trạng thái hiện tại (đợt 2 xong, kế tiếp đợt 3).
- `docs/content-guide.md`: sửa câu nhắc tới "Map" cho khớp bản đồ kiểu game nếu cần.
- Quyết định mới phát sinh khi làm: thêm mục vào `docs/decisions.md`.
