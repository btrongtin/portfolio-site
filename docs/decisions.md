# Nhật ký quyết định

> Mỗi mục: ngày · quyết định · lý do. Mục mới thêm vào cuối.
> Nếu mâu thuẫn với `portfolio-brief.md`, file này được ưu tiên.

---

## D1 · 2026-12-13 · Con đường do code vẽ, không nằm sẵn trong tranh

- Đường ven biển được render bằng SVG/CSS, đè lên tranh nền. Tranh chỉ cần chừa sẵn một dải ven biển ở mỗi mép.
- **Lý do:** màn hình có nhiều tỉ lệ khác nhau. Ảnh nền dùng `object-fit: cover` sẽ bị cắt mép, làm đường vẽ sẵn trong tranh lệch khỏi path xe chạy. Khi đường do code vẽ, nó luôn khớp với path.

## D2 · 2026-12-13 · Trang cuộn bằng window

- Cuộn bằng window; phần nội dung trôi dưới viền đường được che lại (mask/clip).
- Tiến độ: `p = scrollY / (scrollHeight − innerHeight)`.
- **Lý do:** giữ hành vi cuộn tự nhiên trên mobile (thanh địa chỉ, kéo để tải lại trang), anchor/hash link chạy đúng, công thức tiến độ đơn giản.

## D3 · 2026-12-13 · Kích thước viền đường

- Desktop: **56px**. Mobile: 24–28px (theo brief), xe thu nhỏ.

## D4 · 2026-12-13 · Ngôn ngữ mặc định

- Có route `/vi` và `/en`, mặc định **VI**.
- Trang `/` chuyển hướng theo ngôn ngữ trình duyệt (`Accept-Language`), xử lý ở middleware/proxy của next-intl.

## D5 · 2026-12-13 · Ngân sách hiệu năng

- LCP < 2,5s trên 4G.
- Ảnh nền ban đầu ≤ ~400KB mỗi bố cục.
- JS ≤ ~100KB gzip cho trang chính.

## D6 · 2026-12-13 · Tư thế đậu xe

- Dùng chung ảnh với lúc chạy. Thêm chân chống bằng một lớp riêng nếu dễ làm.

## D7 · 2026-12-13 · Hosting: host hỗ trợ Next.js, không export tĩnh

- **Không** dùng `output: 'export'`. Deploy lên host hỗ trợ Next.js, mặc định **Vercel** (Netlify là phương án dự phòng). Bỏ GitHub Pages.
- Các trang vẫn được render tĩnh lúc build (SSG qua `generateStaticParams`), chỉ middleware/proxy chạy ở runtime.
- Hệ quả:
  - Dùng được `next/image` có tối ưu ảnh, không cần tự xuất sẵn AVIF/WebP. Cần để ý hạn mức tối ưu ảnh của gói miễn phí.
  - Dùng được middleware/proxy của next-intl để nhận diện ngôn ngữ (D4).
  - Không cần cấu hình `basePath`.
- **Lý do:** chọn nền tảng Next.js đầy đủ để bớt việc tự làm (pipeline ảnh, redirect ngôn ngữ).

## D8 · 2026-12-13 · Analytics và domain

- Analytics: Vercel Analytics hoặc Umami (cả hai đều không dùng cookie). Chọn cụ thể ở P5.
- Domain: dùng subdomain miễn phí trước, mua domain riêng sau.

## D9 · 2026-12-13 · Mock data không được lên production

- Dữ liệu mock gắn cờ `isMock`. Build production báo lỗi nếu còn dữ liệu mock.
- **Lý do:** tránh đưa số liệu impact giả lên trang thật.
- **Cập nhật 2026-12-13:** trong giai đoạn dev **không chặn**, kể cả với bản preview. Cơ chế chặn (chỉ áp cho deploy production thật, `VERCEL_ENV=production`) sẽ thêm ở cuối, trước khi ra mắt. Giờ chỉ cần gắn cờ `isMock` trong dữ liệu.

## D10 · 2026-12-13 · Design tokens

- Màu, typography, khoảng cách, bo góc, motion được định nghĩa bằng CSS variables theo vai trò, có giá trị riêng cho ngày và đêm, khai báo vào Tailwind.
- Luật dùng token nằm trong `docs/design.md`. Component không dùng màu hex hay giá trị tùy ý (arbitrary values) của Tailwind.
- Có trang `/_styleguide` nội bộ để soát token, không đưa lên production.
- Bảng màu chốt ở P3, sau khi có tranh thật.

## D11 · 2026-12-13 · Thời gian Saola Labs

- Saola Labs: **07/2024 – 03/2025**.

