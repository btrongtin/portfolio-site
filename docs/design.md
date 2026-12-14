# Design

> Đọc trước khi sửa bất cứ thứ gì thuộc UI. Nguồn sự thật của giá trị token là [`src/app/globals.css`](../src/app/globals.css); bảng dưới ghi lại giá trị hiện tại.
> Mục đánh dấu **(tạm, chốt ở P3)** sẽ được chỉnh lại khi có tranh đảo thật (D10).

## 1. Mood và nguyên tắc

- Một hòn đảo anime nhìn từ trên cao: trời xanh, mây trắng, biển trong. Tươi sáng, gọn.
- Đêm ấm: trời xanh tím, đèn vàng nhỏ, điểm nhấn màu hổ phách.
- **Nội dung trước hiệu ứng.** Nhà tuyển dụng đọc được thông tin chính trong khoảng 30 giây.
- Nội dung nằm trên card kính mờ và bảng gỗ đặt trên nền đảo: đọc được chữ mà vẫn thấy cảnh.

## 2. Màu theo vai trò **(tạm, chốt ở P3)**

Ngày khai báo ở `:root`, đêm ở `.dark`. Component chỉ dùng tên token, không tự rẽ nhánh theo theme.

| Token | Vai trò | Ngày | Đêm |
|---|---|---|---|
| `--background` | Nền component shadcn (nền trang là `--sea`) | `oklch(0.97 0.015 220)` | `oklch(0.19 0.045 275)` |
| `--foreground` | Chữ chính | `oklch(0.26 0.05 255)` | `oklch(0.95 0.015 85)` |
| `--muted-foreground` | Chữ phụ | `oklch(0.42 0.045 250)` | `oklch(0.8 0.03 265)` |
| `--card` | Nền card (không blur) | `oklch(0.995 0.004 90 / 0.86)` | `oklch(0.28 0.045 275 / 0.82)` |
| `--primary` | Hành động chính (đỏ Z2 / đèn vàng) | `oklch(0.5 0.19 28)` | `oklch(0.82 0.13 75)` |
| `--primary-foreground` | Chữ trên `--primary` | `oklch(0.99 0.01 80)` | `oklch(0.22 0.04 60)` |
| `--secondary` | Chip, nền phụ | `oklch(0.93 0.035 220)` | `oklch(0.34 0.05 275)` |
| `--muted` | Khối placeholder, hover | `oklch(0.93 0.025 220)` | `oklch(0.33 0.045 275)` |
| `--border` | Đường kẻ | `oklch(0.45 0.06 240 / 0.28)` | `oklch(0.95 0.02 85 / 0.14)` |
| `--ring` | Vòng focus | `oklch(0.45 0.13 250)` | `oklch(0.82 0.13 75)` |

Token của đảo (giá trị ở `globals.css`, đều là `oklch`):

| Token | Vai trò |
|---|---|
| `--sea`, `--sea-foam`, `--coast` | Biển, chấm bọt và vòng bọt, viền cát quanh đảo |
| `--zone-beach`, `-park`, `-market`, `-fun`, `-city`, `-build`, `-home` | Màu placeholder từng khu |
| `--road-surface`, `--road-edge`, `--road-line` | Mặt đường, lề, vạch giữa |
| `--lamp`, `--lamp-glow`, `--window-light` | Đèn đường, quầng sáng ban đêm, cửa sổ |
| `--decor-tree`, `--decor-building`, `--vignette-placeholder` | Trang trí placeholder |
| `--smoke` | Khói pô (sprite xe là ảnh tách lớp) |
| `--night-overlay` | Lớp phủ đêm trên khu đã có art (hiện chỉ phố chợ): ngày `transparent`, đêm `oklch(0.2 0.1 270 / 0.6)` (D24) |
| `--bike-night-dim` | Độ sáng sprite xe: ngày 1, đêm 0,8 (`filter: brightness()` tĩnh) |
| `--hero-fade-from`, `--hero-fade-to` | Mép trái tranh Hero desktop: điểm bắt đầu hiện và điểm hiện đủ (ngày 0% và 26%, đêm 12% và 36%) |
| `--card-shadow` | Bóng của card, điểm dừng bản đồ, bảng, giấy và đinh |

### Bảng gỗ và giấy (đợt 3)

