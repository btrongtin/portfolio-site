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

## D20 · 2026-12-13 · Đổi concept: cả trang là một hòn đảo dọc, đường uốn lượn

- **Bỏ** concept khung kính cố định và đường viền chạy quanh trang (mục 2, 2.1, 2.2 cũ của brief).
- Concept mới: cả trang từ trên xuống dưới là một hòn đảo, biển bao quanh. Đảo chia thành các khu (bãi biển, công viên, phố chợ, khu vui chơi, thành phố, công trường, nhà). Một con đường uốn lượn chạy từ trên xuống dưới, xe chạy trên con đường đó theo tiến độ cuộn.
- Nền đảo cuộn cùng nội dung, không còn cố định theo màn hình.
- Nội dung là các card kính mờ **xếp so le trái/phải**. Đường chạy ở khoảng trống bên cạnh card và băng ngang qua khe giữa hai card. **Đường không bao giờ đè lên chữ.**
- Desktop: đường chạy sát card (khoảng 48px tính từ mép card tới tim đường). Phía ngoài đường là vùng rộng để đặt cảnh.
- Mobile: card gần full chiều ngang, đường chạy trong dải hẹp ~50px bên cạnh card. Cảnh đảo trên mobile chủ yếu hiện ở khe giữa các card và mờ phía sau kính.
- **Điểm bắt đầu:** xe đậu trong Hero. Hero rộng hết chiều ngang, chữ bên trái, tranh bãi biển bên phải mờ dần vào nền. Xe đậu trong tranh, khoảng 58% chiều ngang, gần mép dưới Hero.
- **Điểm kết thúc:** ngôi nhà lớn sáng đèn ở góc dưới bên trái của đảo, cạnh card Liên hệ (card ở bên phải). Xe dừng trước cửa nhà.
- **Hành trình (Map):** giữ ý tưởng của brief: bản đồ kiểu game, hiện các vùng đất đã đi qua, mũi tên nét đứt theo thứ tự dưới trái (Geocomply) → dưới phải (Saola Labs) → trên phải (Vietnam Silicon) → trên trái ("?").
- Mockup đã duyệt: `.superpowers/brainstorm/*/content/island-concept-v2.html` (không commit, chỉ để tham khảo cục bộ).
- **Ảnh hưởng tới quyết định cũ:**
  - D1 vẫn đúng và mở rộng: đường do code vẽ, tính từ vị trí thật của card, nên tranh **không bao giờ vẽ sẵn đường**.
  - D2 giữ công thức `p`. Cách dùng `p` đổi: `p` ánh xạ sang độ cao trên đường, xem spec đợt 2.
  - D3 (viền 56px/24–28px) hết hiệu lực. Độ rộng đường mới nằm trong spec đợt 2.
- **Lý do:** đường chạy viền khó responsive và kém thú vị. Đảo dọc cho phép đặt nhiều cảnh hơn và mỗi khu gắn với một chặng nội dung.

## D21 · 2026-12-13 · Giữ code đợt 1, chỉ thay phần khung

- Không revert. Giữ: Next.js, i18n, theme không nháy, mô hình nội dung, header, nút đổi ngôn ngữ/theme, nội dung các section, styleguide, hạ tầng test.
- Bỏ hoặc viết lại: khung 4 lớp L0–L3, token khung/viền, bản đồ dạng lưới, các test e2e về khung.
- **Lý do:** nền móng đợt 1 không phụ thuộc concept đường viền. Revert chỉ làm mất phần đang chạy tốt.

## D22 · 2026-12-13 · Cách làm art: kết hợp tranh lớn, cụm cảnh mờ mép, texture và đường bằng code

