# Content guide

> Đọc khi thêm hoặc sửa nội dung trên trang: công ty, project, thông tin cá nhân, câu chữ.

## 1. Cấu trúc file nội dung

| File | Chứa gì |
|---|---|
| [`messages/vi.json`](../messages/vi.json), [`messages/en.json`](../messages/en.json) | Chữ giao diện và copy: header, Hero, bản đồ Hành trình (gồm điểm dừng "?"), nhãn section, Lời tựa, Liên hệ, metadata, 404 |
| [`src/content/profile.ts`](../src/content/profile.ts) | Thông tin cá nhân: tên hiển thị, số năm kinh nghiệm, link CV, email, GitHub, LinkedIn |
| [`src/content/companies.ts`](../src/content/companies.ts) | 3 công ty và project của từng công ty |
| [`src/content/types.ts`](../src/content/types.ts) | Kiểu dữ liệu của hai file trên |

Quy tắc chọn chỗ: chữ gắn với một công ty hay project thì nằm trong `src/content/`, chữ của giao diện thì nằm trong `messages/`. Không viết chữ cứng trong component.

Hai file messages phải có cùng bộ key (`src/i18n/messages.test.ts` kiểm tra).

## 2. Schema

`Localized` là `{ vi: string; en: string }`. Thiếu một ngôn ngữ thì `npm run typecheck` báo lỗi.

### Company

| Trường | Ý nghĩa |
|---|---|
| `id` | `geocomply` \| `saola-labs` \| `vietnam-silicon`. Cũng là anchor của section. Thêm công ty mới phải thêm vào `CompanyId` |
| `name` | Tên công ty, giống nhau ở mọi ngôn ngữ |
| `role` | Vai trò (`Localized`) |
| `start`, `end` | `'YYYY-MM'`. `end: null` là đang làm, hiển thị "nay" / "Present" |
| `stack` | Danh sách công nghệ, hiện thành chip |
| `mapSlot` | `bottom-left` \| `bottom-right` \| `top-right`. Vị trí điểm dừng trên bản đồ kiểu game. Mỗi slot chỉ dùng một lần; trên trái dành cho "?" |
| `projects` | 2–4 project |
| `isMock` | Xem mục 5 |

Mảng `companies` xếp từ cũ đến mới; thứ tự này cũng là thứ tự bàn phím đi qua bản đồ.

### Project

| Trường | Ý nghĩa |
|---|---|
| `id` | kebab-case, không trùng giữa mọi công ty |
| `name`, `summary` | Tên và mô tả ngắn (`Localized`) |
| `contribution` | Phần mình làm (`Localized`) |
| `impact` | Kết quả (`Localized`), được nhấn mạnh nhất trên card |
| `stack` | Công nghệ của project |
| `visibility` | `public` bắt buộc có `url` (https). `private` không có `url`, có thể có `illustration: { src, alt }` |
| `isMock` | Xem mục 5 |

> `illustration` đã có trong kiểu dữ liệu nhưng card chưa hiển thị ảnh: hiện luôn là khung trống có nhãn. Khi có ảnh thật cần sửa `src/components/sections/project-card.tsx`.

### Profile

| Trường | Ý nghĩa |
|---|---|
| `displayName` | Luôn là `Tín` |
| `yearsOfExperience` | Hiển thị "N+ năm" |
| `cvUrl` | `Localized`, link Google Drive dạng `/view`, quyền "Anyone with the link – Viewer". **Hiện là placeholder `https://example.com/cv`** |
| `email`, `githubUrl`, `linkedinUrl` | Liên hệ. Không đưa số điện thoại lên trang |

## 3. Cách viết

- Tiếng Việt xưng "mình", giọng thân thiện, ngắn gọn.
- Impact ưu tiên có số liệu, theo mẫu **động từ + kết quả + số liệu** ("Tăng tỉ lệ xác minh thành công từ 85% lên 93%").
- Mô tả ngắn: 1–2 câu.
- Không bịa số. Số nào master CV đánh dấu chưa chắc chắn thì chỉ đưa lên khi đã được duyệt.
- Nguồn nội dung là `local/master-cv.md` (không commit, D16).

## 4. Quy tắc NDA

- Project private không có link.
- Ảnh minh họa chỉ ở mức khái niệm, không lộ UI hay flow thật, và phải gắn nhãn *Ảnh minh họa* / *Illustration*.
- Không dùng tên thật của sản phẩm nội bộ (luôn gọi là "Transaction Map").

## 5. Mock data

- `isMock: true` hiện có nghĩa là **nội dung nháp, chưa được chủ dự án duyệt** (D16). Duyệt xong mục nào thì đổi thành `false`.
- Trong giai đoạn dev chưa có gì chặn. Trước khi ra mắt phải hết dữ liệu mock; cơ chế chặn deploy production sẽ thêm sau (D9).

## 6. Thêm ngôn ngữ mới

1. Thêm mã ngôn ngữ vào `locales` trong `src/content/types.ts`.
2. Chạy `npm run typecheck`: nó chỉ ra mọi trường `Localized` còn thiếu.
3. Thêm `messages/<mã>.json` với đủ key, và thêm file đó vào `src/i18n/messages.test.ts`.
4. Cập nhật `alternates.languages` trong `src/app/[locale]/layout.tsx`.
5. `LocaleSwitcher` hiện chỉ chuyển qua lại giữa 2 ngôn ngữ; từ 3 trở lên cần đổi thành danh sách.
6. Font tiếng Nhật/Hàn rất nặng, cần subset.