| Token | Vai trò | Ngày | Đêm |
|---|---|---|---|
| `--board-wood` | Mặt bảng (ván ngang) | `oklch(0.79 0.085 72)` | `oklch(0.42 0.055 65)` |
| `--board-wood-edge` | Khung bảng, khe ván, mép mái | `oklch(0.52 0.08 58)` | `oklch(0.31 0.045 55)` |
| `--board-roof` | Mái ngói | `oklch(0.54 0.13 33)` | `oklch(0.36 0.08 35)` |
| `--board-leg` | Hai chân bảng, viền tối của đinh | `oklch(0.45 0.07 55)` | `oklch(0.28 0.04 55)` |
| `--paper` | Nền giấy | `oklch(0.985 0.015 95)` | `oklch(0.87 0.035 82)` |
| `--paper-foreground` | Chữ chính trên giấy | `oklch(0.28 0.05 255)` | `oklch(0.27 0.045 265)` |
| `--paper-muted` | Chữ phụ trên giấy, họa tiết placeholder | `oklch(0.45 0.045 255)` | `oklch(0.42 0.045 262)` |
| `--pin` | Đinh đỏ; viền khối Kết quả trong dialog | `oklch(0.57 0.2 29)` | `oklch(0.52 0.17 29)` |
| `--ground-shadow` | Bóng bảng đổ xuống nền | `oklch(0.3 0.07 140 / 0.42)` | `oklch(0.1 0.03 275 / 0.55)` |
| `--scrim` | Nền tối sau dialog | `oklch(0.26 0.05 255 / 0.55)` | `oklch(0.1 0.03 275 / 0.7)` |

Giấy sáng ở cả hai theme. Trong `.board-paper`, `.paper-sway`, `.dialog-sheet`, các token `--foreground`, `--muted-foreground`, `--muted`, `--secondary`, `--secondary-foreground` được gán lại theo giấy, nên component con không cần biết mình nằm trên giấy. `.dialog-sheet` gán thêm `--primary` (= `--pin`), `--ring` (= `--paper-foreground`), `--border`.

Tương phản tính từ token (2026-12-14):

| Cặp | Ngày | Đêm |
|---|---|---|
| Chữ chính trên giấy | 13,99:1 | 10,19:1 |
| Chữ phụ trên giấy | 7,12:1 | 5,71:1 |
| Chữ chính trên khối Kết quả (`--muted`) | 10,39:1 | 7,70:1 |
| Chữ trên chip stack (`--secondary`) | 11,84:1 | 8,71:1 |
| Vòng focus của tờ giấy trên gỗ (cả khe ván), cần 3:1 | 3,13:1 | 4,83:1 |

Không đặt chữ phụ lên `--muted` của giấy: ban đêm chỉ đạt 4,32:1.

Các token shadcn còn lại (`--popover`, `--accent`, `--input`, …) đi theo cùng tông; `--chart-*` và `--sidebar-*` giữ mặc định, chưa dùng.

**Yêu cầu tương phản:** chữ đạt WCAG AA 4.5:1 trên card, giấy, Hero, header và biển ở cả hai theme; vòng focus đạt 3:1. Giá trị thấp nhất, đo trên điểm ảnh thật phía sau chữ Hero (`e2e/hero-contrast.spec.ts`): ngày 4,81:1 (đoạn giới thiệu ở 2560px, lấn lên mép mờ của tranh), đêm 4,64:1 (chữ phụ trên `--zone-beach`). Khi đổi nền, tranh Hero hay bố cục Hero, chạy lại test này: phép tính từ token và axe không thấy tranh.

`--zone-beach` là màu nền quanh tranh Hero: ngày theo màu cát trong tranh, đêm là xám xanh `oklch(0.41 0.035 250)` theo tranh đêm (D37).

> axe không tính được lớp kính, nó so chữ với `--background`. Khi đổi màu, phải tự tính tương phản sau khi chồng `--glass-bg` lên màu khu xấu nhất.

## 3. Typography **(font tạm, chốt ở P3)**

- Font: **Be Vietnam Pro** qua `next/font/google`, subset `latin` + `vietnamese`, weight 400/500/600/700, biến `--font-sans`.
- Thang chữ (mặc định Tailwind):

| Dùng cho | Class | Cỡ / line-height |
|---|---|---|
| `h1` Hero | `text-6xl md:text-7xl font-bold` | 60/60 → 72/72 px |
| `h2` section | `text-2xl md:text-3xl font-semibold` | 24/32 → 30/36 px |
| `h3` project (tờ giấy) | `text-base font-semibold` | 16/24 px |
| Tên project trong dialog | `text-2xl leading-tight font-semibold` | 24/30 px |
| Thân bài | `text-base leading-relaxed` | 16/26 px |
| Phụ, nhãn, chip | `text-sm` / `text-xs` | 14/20, 12/16 px |

- Đoạn văn dài giới hạn khoảng 70 ký tự (`max-w-prose`).
- Nhãn viết thường hoặc hoa đầu câu, không viết hoa giãn chữ.

**Nối các phần chữ:** không dùng dấu chấm giữa (U+00B7). Dùng dấu phẩy, dấu hai chấm, hoặc tách dòng (D28).

## 4. Kính mờ