## D12 · 2026-12-13 · UI stack: Tailwind + shadcn/ui (Base UI)

- Dùng Tailwind CSS và shadcn/ui với **Base UI** làm primitives, không dùng Radix.
- Scaffold bằng shadcn CLI với template Next.js và tùy chọn base là Base UI (CLI v4 có `init --template next --base ...`). Tra docs shadcn hiện hành lúc setup để lấy đúng lệnh và cờ.
- Token của shadcn (`--background`, `--foreground`, `--primary`, …) là lớp token nền. Các token riêng của dự án (kính mờ, đường, đèn đêm…) khai báo thêm theo cùng cách.
- Theme đêm dùng class `.dark` trên `<html>`, để biến thể `dark:` của shadcn và Tailwind chạy đúng. Ngày là mặc định, không có class.
- **Lý do:** có sẵn component accessible, có thể chỉnh sửa vì code nằm trong repo. Base UI là lựa chọn primitives của chủ dự án.

## D13 · 2026-12-13 · Quy trình: superpowers, plan trước khi code

- Mọi việc code đi theo quy trình superpowers: brainstorming → spec → plan → implement → review.
- Spec lưu ở `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`, plan lưu ở `docs/superpowers/plans/YYYY-MM-DD-<topic>.md`. Thay thế cho thư mục `docs/specs/` dự kiến trước đó.
- **Không code khi chưa có plan đã duyệt.**
- **Lý do:** plan sẽ được một model khác implement, nên plan phải tự đứng được, không phụ thuộc ngữ cảnh hội thoại.

## D14 · 2026-12-13 · Xưng hô trong copy tiếng Việt

- Copy tiếng Việt xưng "mình" với người đọc, giọng thân thiện, ngắn gọn.

## D16 · 2026-12-13 · Nguồn nội dung: master CV

- Nội dung trang (vai trò, thời gian, project, số liệu) được sinh từ `local/master-cv.md`. Thư mục `local/` nằm trong gitignore và không commit.
- Thời gian lấy theo CV, **thay thế** các mốc trong brief và D11:
  - Geocomply: Full Stack Engineer, **05/2022 – 06/2024**. Brief ghi 05/2021.
  - Saola Labs: Frontend Engineer, 07/2024 – 03/2025.
  - Vietnam Silicon: Frontend Engineer, **05/2025 – nay**. Brief ghi 04/2025. Hiển thị "nay" giống CV.
- Số năm kinh nghiệm: **4+**, khớp với CV.
- Nội dung này là bản nháp, chủ dự án sẽ review sau khi xong mọi bước. Mọi dữ liệu nháp gắn `isMock: true` cho tới khi được duyệt.
- **Không đưa lên trang:** số điện thoại, tên thật của sản phẩm nội bộ (luôn gọi là "Transaction Map"), và các số liệu chưa đo được.

## D17 · 2026-12-13 · Dùng skill hallmark khi implement UI

- Khi implement hoặc chỉnh giao diện, dùng skill `hallmark`.
- Skill vẫn phải tuân theo các luật trong CLAUDE.md: token, shadcn/Base UI, a11y, chỉ animate transform/opacity. Nếu có mâu thuẫn thì báo lại chủ dự án.

## D15 · 2026-12-13 · Tên hiển thị

- Hero và mọi chỗ hiển thị tên chỉ dùng **"Tín"** (có dấu), ở cả VI và EN. Không hiển thị họ tên đầy đủ.
- Copy nháp VI/EN cho Hero, Lời tựa, Liên hệ do Claude viết trong spec đợt 1, chủ dự án sửa.

## D18 · 2026-12-13 · Nhớ ngôn ngữ người xem đã chọn

- Giữ cơ chế cookie mặc định của next-intl (`NEXT_LOCALE`): khi người xem đã đổi ngôn ngữ, lần sau vào `/` cookie được ưu tiên hơn `Accept-Language` (spec đợt 1, mục 6).
- Mặc định của next-intl 4 là **session cookie**: lựa chọn được nhớ tới khi đóng trình duyệt. Muốn nhớ lâu hơn thì đặt `localeCookie.maxAge` trong `src/i18n/routing.ts`.
- **Lý do:** người đã chủ động đổi ngôn ngữ thì không nên bị đổi ngược lại.

## D19 · 2026-12-13 · LinkedIn và GitHub ở Hero là link chữ

- Spec đợt 1 ghi "icon link". `lucide-react` không còn icon thương hiệu, nên dùng link chữ "LinkedIn", "GitHub".
- **Lý do:** không thêm thư viện icon và không tự vẽ lại logo thương hiệu. Muốn có icon thì thêm SVG riêng sau.