- **Tranh vẽ riêng** cho các phần cần đẹp: cảnh Hero, ngôi nhà cuối trang, tranh bản đồ Hành trình, mây.
- **Cụm cảnh** cho từng khu (ví dụ dãy cửa hàng có cây), đặt ở vùng trống phía ngoài đường. **Mép cụm cảnh mờ dần** vào nền như ảnh Hero, không cắt sát viền, để tránh cảm giác "sticker dán lên nền".
- **Texture nền lặp lại** cho từng khu (cỏ, cát, gạch lát, đường phố, đất).
- **Cây tách lẻ** để đung đưa và rung khi xe qua.
- Đường, đèn đường do code vẽ (D1).
- Quy trình: vẽ một tranh "chuẩn phong cách" trước, mọi ảnh sau dùng nó làm tham chiếu (cùng hướng sáng, nét viền, bảng màu). Prompt luôn ghi "không chữ, không biển hiệu có ký tự".
- Có đợt **thử art** (một khu hoàn chỉnh + Hero + xe) trước khi làm hàng loạt. Nếu ghép thử thấy lộ kiểu sticker thì dừng lại chỉnh quy trình.
- **Lý do:** một tranh dọc vẽ sẵn cả đảo thì đẹp nhưng không responsive và quá nặng. Làm hoàn toàn bằng code thì không đạt chất anime.

## D23 · 2026-12-13 · Xe nhìn ngang

- Sprite chibi + Z2 **nhìn ngang** (như brief cũ). Lật trái/phải theo hướng chạy, nghiêng tối đa ±30° theo độ dốc của đường.
- **Lý do:** nhìn ngang thấy rõ chibi hơn. Đã so sánh với kiểu nhìn từ trên trong mockup.

## D24 · 2026-12-13 · Ban đêm: tranh lớn có bản đêm, phần còn lại dùng lớp phủ

- Tranh lớn (Hero, nhà, bản đồ, cụm cảnh) có bản đêm vẽ riêng.
- Cây và texture nền không vẽ bản đêm. Ban đêm phủ một lớp màu tối lên đảo. Ánh đèn (cửa sổ, đèn đường) nằm ở lớp riêng phía trên lớp phủ nên vẫn sáng.
- Crossfade ngày/đêm (A9) chỉ animate `opacity`.
- **Lý do:** giảm gần một nửa số ảnh phải làm và dung lượng tải.

## D25 · 2026-12-13 · Kính mờ được dùng trên card; texture nền dùng CSS

- Luật cũ "chỉ có 2 lớp `backdrop-filter` (L1 và header)" hết hiệu lực vì L1 bị bỏ. Từ đợt 2: header và **các card nội dung** được dùng `backdrop-filter`, có fallback nền đục hơn. Phải đo hiệu năng cuộn ở đợt 2; nếu vượt ngân sách thì card bỏ blur, giữ nền bán trong suốt.
- Texture nền lặp lại của các khu dùng CSS `background-image`, là ngoại lệ của luật "ảnh đi qua `next/image`". Mọi ảnh khác vẫn đi qua `next/image`.
- **Lý do:** concept mới đặt từng card lên nền đảo, không còn một tấm kính chung. Texture lặp không làm được bằng `next/image`.

## D26 · 2026-12-13 · Lộ trình mới

| Đợt | Việc |
|---|---|
| 1 | Nền móng (xong) |
| 2 | Greybox đảo dọc: bỏ khung cũ, các khu, đường + xe chạy theo cuộn, Hero, nhà, bản đồ kiểu game bằng placeholder; đo hiệu năng |
| 3 | Thử art: tranh chuẩn phong cách, Hero, một khu hoàn chỉnh, sprite xe, ghép thử |
| 4 | Làm toàn bộ art và ghép, ban đêm, hiệu ứng cây/mây/biển/đèn (A1–A5); chốt bảng màu (thay cho "P3" trong D10) |
| 5 | Hoàn thiện và ra mắt (như P4, P5 cũ), gồm cơ chế chặn mock data (D9) |

- Thay cho bảng P0–P5 trong mục 8 của brief.

## D27 · 2026-12-13 · Chỗ làm khác spec/plan đợt 2

- Xe đậu trước cửa quay về phía cửa: trái trên desktop, **phải trên mobile** (plan ghi trái cho cả hai; chủ dự án đã duyệt sửa).
- Lớp đường và xe nằm **trên** tranh Hero và nhà (spec đợt 2 §6.4 ghi ngược lại; làm theo spec thì xe bị tranh che). Theo plan.
- Tên điểm dừng bản đồ ẩn theo độ rộng của bản đồ (< 28rem) thay vì mốc `md`, vì card desktop hẹp làm chữ đè nhau. *Chủ dự án đã duyệt (2026-12-13).*
- Vòng rAF dùng chiều cao trang đã lưu thay vì đọc `scrollHeight` mỗi frame (spec cấm đọc layout trong rAF).
- Script đo hiệu năng chạy bằng Chromium có GPU và không dùng lại server đang chạy.
- **Lý do:** giữ đúng ý spec khi số liệu hoặc cách làm trong plan không đạt được.

