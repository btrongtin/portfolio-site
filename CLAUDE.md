# CLAUDE.md

Portfolio cá nhân "Island Journey" của Tín (Frontend Engineer; tên hiển thị luôn là "Tín", có dấu, ở mọi ngôn ngữ). Cả trang là một hòn đảo anime dọc, nhìn từ trên cao; trên đảo là thành phố biển Nhật kiểu Shonan (D33). Chibi Tín lái Kawasaki Z2 đỏ chạy trên con đường uốn lượn từ Hero xuống tới ngôi nhà cuối trang, theo tiến độ cuộn (D20).

**Ưu tiên số một:** nhà tuyển dụng đọc được thông tin trong ~30 giây. Hiệu ứng phải nhẹ và không được làm chậm trang. Khi phải chọn giữa nội dung/hiệu năng và hiệu ứng, chọn nội dung/hiệu năng.

## Bản đồ tài liệu

Đọc trước khi làm việc liên quan:

| File | Khi nào đọc |
|---|---|
| [docs/portfolio-brief.md](docs/portfolio-brief.md) | Tầm nhìn sản phẩm, cấu trúc trang, spec animation A1–A13, danh sách asset |
| [docs/decisions.md](docs/decisions.md) | Các quyết định đã chốt. **Được ưu tiên hơn brief khi có mâu thuẫn** |
| [docs/design.md](docs/design.md) | Trước khi sửa bất cứ thứ gì thuộc UI: token, typography, kính mờ, motion |
| `docs/superpowers/specs/*.md` | Spec/design đã duyệt cho từng phần (car path, layout, theme, i18n…) |
| `docs/superpowers/plans/*.md` | Plan implement đã duyệt. **Người implement làm đúng theo plan** |
| [docs/content-guide.md](docs/content-guide.md) | Schema dữ liệu công ty/project, cách viết impact, quy tắc NDA |
| [docs/assets.md](docs/assets.md) | Danh sách asset kèm trạng thái, nguồn, prompt, giấy phép; kích thước vùng cụm cảnh |
| [docs/performance-a11y.md](docs/performance-a11y.md) | Ngân sách hiệu năng, checklist a11y, kết quả Lighthouse |

## Trạng thái hiện tại

- Đợt 1 (nền móng) xong. Concept đã đổi sang **đảo dọc** (D20), giữ code đợt 1 (D21). Lộ trình mới ở D26.
- Đợt 2 (greybox đảo dọc) xong.
- Đợt 3 (thử art) xong. Kế tiếp: đợt 4. Đợt 3: spec `docs/superpowers/specs/2026-12-13-art-trial-design.md`, plan `docs/superpowers/plans/2026-12-13-art-trial.md`.

## Stack

- Next.js App Router, TypeScript (strict), Tailwind CSS, `next-intl`.
- **shadcn/ui với Base UI làm primitives (không dùng Radix)** (D12).
  - Scaffold bằng shadcn CLI, template Next.js, base là Base UI. Tra docs shadcn hiện hành để lấy đúng lệnh và cờ.
  - Thêm component bằng `npx shadcn@latest add <component>`. Không viết lại tay những component shadcn đã có.
  - Component shadcn nằm trong repo nên được phép sửa, nhưng mọi chỉnh sửa vẫn phải dùng token.
  - Không cài thêm Radix hay thư viện UI khác song song.
- Deploy trên host hỗ trợ Next.js: mặc định Vercel, dự phòng Netlify. **Không dùng `output: 'export'`.**
- Các trang render tĩnh lúc build (`generateStaticParams`). Chỉ middleware/proxy của next-intl chạy ở runtime.
- **Không dùng Three.js** hay thư viện animation nặng. Lớp ảnh + CSS + một ít JS là đủ.
- API của Next.js, next-intl và Tailwind thay đổi giữa các phiên bản (ví dụ middleware/proxy, cách cấu hình Tailwind). **Tra docs hiện hành (Context7) trước khi viết config hay dùng API**, đừng dựa vào trí nhớ.

## Lệnh

Node 24, npm.

