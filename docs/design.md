# Design

> Đọc trước khi sửa bất cứ thứ gì thuộc UI. Nguồn sự thật của giá trị token là [`src/app/globals.css`](../src/app/globals.css); bảng dưới ghi lại giá trị hiện tại.
> Mục đánh dấu **(tạm, chốt ở P3)** sẽ được chỉnh lại khi có tranh đảo thật (D10).

## 1. Mood và nguyên tắc

- Một hòn đảo anime nhìn từ trên cao: trời xanh, mây trắng, biển trong. Tươi sáng, gọn.
- Đêm ấm: trời xanh tím, đèn vàng nhỏ, điểm nhấn màu hổ phách.
- **Nội dung trước hiệu ứng.** Nhà tuyển dụng đọc được thông tin chính trong khoảng 30 giây.
- Nội dung nằm trên các card kính mờ đặt trên nền đảo: đọc được chữ mà vẫn thấy cảnh.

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
| `--smoke`, `--bike-body`, `--bike-tire`, `--bike-rider`, `--bike-skin` | Khói và sprite xe |
| `--card-shadow` | Bóng của card và điểm dừng bản đồ |

Các token shadcn còn lại (`--popover`, `--accent`, `--input`, …) đi theo cùng tông; `--chart-*` và `--sidebar-*` giữ mặc định, chưa dùng.

**Yêu cầu tương phản:** chữ đạt WCAG AA 4.5:1 trên card, Hero, header và biển ở cả hai theme; vòng focus đạt 3:1. Giá trị thấp nhất: ngày 5,01:1, đêm 4,81:1 (chữ phụ ở Hero trên `--zone-park`).

> axe không tính được lớp kính, nó so chữ với `--background`. Khi đổi màu, phải tự tính tương phản sau khi chồng `--glass-bg` lên màu khu xấu nhất.

## 3. Typography **(font tạm, chốt ở P3)**

- Font: **Be Vietnam Pro** qua `next/font/google`, subset `latin` + `vietnamese`, weight 400/500/600/700, biến `--font-sans`.
- Thang chữ (mặc định Tailwind):

| Dùng cho | Class | Cỡ / line-height |
|---|---|---|
| `h1` Hero | `text-5xl md:text-6xl font-bold` | 48/48 → 60/60 px |
| `h2` section | `text-2xl md:text-3xl font-semibold` | 24/32 → 30/36 px |
| `h3` project | `text-lg font-semibold` | 18/28 px |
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

- `backdrop-filter` chỉ dùng cho **header và card nội dung** (D25). Đã đo ở đợt 2: giữ blur ([performance-a11y.md](performance-a11y.md)).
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

- Chỉ animate `transform` và `opacity`.
- `scroll-behavior: smooth` tắt khi `prefers-reduced-motion: reduce`.
- Hiệu ứng theo bảng A1–A13 trong [brief](portfolio-brief.md); cột "Reduced motion" là bắt buộc. Đợt 2 đã có A2 (cây đung đưa), A3 (cây rung), A5 (đèn nhấp nháy đêm), A8 (khói pô) và xe chạy theo cuộn.
- Vòng focus hiện ngay, không transition.

## 7. Bố cục đảo

`body` là biển. `main[data-island]` là hòn đảo, gồm các khu `[data-zone]` theo thứ tự `beach, park, market, fun, city, build, home`; `footer` nằm trên biển bên dưới.

| Lớp trong đảo, từ dưới lên | z |
|---|---|
| Nền khu, tranh Hero, nhà | không đặt (khu `relative`, không `z-index`) |
| `.island-overlay`: cụm cảnh → đường → đèn, cây, nhà nhỏ → khói → xe | 1 |
| `.island-card`, khối chữ Hero | 2 |

Header `fixed` z 40 (ngoài đảo), skip link z 50. `html` có `scroll-padding-top` bằng inset + header + `1rem`.

**Đọc layout** chỉ ở hai chỗ, đều ngoài handler cuộn và vòng rAF của xe (mỗi frame chỉ đọc thêm `window.scrollY`): [`measure.ts`](../src/components/island/measure.ts) (khi mount, khi font tải xong, khi `ResizeObserver` báo) và phần lưu `scrollHeight`/`innerHeight` trong [`ride.ts`](../src/components/island/ride.ts). Toán đường nằm trong [`src/lib/route/`](../src/lib/route), không đụng DOM.

Các khối đường cần biết mang `data-route` (`card` + `data-side`, `hero-text`, `hero-art`, `house`). Card mới phải có các thuộc tính này.

## 8. Component patterns

- **`IslandCard`:** card kính mờ so le, `side="left" | "right"`, chip nhãn khu ở đầu. Desktop rộng `min(44rem, 58%)`, mobile chừa `--road-gutter`.
- **Điểm dừng bản đồ (`.map-node`):** cả viên là một `<a>`; huy hiệu số, tên, thời gian. Khi bản đồ hẹp hơn `28rem` chỉ hiện huy hiệu, chữ thành `sr-only` và có danh sách chú thích bên dưới. Hover/focus đổi viền `--primary`, `scale(1.06)`.
- **Card project:** shadcn `Card`; `h3`, mô tả, "Phần mình làm", "Kết quả" (nhấn mạnh hơn), chip stack. Project private có khối `aspect-video` nền token với nhãn *Ảnh minh họa*.
- **Chip stack:** shadcn `Badge`, cho phép xuống dòng.
- **Nút:** shadcn `Button`. Link trông như nút dùng `<a className={buttonVariants(...)}>`.
- **Link ngoài:** `ExternalLink` (`target="_blank"`, có chữ ẩn "(mở tab mới)"). Đừng đặt `aria-label` lên nó, vì sẽ che mất chữ ẩn; dùng `<span className="sr-only">` bên trong.

## 9. Không làm

- Không màu hex, không giá trị tùy ý (`p-[13px]`) trong component.
- Không chữ nằm trong ảnh.
- Không thêm thư viện UI ngoài shadcn/Base UI, không Radix.
- `backdrop-filter` chỉ dùng cho header và card nội dung (D25), luôn có fallback.
- Không animate thuộc tính ngoài `transform`/`opacity`.
