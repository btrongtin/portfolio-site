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
| `--background` | Nền trang dưới L0 | `oklch(0.97 0.015 220)` | `oklch(0.19 0.045 275)` |
| `--foreground` | Chữ chính | `oklch(0.26 0.05 255)` | `oklch(0.95 0.015 85)` |
| `--muted-foreground` | Chữ phụ | `oklch(0.42 0.045 250)` | `oklch(0.8 0.03 265)` |
| `--card` | Nền card (không blur) | `oklch(0.995 0.004 90 / 0.86)` | `oklch(0.28 0.045 275 / 0.82)` |
| `--primary` | Hành động chính (đỏ Z2 / đèn vàng) | `oklch(0.5 0.19 28)` | `oklch(0.82 0.13 75)` |
| `--primary-foreground` | Chữ trên `--primary` | `oklch(0.99 0.01 80)` | `oklch(0.22 0.04 60)` |
| `--secondary` | Chip, nền phụ | `oklch(0.93 0.035 220)` | `oklch(0.34 0.05 275)` |
| `--muted` | Khối placeholder, hover | `oklch(0.93 0.025 220)` | `oklch(0.33 0.045 275)` |
| `--border` | Đường kẻ | `oklch(0.45 0.06 240 / 0.28)` | `oklch(0.95 0.02 85 / 0.14)` |
| `--ring` | Vòng focus | `oklch(0.45 0.13 250)` | `oklch(0.82 0.13 75)` |
| `--scene-bg` | Nền placeholder L0/L3 | gradient trời → biển | gradient trời đêm, chân trời ấm |

Các token shadcn còn lại (`--popover`, `--accent`, `--input`, …) đi theo cùng tông; `--chart-*` và `--sidebar-*` giữ mặc định, chưa dùng.

**Yêu cầu tương phản:** chữ đạt WCAG AA 4.5:1 trên kính, header và card ở cả hai theme; vòng focus đạt 3:1. Giá trị hiện tại thấp nhất là 5.4:1 (`--primary` trên kính, ngày).

> axe không tính được lớp kính (phần tử anh em nằm cố định phía sau), nó so chữ với `--background`. Khi đổi màu, phải tự tính tương phản sau khi chồng `--glass-bg` lên điểm xấu nhất của `--scene-bg`.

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

## 4. Kính mờ

> **Sẽ thay ở đợt 2** (concept đảo dọc, D20/D25). Mục này mô tả code đợt 1; đợt 2 viết lại theo [spec đợt 2](superpowers/specs/2026-12-13-vertical-island-greybox-design.md).

| Token | Ngày | Đêm |
|---|---|---|
| `--glass-bg` | `oklch(0.985 0.01 220 / 0.8)` | `oklch(0.22 0.04 275 / 0.8)` |
| `--glass-bg-fallback` | cùng màu, alpha `0.95` | cùng màu, alpha `0.95` |
| `--glass-border` | `oklch(1 0 0 / 0.7)` | `oklch(0.95 0.03 85 / 0.16)` |
| `--glass-blur` | `14px` | `14px` |
| `--header-bg` | `oklch(0.99 0.008 220 / 0.9)` | `oklch(0.24 0.045 275 / 0.9)` |
| `--header-bg-fallback` | cùng màu, alpha `0.98` | cùng màu, alpha `0.98` |

- **Chỉ có 2 lớp `backdrop-filter`: L1 và header.** Không blur card hay section.
- Trình duyệt không hỗ trợ `backdrop-filter` dùng các token `-fallback` (`@supports`).

## 5. Khoảng cách, bo góc, bóng

> **Sẽ thay ở đợt 2** (concept đảo dọc, D20/D25). Mục này mô tả code đợt 1; đợt 2 viết lại theo [spec đợt 2](superpowers/specs/2026-12-13-vertical-island-greybox-design.md).

| Token | Giá trị | Class |
|---|---|---|
| `--road-width` | `26px`; từ `48rem`: `56px` | `top-road`, `left-road` |
| `--frame-radius` | `1.5rem` | `rounded-t-frame` |
| `--frame-padding` | `clamp(1.5rem, 4vw, 3rem)` | `p-frame`, `px-frame` |
| `--header-height` | `4rem` | `h-header` |
| `--content-max-width` | `72rem` | `max-w-content` |
| `--radius` | `0.875rem` | `rounded-lg`, `rounded-xl`, … |

- `--frame-padding` luôn `>= --frame-radius`, để nội dung không đi vào vùng góc bo (lỗ của L3 là chữ nhật góc vuông).
- Khoảng cách trong component dùng thang spacing của Tailwind, không dùng giá trị tùy ý.
- Bóng: chỉ dùng thang `shadow-*` có sẵn, mức nhẹ. Phần tử đang ẩn ngoài màn hình không được có bóng.

## 6. Motion

| Token | Giá trị |
|---|---|
| `--duration-fast` | `150ms` |
| `--duration-base` | `250ms` |
| `--duration-slow` | `800ms` |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |

- Chỉ animate `transform` và `opacity`.
- `scroll-behavior: smooth` tắt khi `prefers-reduced-motion: reduce`.
- Hiệu ứng theo bảng A1–A13 trong [brief](portfolio-brief.md); cột "Reduced motion" là bắt buộc. Đợt 1 chưa có hiệu ứng nào trong bảng.
- Vòng focus hiện ngay, không transition.

## 7. Bố cục 4 lớp

> **Sẽ thay ở đợt 2** (concept đảo dọc, D20/D25). Mục này mô tả code đợt 1; đợt 2 viết lại theo [spec đợt 2](superpowers/specs/2026-12-13-vertical-island-greybox-design.md).

| Lớp | Định vị | z | Nội dung |
|---|---|---|---|
| L0 `[data-layer="L0"]` | `fixed`, `inset: 0` | 0 | `<SceneBackground />` |
| L1 `[data-layer="L1"]` | `fixed`, `inset: var(--road-width)` | 0 (sau L0 trong DOM) | Tấm kính: nền, blur, viền, bo góc |
| L2 `.content-shell` | `relative`, `padding: var(--road-width)` | 10 | Header dính + `main` + `footer`, cuộn bằng window |
| L3 `[data-layer="L3"]` | `fixed`, `inset: 0` | 20 | Vẽ lại `<SceneBackground />`, mask còn dải viền. Đợt 2 vẽ đường và xe ở đây |

L0, L1, L3 đều `aria-hidden` và `pointer-events: none`. Skip link nằm ở z 30.

```css
[data-layer="L3"] {
  padding: var(--road-width);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
```

Header nằm trong khung, `sticky` ở `top: var(--road-width)`. `html` có `scroll-padding-top` bằng viền + header + `1rem`, áp cho cả anchor lẫn focus bằng bàn phím.

## 8. Component patterns

> **Sẽ thay ở đợt 2** (concept đảo dọc, D20/D25). Mục này mô tả code đợt 1; đợt 2 viết lại theo [spec đợt 2](superpowers/specs/2026-12-13-vertical-island-greybox-design.md).

- **Slot Map:** cả khối là một `<a>`; tên, vai trò, thời gian. Hover chỉ đổi nhẹ nền/viền. Focus dùng `--ring`.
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