## D28 · 2026-12-13 · Chỉnh sau khi xem greybox

- **Không dùng dấu chấm giữa** để nối chữ. Đổi vai trò ở Hero, tiêu đề tab, nhãn khu, chú thích bản đồ (thay các chuỗi ở spec đợt 2 §9, §11).
- **Xe gần nằm ngang khi đường dốc đứng** (spec đợt 2 §7.2). Công thức cũ làm xe chúc đầu 30° gần suốt đường. Ở cửa nhà, đường vào xiên nên xe vẫn nghiêng theo đường.
- **Màn hình thấp:** điểm bắt đầu kéo lên cho xe nằm trong màn hình đầu (spec đợt 2 §6.2), và tính lại khi chỉ chiều cao cửa sổ đổi.
- **Chỉ 1 trong 8 cây đung đưa** (spec đợt 2 §8.2). Cho cả ~160 cây đung đưa làm desktop yếu giật.
- **Lý do:** chủ dự án yêu cầu sau khi xem bản greybox.

## D29, 2026-12-13: Project trên bảng thông báo

- Card ba công ty thành bảng thông báo gỗ đứng trên đảo (không kính). Project là tờ giấy chỉ hiện ảnh minh họa, tên và một dòng impact; chi tiết nằm trong dialog hai cột có Trước/Tiếp.
- Bỏ nhãn khu ở mọi card.
- Thay cách hiện project ở brief mục 3.2.
- **Lý do:** trang ngắn lại, hợp chủ đề đi phượt, bớt `backdrop-filter`.
- Chi tiết project chỉ vào DOM khi mở dialog vì portal của Base UI không render ở server (đã thử `keepMounted` trên `Dialog.Portal`: HTML build ra không có nội dung dialog, chữ chỉ nằm trong dữ liệu RSC ở thẻ `<script>`).
- Code của dialog chỉ được tải (`import()` trong `ProjectBoard`) ở lần mở đầu tiên, để JS tải ban đầu nằm trong ngưỡng D31. Tải lỗi thì bảng giữ nguyên và lần bấm sau thử lại.

## D30, 2026-12-13: Chữ trang trí trong ảnh

- Thay luật "không có chữ trong ảnh": cho phép chữ trang trí tiếng Anh theo spec đợt 3 §6.3 (từ ngắn, đúng chính tả; không thông tin nội dung, không thương hiệu hay logo; bản đêm giữ đúng chữ của bản ngày).
- Ảnh project, bản đồ, texture, cây và xe vẫn không có chữ.
- **Lý do:** ảnh không chữ trông chung chung; nội dung thật vẫn là chữ DOM.

## D31, 2026-12-13: Ngân sách JS

- Sửa D5: tổng JS trang chính ≤ ~190KB gzip tới hết đợt 4. Đợt 5 tối ưu (lucide, next-intl phía client) và đặt lại mục tiêu.
- **Lý do:** riêng framework Next App Router đã ~160KB gzip, mức 100KB không đạt được với stack đã chốt (D7, D21).

## D32, 2026-12-13: Quy trình art

- Gemini (Nano Banana) là công cụ chính, chủ dự án tạo ảnh.
- Hậu kỳ bằng script trên máy (`sharp`, BiRefNet ONNX).
- Upscale bằng Real-ESRGAN khi ảnh Gemini nhỏ hơn kích thước nguồn (spec đợt 3 §7.2).
- Mờ mép bằng CSS mask.
- Góc nhìn chéo ~45°, sáng từ trên-trái.
- Chibi tạo từ mô tả, không dùng ảnh thật.
- Ban đêm ở đợt 3 làm ở mức vừa đủ (spec đợt 3 §7.7).
- **Lý do:** Gemini kèm script cần ít setup và giữ được phong cách đồng bộ hơn mua asset hay thuê vẽ; tạo chibi từ mô tả để không gửi ảnh cá nhân ra ngoài.