```
npm run dev        # server dev, http://localhost:3000
npm run build      # build production
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # unit test (Vitest)
npm run test:e2e   # e2e (Playwright), tự build và chạy bản production ở cổng 3000
npm run format     # Prettier
```

- Đặt `ENABLE_STYLEGUIDE=1` lúc build để bật trang nội bộ `/[locale]/styleguide`.
- `test:e2e` dùng lại server đang chạy sẵn ở cổng 3000: tắt `npm run dev` trước khi chạy.

## Luật bắt buộc

### Nội dung và i18n

- **Mọi chữ hiển thị đi qua `next-intl`** (trừ chữ trang trí nằm trong ảnh), có đủ VI và EN. Locale mặc định là `vi`, route có tiền tố `/vi` và `/en`. Chữ trong ảnh asset chỉ là trang trí cảnh bằng tiếng Anh, không chứa thông tin nội dung, thương hiệu hay logo (D30); ảnh project, bản đồ, texture, cây và xe không có chữ.
- Không dùng dấu chấm giữa (U+00B7) để nối các phần chữ; dùng dấu phẩy, dấu hai chấm hoặc tách dòng (D28).
- Nội dung (công ty, project, link CV, email, mạng xã hội) nằm trong file cấu hình/dữ liệu có kiểu TypeScript, **không hard-code trong component**.
- Dữ liệu mock gắn cờ `isMock`. Trong giai đoạn dev chưa chặn. Cơ chế chặn khi deploy production sẽ thêm trước khi ra mắt (D9).
- Project private chỉ dùng ảnh minh họa ở mức khái niệm, gắn nhãn *illustration*, không lộ UI hay flow thật (NDA).
- Thứ tự công ty từ cũ đến mới, khớp với slot trên Map:
  1. Geocomply (05/2022 – 06/2024): slot dưới trái
  2. Saola Labs (07/2024 – 03/2025): slot dưới phải
  3. Vietnam Silicon (05/2025 – nay): slot trên phải
  4. "?": slot trên trái
- Nguồn nội dung là `local/master-cv.md` (D16, gitignored, không commit). **Không đưa lên trang:** số điện thoại, tên thật của sản phẩm nội bộ, và các số liệu CV đánh dấu là chưa chắc chắn nếu chưa được duyệt.

### Design và theme

- **Khi implement hoặc chỉnh UI, dùng skill `hallmark`** (D17). Các luật trong mục này và mục Animation vẫn được ưu tiên. Nếu có mâu thuẫn thì báo lại chủ dự án.
- Mọi màu, khoảng cách, bo góc, bóng, motion phải dùng **design token** (CSS variables đặt tên theo vai trò, có giá trị riêng cho ngày và đêm). Không dùng màu hex hay giá trị tùy ý kiểu `p-[13px]` trong component.
- Token của shadcn (`--background`, `--primary`, …) là lớp nền. Token riêng của dự án khai báo thêm theo cùng cách.
- Đêm = class `.dark` trên `<html>`, ngày = mặc định (D12).
- Component không tự rẽ nhánh theo ngày/đêm. Khi đổi theme chỉ có giá trị token thay đổi.
- Theme được set bằng inline script **trước khi hydrate** để không bị nháy. Thứ tự ưu tiên: lựa chọn đã lưu trong localStorage, sau đó đến giờ địa phương (6:00–18:00 là ngày).
- Chỉ có 2 theme ngày và đêm, không có hoàng hôn.

### Animation và hiệu năng

- Chỉ animate `transform` và `opacity`.
- Phải tôn trọng `prefers-reduced-motion`: xe nhảy thẳng tới vị trí, mọi loop dừng. Cột "Reduced motion" trong bảng A1–A13 của brief là yêu cầu bắt buộc, không phải tùy chọn.
- Dừng mọi vòng `requestAnimationFrame` và loop khi tab bị ẩn (`visibilitychange`).
- Lắng nghe scroll ở chế độ passive. Gom việc cập nhật vào một vòng rAF, không đọc layout bên trong handler scroll.
- Hiệu ứng scroll-driven bằng CSS phải có fallback: trình duyệt không hỗ trợ thì nội dung vẫn hiện bình thường.
- Ngân sách: LCP < 2,5s trên 4G; ảnh nền ban đầu ≤ ~400KB mỗi bố cục; JS ≤ ~190KB gzip tới hết đợt 4, tối ưu ở đợt 5 (D31).
- Ảnh đi qua `next/image`, trừ texture nền lặp lại của các khu (CSS `background-image`, D25). Ảnh đúng theme tải trước, ảnh của theme còn lại và ảnh các khu bên dưới tải lazy.