| Token | Ngày | Đêm |
|---|---|---|
| `--glass-bg` | `oklch(0.985 0.01 220 / 0.8)` | `oklch(0.22 0.04 275 / 0.8)` |
| `--glass-bg-fallback` | cùng màu, alpha `0.95` | cùng màu, alpha `0.95` |
| `--glass-border` | `oklch(1 0 0 / 0.7)` | `oklch(0.95 0.03 85 / 0.16)` |
| `--glass-blur` | `14px` | `14px` |
| `--header-bg` | `oklch(0.99 0.008 220 / 0.9)` | `oklch(0.24 0.045 275 / 0.9)` |
| `--header-bg-fallback` | cùng màu, alpha `0.98` | cùng màu, alpha `0.98` |

- `backdrop-filter` chỉ còn ở **header và card kính** (Hành trình, Lời tựa, Liên hệ; D25). Bảng công ty, giấy và dialog đều đục. Đã đo ở đợt 2: giữ blur ([performance-a11y.md](performance-a11y.md)).
- Trình duyệt không hỗ trợ `backdrop-filter` dùng các token `-fallback` (`@supports`).

## 5. Khoảng cách, bo góc, bóng

| Token | Giá trị (mobile; từ `48rem`) | Class |
|---|---|---|
| `--road-width` | `24px`; `36px` | `top-road` |
| `--road-gutter` | `3.5rem` (dải cho đường trên mobile) | `w-road-gutter` |
| `--sea-top` | `5.5rem`; `6.875rem` | `pt-sea-top` |
| `--island-inset` | `0.625rem`; `clamp(0px, 4vw, 4rem)` | |
| `--island-radius` | bo góc đảo, bản desktop lớn hơn | |
| `--header-inset` | `0.75rem` | `top-header-inset`, `inset-x-header-inset` |
| `--header-height` | `4rem` | `h-header` |
| `--content-max-width` | `72rem` | `max-w-content` |
| `--radius` | `0.875rem` | `rounded-lg`, `rounded-xl`, … |

- Khoảng cách trong component dùng thang spacing của Tailwind, không dùng giá trị tùy ý.
- Toạ độ tính bằng JS (đèn, cây, cụm cảnh, xe) được dùng inline style số.
- Bóng: thang `shadow-*` hoặc `--card-shadow`, mức nhẹ.

## 6. Motion