## D33, 2026-12-14: Phong cách thành phố biển

- Art theo thành phố biển Nhật kiểu Shonan, không phải thị trấn nông thôn: nhiều tòa nhà, có xe đỗ. Vẫn không người, không đường cho xe chạy trong tranh (D1), không mô tô hay xe màu đỏ. Trang vẫn là một hòn đảo (D20).
- **Lý do:** đúng mood chủ dự án muốn và hai ảnh mẫu.

## D34, 2026-12-14: Cắt watermark và ghi nguồn ảnh AI

- Ở Việt Nam, gói Gemini miễn phí không tắt được watermark hiển thị. Ảnh lên trang được cắt 15% mép phải và 15% mép dưới; footer ghi "Tranh minh họa được tạo bằng AI (Gemini)" (VI và EN). SynthID vẫn còn trong ảnh.
- **Lý do:** trang không lộ dấu ở góc tranh mà người xem vẫn biết tranh do AI tạo. Chủ dự án đã được báo rằng quy định ghi nhãn sản phẩm AI có thể liên quan tới việc cắt dấu (chưa tra kỹ luật) và chọn phương án này.

## D35, 2026-12-14: AVIF cho `next/image`

- `images.formats` là `["image/avif", "image/webp"]` trong `next.config.ts`.
- **Lý do:** bằng WebP, Hero trên điện thoại DPR 3 nặng khoảng 93KB (ngưỡng 70KB). Bằng AVIF còn 53KB ở điện thoại, 150 đến 154KB ở desktop DPR 2 (ngưỡng 180KB). Đổi lại: lần mã hóa đầu chậm hơn, và mỗi ảnh có thêm một biến thể trong hạn mức tối ưu ảnh của Vercel (D7); trang ít ảnh nên chấp nhận được.

## D36, 2026-12-14: Preload tranh Hero theo theme

- Hai tranh Hero `loading="lazy"` nên tranh của theme kia không bị tải. Một script `<script type="module" async>` trong `<head>` thêm `<link rel="preload" as="image">` cho tranh đúng theme, lấy `srcset` từ thuộc tính `data-hero-*` trên `<html>` (tạo bằng `getImageProps`, cùng props với ảnh).
- Script này là module `async` vì script inline thường phải chờ stylesheet tải xong, còn module `async` thì không.
- Code chạy trước hydrate chuyển từ `src/lib/theme.ts` sang `src/lib/theme-init.ts`, để mã nguồn của nó không nằm trong bundle JS.
- **Lý do:** LCP trung vị (mobile) là 3,87s khi chưa preload, 2,50s khi preload từ script chặn, 2,41s với module `async`. Mốc trước đợt 3 là 2,30s.

## D37, 2026-12-14: Khung tranh Hero khác spec đợt 3 §7.4

- **Desktop:** tranh không neo cứng `left bottom`. `object-position` ngang được tính theo cỡ khung (đơn vị `cqw`, `cqh`) để xe đậu luôn ở khoảng 43,8% chiều ngang tranh, trên bãi lát. Neo trái thì ở 1440px mất biển SURF và ô tô, ở 768px xe đậu lên bụi cây góc dưới trái.
- **Mobile:** tranh được nâng 1rem và trượt ngang theo cỡ khung, để bánh xe đứng trên gạch lát dưới cửa hàng ở mọi độ rộng điện thoại (neo `left bottom` thì xe đậu sát mặt tiền, ở 360px đè lên bồn cây). Khung cao hơn một chút trên máy rộng (tối đa 16rem). Thêm mờ mép dưới (trước chỉ mờ mép trên) vì mép dưới bị cắt cứng (tiêu chí M11). Người lái vẫn che một phần cửa kính: ở cỡ này xe cao gần bằng tầng trệt.
- **Cửa sổ thấp (≥ 48rem, cao ≤ 32rem, ví dụ điện thoại xoay ngang):** tranh kết thúc ở mép dưới màn hình đầu và nâng 1,5rem. Trước đó xe bị đẩy lên và nổi trên biển.
- **`--zone-beach` ban đêm:** đổi từ `oklch(0.37 0.035 88)` sang `oklch(0.41 0.035 250)` cho hợp tranh đêm. Ban ngày giữ nguyên.
- **Tiêu chí ΔE ≤ 0,08 không đạt khi so cả viền tranh** (ngày 0,212, đêm 0,103): viền trên là trời, và giá trị đêm gần hơn nữa thì chữ phụ dưới 4,5:1. Ban ngày, phần cát ở mép trái (chỗ tranh gặp nền) đạt 0,039.
- **Lý do:** giữ xe đậu đúng chỗ và nhà cửa trong tranh còn thấy được, không đổi hằng số đường.