### Xe và đường

- Con đường do code vẽ (SVG), **không bao giờ nằm trong tranh** (D1, D20). Đường tính từ vị trí thật của các card và tính lại khi kích thước thay đổi.
- Card nội dung xếp so le trái/phải. Đường chạy ở khoảng trống bên cạnh card, băng qua khe giữa hai card, **không được đè lên card hay chữ**.
- Trang cuộn bằng window. Tiến độ `p = scrollY / (scrollHeight − innerHeight)` (D2), ánh xạ sang độ cao trên đường.
- Mốc: `p = 0` xe đậu trong tranh Hero (~58% chiều ngang, gần mép dưới Hero); `p = 1` xe đậu trước cửa ngôi nhà ở góc dưới trái.
- Xe nhìn ngang (D23): lật theo hướng chạy, nghiêng tối đa ±30°.
- Phần toán (dựng đường, từ tiến độ ra vị trí, hướng, góc nghiêng, cách đặt đồ trang trí) viết thành **hàm thuần, tách khỏi DOM và có unit test**.

### Accessibility

- Nội dung là DOM chuẩn, chữ thật, heading đúng thứ bậc. Các lớp trang trí (nền, xe, đường) đặt `aria-hidden`.
- Slot trên Map focus được bằng bàn phím và có trạng thái focus rõ ràng.
- Lời tựa: toàn bộ text có sẵn trong DOM ngay từ đầu, hiệu ứng gõ chữ chỉ là lớp hiển thị và screen reader không bị ảnh hưởng.
- Chữ trên nền kính mờ phải đạt tương phản WCAG AA (4.5:1) ở cả ngày lẫn đêm.

## Quy trình làm việc (superpowers, D13)

**Không code khi chưa có plan đã được duyệt.** Thứ tự:

1. **Brainstorming** (`superpowers:brainstorming`): làm rõ yêu cầu, chọn cách làm.
2. **Spec**: lưu tại `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`, chủ dự án duyệt.
3. **Plan** (`superpowers:writing-plans`): lưu tại `docs/superpowers/plans/YYYY-MM-DD-<topic>.md`, chủ dự án duyệt.
4. **Implement** theo plan (`superpowers:executing-plans` hoặc `subagent-driven-development`), TDD cho phần logic.
5. **Review và verify** (`superpowers:requesting-code-review`, `verification-before-completion`) trước khi báo xong.

**Plan sẽ do một model khác implement**, nên plan phải tự đứng được:
- Không dựa vào ngữ cảnh hội thoại. Mọi quyết định cần thiết phải nằm trong plan hoặc trong file được trỏ tới.
- Ghi đường dẫn file chính xác, lệnh chạy cụ thể, code hoặc interface mẫu, và cách kiểm tra cho từng bước.
- Ghi rõ những việc **không** được làm trong phạm vi plan.
- Ghi phiên bản thư viện và lệnh setup đã tra từ docs, không để người implement tự đoán.

**Khi implement:**
- Làm đúng theo plan. Nếu plan sai hoặc thiếu thì dừng lại và ghi chú, không tự đổi hướng âm thầm.
- Mỗi task xong phải pass test, lint và typecheck trước khi sang task kế.

**Ghi nhận quyết định:** quyết định mới hoặc thay đổi so với brief thì thêm một mục vào `docs/decisions.md` (ngày, quyết định, lý do). Không âm thầm làm khác brief.
- Sau khi scaffold: điền mục **Lệnh** ở trên và cập nhật **Trạng thái hiện tại** khi chuyển giai đoạn.
- Nếu tạo mới hay đổi tên file docs thì cập nhật **Bản đồ tài liệu**.
- Copy tiếng Việt xưng "mình" với người đọc, giọng thân thiện và ngắn gọn.