| Token | Giá trị |
|---|---|
| `--duration-fast` | `150ms` |
| `--duration-base` | `250ms` |
| `--duration-slow` | `800ms` |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--duration-wobble` | `1100ms` (tờ giấy phất phơ khi hover) |
| `--ease-wobble` | `cubic-bezier(0.3, 0.6, 0.4, 1)` |

- Chỉ animate `transform` và `opacity`.
- `scroll-behavior: smooth` tắt khi `prefers-reduced-motion: reduce`.
- Hiệu ứng theo bảng A1–A13 trong [brief](portfolio-brief.md); cột "Reduced motion" là bắt buộc. Đợt 2 đã có A2 (cây đung đưa), A3 (cây rung), A5 (đèn nhấp nháy đêm), A8 (khói pô) và xe chạy theo cuộn.
- Tờ giấy project lắc một lần quanh đinh khi hover, chỉ với `(hover: hover) and (pointer: fine)`; giảm chuyển động thì chỉ đổi bóng.
- Dialog mở và đóng bằng `opacity` và `scale(0.96 → 1)`, nền tối đổi `opacity`, `--duration-base`; giảm chuyển động thì không hiệu ứng.
- Vòng focus hiện ngay, không transition.

## 7. Bố cục đảo

`body` là biển. `main[data-island]` là hòn đảo, gồm các khu `[data-zone]` theo thứ tự `beach, park, market, fun, city, build, home`; `footer` nằm trên biển bên dưới.

| Lớp trong đảo, từ dưới lên | z |
|---|---|
| Nền khu, tranh Hero, nhà | không đặt (khu `relative`, không `z-index`) |
| `.island-overlay`, theo thứ tự: đường → cây và nhà nhỏ (decor) → lớp phủ đêm → cụm cảnh (vignette) → đèn → khói → xe | 1 |
| `.island-card`, `.notice-board`, khối chữ Hero | 2 |

Trong `.island-overlay` các lớp chồng theo thứ tự DOM: lớp phủ đêm chỉ tối phần nằm trước nó (nền, đường, decor), còn tranh, đèn, khói và xe nằm trên (xe tự giảm sáng bằng `--bike-night-dim`). Tranh có bản đêm (Hero, cụm cảnh) đổi file theo `.dark` bằng CSS, component không rẽ nhánh theo theme.

Header `fixed` z 40 (ngoài đảo), skip link và dialog z 50. `html` có `scroll-padding-top` bằng inset + header + `1rem`.

**Đọc layout** chỉ ở hai chỗ, đều ngoài handler cuộn và vòng rAF của xe (mỗi frame chỉ đọc thêm `window.scrollY`): [`measure.ts`](../src/components/island/measure.ts) (khi mount, khi font tải xong, khi `ResizeObserver` báo) và phần lưu `scrollHeight`/`innerHeight` trong [`ride.ts`](../src/components/island/ride.ts). Toán đường nằm trong [`src/lib/route/`](../src/lib/route), không đụng DOM.

Các khối đường cần biết mang `data-route` (`card` + `data-side`, `hero-text`, `hero-art`, `house`). Card và bảng mới phải có các thuộc tính này.

## 8. Component patterns

- **`IslandCard`:** card kính mờ so le, `side="left" | "right"`, dùng cho Hành trình, Lời tựa, Liên hệ. Desktop rộng `min(44rem, 58%)`, mobile chừa `--road-gutter`.
- **`NoticeBoard`:** bảng gỗ cho ba khu công ty, cùng `side` và độ rộng như `IslandCard`. Mái ngói, khung ván, hai chân, bóng đổ, tất cả bằng CSS. Phần tử gốc mang `data-route="card"` và bao cả mái lẫn chân để đường tránh trọn tấm bảng. Trên cùng là tờ giấy lớn (`.board-paper`, hai đinh, nghiêng −0,6°) chứa tên công ty, vai trò, thời gian, stack.
- **Tờ giấy project (`.paper-sheet`):** một `<button>` mở dialog; ảnh 4:3 (hoặc khối placeholder) có nhãn *Ảnh minh họa*, `h3` tên, một dòng impact tối đa 5 dòng. Một đinh đỏ giữa mép trên; nghiêng tĩnh −2,5°, 1,8°, −1° theo thứ tự. Số cột theo độ rộng bảng (container query): từ 36rem 3 cột, từ 26rem 2 cột, hẹp hơn 1 cột.
- **Dialog project:** shadcn `Dialog` (Base UI), một dialog cho mỗi bảng, là tờ giấy ngang có đinh và nút đóng góc trên phải. Rộng tối đa `48rem`; từ 40rem hai cột (ảnh trái, chữ phải), hẹp hơn một cột và cuộn bên trong. Thứ tự chữ: công ty và thời gian, tên, khối Kết quả (viền trái `--primary`), mô tả, Phần mình làm, chip stack, link nếu project công khai. Chân dialog dính đáy: Trước, vị trí, Tiếp. Đóng bằng nút, Esc hoặc bấm ra ngoài; focus về tờ giấy của project đang xem. Code dialog chỉ tải ở lần mở đầu tiên (D31).
- **Điểm dừng bản đồ (`.map-node`):** cả viên là một `<a>`; huy hiệu số, tên, thời gian. Khi bản đồ hẹp hơn `28rem` chỉ hiện huy hiệu, chữ thành `sr-only` và có danh sách chú thích bên dưới. Hover/focus đổi viền `--primary`, `scale(1.06)`.
- **Chip stack:** shadcn `Badge`, cho phép xuống dòng.
- **Nút:** shadcn `Button`. Link trông như nút dùng `<a className={buttonVariants(...)}>`.
- **Link ngoài:** `ExternalLink` (`target="_blank"`, có chữ ẩn "(mở tab mới)"). Đừng đặt `aria-label` lên nó, vì sẽ che mất chữ ẩn; dùng `<span className="sr-only">` bên trong.
- **Tranh Hero (`.hero-art`):** ba `next/image` cùng khung: ngày, đêm và lớp ánh đèn; CSS `.dark` chọn ảnh nào hiện. `object-fit: cover`, neo dưới; vị trí ngang tính theo cỡ khung để xe đậu trên bãi lát hoặc gạch lát, `--hero-lift` nâng tranh khỏi đáy khung (1rem trên mobile, 1,5rem khi cửa sổ thấp, 0 trên desktop) (D37). Mờ mép bằng `mask-image`: mép trên (mobile) hoặc mép trái (desktop, từ `--hero-fade-from` đến `--hero-fade-to`: ngày 0% đến 26%, đêm 12% đến 36%, D42), cộng mép dưới (8% trên mobile, 12% trên desktop). Đổi tranh thì kiểm lại `e2e/art.spec.ts`.

## 9. Không làm

- Không màu hex, không giá trị tùy ý (`p-[13px]`) trong component.
- Không đặt thông tin nội dung vào ảnh. Ảnh chỉ được có chữ trang trí tiếng Anh; ảnh project, bản đồ, texture, cây và xe không có chữ (D30).
- Không thêm thư viện UI ngoài shadcn/Base UI, không Radix.
- `backdrop-filter` chỉ dùng cho header và card kính (D25), luôn có fallback.
- Không animate thuộc tính ngoài `transform`/`opacity`.