## D38, 2026-12-14: Hậu kỳ cụm cảnh và texture khu phố chợ

- **Cắt watermark của cụm cảnh:** hai tranh `market-vignette-a-*` chỉ cắt mép dưới (`crop-mark --keep-width 1`, từ 864×1152 còn 864×979), ngày và đêm giống hệt nhau, khác mức cắt cả phải và dưới ở D34. Dấu nằm ở khoảng x 715–765, y 1005–1055 nên cắt đáy là đủ, còn cắt 15% mép phải sẽ mất quán cà phê và xe tay ga. Mục đích của D34 không đổi.
- **Texture gạch:** tạo bằng cách cắt đúng số nguyên chu kỳ hoa văn (`art.mjs tile --cut`, commit f7f1602) thay cho dịch nửa ô rồi trộn mép ở spec đợt 3 §7.2, vì dịch nửa ô làm mạch vữa nhòe thành hai đường.
- **Màu cụm cảnh:** tranh ngày nhạt hơn Hero nên script tăng bão hòa 1,3 (`export --saturation 1.3`), áp dụng cho cả bản ngày và đêm. ΔE mép sau khi chỉnh: 0,013.
- **Mask của cụm cảnh có tranh:** radial đổi điểm bắt đầu mờ từ 45% sang 58% (vẫn hết ở 72%), thêm mờ dọc ở mép trên. Ở 45% mép các tòa nhà trong suốt, lộ gạch phía sau.
- **Cỡ file nguồn:** rộng 1024px thay vì 1050 (spec đợt 3 §7.3), để bản gửi cho màn DPR 2 nằm dưới 90KB (84,7KB; ở 1050 là 91,1KB).
- **Lý do chung:** tiêu chí M3, M4, M6 và ngân sách dung lượng của spec đợt 3.

## D39, 2026-12-14: Hậu kỳ cây và tòa nhà nhỏ

- **Watermark của ảnh tách nền:** không cắt 15% mép (D34) với `tree-round`, `tree-blossom`, `shop-building`, vì cắt mép phải sẽ cụt cây hoa. Dấu nằm trên nền phẳng (khoảng x, y 880 đến 925 trên ảnh 1024), tách khỏi vật, nên BiRefNet xóa cùng với nền; đã kiểm vùng đó có alpha 0 ở cả ba ảnh. Đây là cách giữ mục đích của D34 cho ảnh tách nền.
- **Màu tòa nhà nhỏ:** nhạt hơn cụm cảnh nên tăng bão hòa 1,3 như D38. Cây giữ nguyên màu.
- **Chất lượng cây:** WebP q85 thay vì q90 (q90 nặng 10,2 đến 10,5KB, ngưỡng 10KB).
- **URL ảnh đi từ server:** overlay là client component, nên `decor-art.ts` chỉ được import ở server và truyền URL xuống, để dữ liệu import ảnh không nằm trong bundle JS (cùng lý do với tranh cụm cảnh).

## D40, 2026-12-14: Sprite xe dùng lớp tạo trong Google Flow

- **Nguồn lớp:** thay bộ S10 (`bike-no-rider`, `bike-rider`, `bike-no-wheels`, `bike-rider-no-hair`) và cách tách ở spec đợt 3 §7.8 bằng 4 ảnh chủ dự án tạo trong chat Google Flow: thân xe, người không có tóc sau, tóc sau, một bánh. Bộ cũ lệch góc nhìn và tỉ lệ (`bike-no-rider`) hoặc thêm chữ lên xe (`bike-rider-no-hair`). Không cần lệnh `hair` lấy phần khác nhau giữa hai ảnh.
- **Một bánh dùng hai lần:** `art.mjs wheels` đặt cùng một ảnh bánh vào tâm bánh trước và bánh sau (thu về bán kính lốp sau). Bánh sau vì thế có đĩa phanh của bánh trước, bị ống xả che phần lớn và không thấy ở cỡ 72px.
- **Watermark trên lốp:** dấu đè lên lốp bánh xe nên không cắt được (D34). `wheels --mark` thay vùng dấu bằng điểm ảnh cùng bán kính ở góc khác (lốp và vành đối xứng quay).
- **Lớp tóc:** diện tích khoảng 0,43% khung, dưới mức 0,5% của plan. Mức đó viết cho ảnh hiệu; tóc ở đây là ảnh sạch nên giữ.
- **Dung lượng:** WebP q75 để 5 lớp nặng 32,7KB (ngưỡng 35KB; q90 là khoảng 43KB).
- **Tải:** `loading="eager"` kèm `fetchPriority="low"`, để React không thêm preload cho 5 lớp và chúng không tranh băng thông với tranh Hero. `BikeSprite` render ở server và truyền xuống overlay, không thêm JS.
- **Ban đêm (spec đợt 3 §7.7):** sprite sáng rõ hơn cảnh nên thêm token `--bike-night-dim` (ngày 1, đêm 0,8) qua `filter: brightness()` tĩnh trên `.bike-frame`.
- **Lý do:** có các lớp sạch, thẳng hàng với `bike-full` (T5 0,98) mà không phải sửa tay.


## D41, 2026-12-14: Ảnh minh họa project giữ placeholder

- **Quyết định:** đợt 3 không tạo ảnh S11 và không làm Task 14 của plan. Cả 9 project tiếp tục dùng khối placeholder với nhãn "Ảnh minh họa".
- **Về sau:** chủ dự án tự code giao diện mock rồi chụp lại. Ảnh này cần giống sản phẩm thật, không theo phong cách anime (thay spec đợt 3 §6.6 S11).
- **Giữ nguyên:** nhãn *illustration* và luật NDA. Giao diện mock không được mô phỏng UI, luồng hay dữ liệu của sản phẩm thật.
- **Lý do:** ảnh minh họa project nên trông như phần mềm thật, tranh anime khái niệm không đạt điều đó.

## D42, 2026-12-14: Mờ mép trái tranh Hero rộng hơn vào ban đêm

- **Lỗi:** từ 768px, ban đêm, đoạn giới thiệu ở Hero nằm trên mép mờ của tranh; đo trên điểm ảnh thật chỉ còn 2,25 đến 3,54 (spec đợt 3 T7, cần 4,5:1). Phép tính từ token và axe không phát hiện được.
- **Mép tranh:** dải mờ ngang của desktop lấy từ token `--hero-fade-from`, `--hero-fade-to`. Ngày giữ 0% đến 26%; đêm là 12% đến 36% (chữ lấn vào khung tranh nhiều nhất 11,6%, ở 2560px). Khung tranh, `object-position` và chỗ xe đậu không đổi (D37). Nền quanh chỗ xe đậu ban đêm vì thế mờ đi một phần.
- **Góc đảo:** cột Hero desktop đổi padding từ 2rem trên, 2rem dưới sang 3rem trên, 1rem dưới, để dòng chào không nằm trên viền cát ở góc bo. Chiều cao khu không đổi.
- **Kiểm:** `e2e/hero-contrast.spec.ts` ẩn chữ, chụp màn hình và so từng điểm ảnh sau mỗi dòng với màu chữ.
- **Lý do:** tranh vẫn thấy rõ và mép vẫn mềm (M11), không phải thêm tấm che sau chữ hay đổi màu chữ.

## D43, 2026-12-14: Thêm cây, bớt tiệm ở khu phố chợ

- **Quyết định:** `ZONE_TREE_RATIO.market` đổi từ 0,35 lên 0,65.
- **Lý do:** chủ dự án chọn. Khu chợ chỉ có một tranh tiệm nên tiệm lặp lại nhiều; bớt tiệm cho đỡ lặp.
