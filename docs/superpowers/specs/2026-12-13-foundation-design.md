# Đợt 1 — Nền móng: khung, nội dung, theme, i18n

- **Ngày:** 2026-12-13
- **Trạng thái:** đã duyệt (2026-12-13)
- **Thuộc giai đoạn:** P0 (nội dung) + phần nền của P1 (greybox) trong [portfolio-brief.md](../../portfolio-brief.md)
- **Tài liệu liên quan:** [CLAUDE.md](../../../CLAUDE.md), [decisions.md](../../decisions.md) (D1–D15). Nếu spec này mâu thuẫn với `decisions.md`, báo lại chủ dự án trước khi làm.

---

## 1. Mục đích

Dựng phần khung của trang portfolio, chưa có xe và chưa có art. Khi xong đợt này:

- Mở `/vi` hoặc `/en` sẽ thấy khung kính mờ đặt trên nền placeholder, xung quanh có dải viền chừa sẵn cho con đường.
- Trong khung có đủ các section theo đúng thứ tự, nội dung thật (copy) và mock (project) lấy từ file cấu hình.
- Đổi được ngôn ngữ và ngày/đêm. Theme không bị nháy khi tải trang.

**Vì sao làm đợt này trước:** đợt 2 (xe chạy theo scroll) cần có sẵn khung, các lớp hiển thị và anchor của các section. Nội dung đọc được là ưu tiên số một của dự án, nên phần nội dung phải chắc chắn trước khi làm hiệu ứng.

## 2. Mục tiêu / Không làm / Không được xảy ra

**Mục tiêu**
- Project Next.js chạy được, có lint, typecheck, unit test, e2e test và build sạch.
- Route `/vi`, `/en`. Trang `/` chuyển hướng theo ngôn ngữ trình duyệt.
- Theme ngày/đêm: không nháy, nhớ lựa chọn, mặc định theo giờ.
- 4 lớp hiển thị (nền, kính, nội dung, viền) đúng như mục 5.
- Đủ 7 phần nội dung (header + 6 section), có anchor, Map dẫn tới section bằng link.
- Mô hình dữ liệu nội dung có kiểu chặt, có mock data 3 công ty.
- Design tokens + `docs/design.md` bản khung + trang styleguide nội bộ.
- `docs/content-guide.md`.

**Không làm trong đợt này** (để đợt sau)
- Con đường, xe, khói, mọi thứ chạy theo scroll (đợt 2).
- Balo hé mở trên Map, card mờ, tooltip slot "?" (A12).
- Hiệu ứng gõ chữ ở Lời tựa (A10), section hiện dần (A11), crossfade ngày/đêm (A9).
- Art thật, logo công ty, ảnh minh họa project, ảnh OG, favicon riêng.
- Cơ chế chặn mock data khi deploy production (D9, làm trước khi ra mắt).
- Analytics, domain.

**Không được xảy ra** (dù chạy được vẫn coi là hỏng)
- Theme bị nháy (thấy ngày rồi mới chuyển đêm, hoặc ngược lại) khi tải trang.
- Nội dung lọt ra ngoài khung, đè lên dải viền khi cuộn.
- Chữ hiển thị nằm cứng trong component, không đi qua i18n/content.
- Màu hoặc kích thước viết cứng trong component thay vì dùng token.
- Chữ trên kính mờ không đạt tương phản WCAG AA ở ngày hoặc đêm.
- Nội dung không dùng được bằng bàn phím hoặc screen reader.

## 3. Ràng buộc

- Stack: Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui với Base UI (không Radix), next-intl. Package manager: **npm**.
- Không `output: 'export'`. Trang render tĩnh lúc build (`generateStaticParams`), chỉ middleware/proxy của next-intl chạy ở runtime (D7).
- Trang cuộn bằng window (D2).
- Theme đêm = class `.dark` trên `<html>`, ngày = không có class (D12).
- Viền: 56px desktop, 26px mobile (D3).
- Ngân sách JS ≤ ~100KB gzip cho trang chính (D5). Đợt này không được thêm thư viện nặng.
- Khi implement UI phải dùng skill `hallmark` (D17), nhưng vẫn tuân theo token, shadcn/Base UI và các luật a11y trong spec này.
- **Tra docs hiện hành** (Next.js, next-intl, shadcn, Tailwind, Vitest, Playwright) khi viết plan. Ghi phiên bản và lệnh chính xác vào plan.

## 4. Các phương án đã cân nhắc

### 4.1 Nơi lưu nội dung — chọn **tách hai loại**

| Phương án | Được | Mất |
|---|---|---|
| **Tách hai loại (đã chọn)**: chữ giao diện trong `messages/{vi,en}.json`; công ty/project trong `content/companies.ts` với trường chữ dạng `{ vi, en }`; thông tin cá nhân trong `content/profile.ts` | Kiểu chặt; thiếu ngôn ngữ thì typecheck báo lỗi; ngày/stack/link chỉ viết một lần | Chữ nằm ở hai nơi |
| Dồn hết vào JSON của next-intl | Một nơi chứa chữ | Ngày/stack/link/`isMock` lặp lại theo từng ngôn ngữ, dễ lệch; mảng project trong JSON khó có kiểu chặt |
| Mỗi ngôn ngữ một file TS | — | Lặp dữ liệu như cách trên, không thêm lợi ích |

Chủ dự án chọn phương án 1.

### 4.2 Che nội dung ở viền — chọn **lớp viền vẽ lại tấm nền**

| Phương án | Ghi chú |
|---|---|
| **Lớp viền cố định vẽ lại tấm nền (đã chọn)** | Nền cố định → nên vẽ lại đúng tấm đó ở lớp trên cùng, chỉ hiện ở dải viền, sẽ khớp tuyệt đối. Không cần JS. Đợt 2 vẽ đường và xe vào lớp này |
| JS cắt vùng hiển thị theo từng lần cuộn | Dễ giật, tốn tài nguyên |
| Vùng cuộn riêng bên trong khung | Bị loại bởi D2 |

Chủ dự án chọn phương án 1.

## 5. Bố cục và các lớp hiển thị

```
┌──────────── dải viền (nền + sau này là đường) ──────┐
│ ┌─────────── khung kính mờ (cố định) ─────────────┐ │
│ │ [Tín]   Hành trình · Liên hệ   [EN] [☾]         │ │ ← header dính ở mép trên khung
│ │─────────────────────────────────────────────────│ │
│ │            Hero                                 │ │
│ │            Hành trình (Map 4 slot)              │ │
│ │            Geocomply / Saola Labs / VN Silicon  │ │ ← cuộn bằng window
│ │            Lời tựa                              │ │
│ │            Liên hệ (footer)                     │ │
│ └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### 5.1 Bốn lớp (từ dưới lên)

| Lớp | Tên | Định vị | Nội dung |
|---|---|---|---|
| L0 | Nền | `fixed`, phủ toàn màn hình | Nền placeholder: gradient trời (ngày) / trời đêm (đêm). Sau này là tranh đảo |
| L1 | Kính | `fixed`, cách mỗi mép đúng `--road-width` | Tấm kính mờ: nền bán trong suốt + `backdrop-filter: blur(...)` + viền mảnh + bo góc `--frame-radius`. Cả trang chỉ có 2 lớp blur: L1 và header (xem 5.3) |
| L2 | Nội dung | Luồng bình thường, cuộn bằng window | Header + các section. Có padding để mọi nội dung nằm bên trong khung (xem 5.2) |
| L3 | Viền | `fixed`, phủ toàn màn hình, `pointer-events: none`, `aria-hidden` | Vẽ lại **đúng** nền của L0, rồi dùng mask để chỉ hiện phần dải viền (lỗ ở giữa là hình chữ nhật cách mép `--road-width`). Đợt 2 vẽ đường và xe vào đây |

Yêu cầu:
- L0 và L3 phải dùng **cùng một nguồn nền** (cùng component hoặc cùng class), để đổi theme hay thay tranh sau này thì hai lớp luôn khớp.
- Lỗ của mask ở L3 là hình chữ nhật góc vuông. Khung L1 bo góc, nên padding ngang bên trong khung phải **≥ `--frame-radius`** để nội dung không bao giờ đi vào vùng góc bo. Phần góc nằm giữa L1 bo tròn và lỗ vuông của L3 chỉ để lộ L0, mà L0 cũng là cùng tấm nền nên nhìn liền mạch.
- Gợi ý kỹ thuật mask (người làm có thể chọn cách khác nếu đạt cùng kết quả): một phần tử có `padding: var(--road-width)` và hai lớp mask, một phủ toàn phần tử, một chỉ phủ `content-box`, kết hợp bằng `mask-composite: exclude`.
- Trình duyệt không hỗ trợ `backdrop-filter`: L1 dùng nền đục hơn (`@supports`) để chữ vẫn đủ tương phản.

### 5.2 Kích thước và khoảng cách

- `--road-width`: 56px từ breakpoint `md` (768px) trở lên, 26px dưới đó.
- Nội dung L2: padding trên/dưới/trái/phải = `--road-width` + padding trong khung. Nhờ vậy section đầu tiên bắt đầu bên trong khung (dưới header) và section cuối kết thúc bên trong khung khi cuộn hết trang.
- Cột chữ có độ rộng tối đa (token `--content-max-width`, gợi ý khoảng 72rem cho khối lớn, đoạn văn tối đa ~70 ký tự), căn giữa trong khung.

### 5.3 Header

- Nằm **bên trong** khung, không đè lên dải viền. Lý do: đợt 2 xe đậu ở cạnh trên lúc mới vào trang, header đè lên viền sẽ che mất xe.
- `position: sticky`, dính ở mép trên của khung (`top: var(--road-width)`).
- **Header có `backdrop-filter` riêng** (*quyết định của Claude, chủ dự án có thể đổi*). Lý do: L1 nằm sau nội dung nên không làm mờ được nội dung trôi dưới header. Header là một dải hẹp nên thêm một lớp blur ở đây tốn rất ít. Quy tắc chung vì vậy thành: **chỉ có 2 lớp blur là L1 và header, không blur từng card hay từng section**. Header dùng token riêng `--header-bg` (đục hơn `--glass-bg` một chút), có fallback khi không hỗ trợ `backdrop-filter`, và chữ trên header phải đạt tương phản AA.
- Gồm: tên "Tín" (link về `#hero`), nav (Hành trình → `#journey`, Liên hệ → `#contact`), nút đổi ngôn ngữ, nút ngày/đêm.
- Dưới `md`: ẩn nav chữ, giữ tên + 2 nút. Không làm menu hamburger.
- Mọi section có `scroll-margin-top` đủ để không bị header che khi nhảy tới anchor.

## 6. Routing và i18n

- Locale: `vi` (mặc định), `en`. URL luôn có tiền tố: `/vi`, `/en`.
- `/` → chuyển hướng theo `Accept-Language`: nếu trình duyệt ưu tiên tiếng Anh thì `/en`, còn lại `/vi`. Dùng cơ chế nhận diện locale có sẵn của next-intl (middleware hoặc `proxy.ts`, tùy phiên bản Next.js; tra docs).
- **Giữ mặc định của next-intl: nhớ ngôn ngữ người xem đã chọn bằng cookie.** Lần sau vào `/`, cookie được ưu tiên hơn `Accept-Language` (*quyết định của Claude*). Lý do: người đã chủ động đổi ngôn ngữ thì không nên bị đổi ngược lại. E2E test về `Accept-Language` chạy trong browser context mới, không có cookie. Ghi quyết định này vào `decisions.md`.
- Cấu trúc: `app/[locale]/layout.tsx` + `app/[locale]/page.tsx`, có `generateStaticParams` cho 2 locale, bật render tĩnh theo hướng dẫn của next-intl.
- `<html lang>` đúng locale. Metadata có `alternates.languages` (hreflang) cho `vi`, `en`.
- **Nút đổi ngôn ngữ:** chuyển sang locale còn lại, **giữ nguyên hash** (ví dụ đang ở `/vi#saola-labs` → `/en#saola-labs`). Hiển thị tên ngôn ngữ đích ("English" / "Tiếng Việt"), có `aria-label`. Thiết kế sao cho sau này thêm KO/JA thì chuyển thành danh sách được, nhưng đợt này chỉ cần nút chuyển qua lại.
- Locale không hợp lệ → `notFound()`.

## 7. Theme ngày/đêm

- Hai giá trị: `day`, `night`. Đêm = class `.dark` trên `<html>`. Đặt thêm `color-scheme` tương ứng.
- **Khóa localStorage:** `theme`, giá trị `"day"` hoặc `"night"`. Không có khóa = chưa chọn.
- **Cách chọn theme khi tải trang:**
  1. Có giá trị hợp lệ trong localStorage → dùng giá trị đó.
  2. Không có → theo giờ địa phương: giờ 6 đến 17 (6:00 đến 17:59) là `day`, còn lại `night`.
  3. Nếu đọc localStorage lỗi (chế độ riêng tư, bị chặn) → bỏ qua, dùng bước 2.
- Logic trên viết thành **hàm thuần** `resolveTheme(stored, hour)` có unit test.
- **Không nháy:** một inline script nhỏ trong `<head>` chạy trước khi trang hiển thị, đặt class `.dark` nếu cần. `<html>` có `suppressHydrationWarning`. Script không được phụ thuộc bundle JS. Logic trong script phải khớp với `resolveTheme` (người làm tự chọn cách giữ hai bên đồng bộ, nhưng phải có e2e test chứng minh).
- **Nút ngày/đêm:** bấm thì đổi theme ngay, lưu vào localStorage. Icon mặt trời/mặt trăng (lucide, đi kèm shadcn). `aria-label` mô tả hành động ("Chuyển sang ban đêm" / "Switch to night").
- Khi trang đang mở mà qua mốc 18:00, **không** tự đổi theme.
- Đổi theme trong đợt này là đổi ngay, không có hiệu ứng chuyển (crossfade là A9, để sau).

## 8. Nội dung

### 8.1 Cấu trúc file

```
messages/vi.json, messages/en.json   ← chữ giao diện + copy (Hero, Lời tựa, Liên hệ, nhãn…)
content/types.ts                     ← kiểu dữ liệu
content/profile.ts                   ← thông tin cá nhân
content/companies.ts                 ← 3 công ty + project (mock)
```

Hai file messages phải có **cùng bộ key**. Có test kiểm tra điều này.

### 8.2 Kiểu dữ liệu

Phác thảo (người làm có thể chỉnh tên, nhưng giữ đủ ý):

```ts
export const locales = ['vi', 'en'] as const;
export type Locale = (typeof locales)[number];
export type Localized = Record<Locale, string>;   // thiếu ngôn ngữ → lỗi typecheck

export type YearMonth = `${number}-${number}`;     // 'YYYY-MM'

type ProjectBase = {
  id: string;
  name: Localized;
  summary: Localized;     // mô tả ngắn
  contribution: Localized; // phần mình làm
  impact: Localized;      // ưu tiên có số liệu
  stack: string[];
  isMock: boolean;
};
export type PublicProject = ProjectBase & { visibility: 'public'; url: string };
export type PrivateProject = ProjectBase & {
  visibility: 'private';
  illustration?: { src: string; alt: Localized }; // đợt này để trống
};
export type Project = PublicProject | PrivateProject;

export type MapSlot = 'bottom-left' | 'bottom-right' | 'top-right';

export type Company = {
  id: 'geocomply' | 'saola-labs' | 'vietnam-silicon'; // cũng là id anchor của section
  name: string;
  role: Localized;
  start: YearMonth;
  end: YearMonth | null;   // null = hiện tại
  stack: string[];
  mapSlot: MapSlot;
  projects: Project[];     // 2–4
  isMock: boolean;         // true nếu role/stack còn là dữ liệu giả
};

export type Profile = {
  displayName: 'Tín';
  yearsOfExperience: number;   // hiển thị "N+ năm"
  cvUrl: Localized;            // cùng một link cho cả hai, tách sẵn để sau này có CV riêng
  email: string;
  githubUrl: string;
  linkedinUrl: string;
};
```

- Slot "?" không nằm trong `companies`, nó là một phần cố định của Map, chữ lấy từ messages.
- Ngày tháng hiển thị dạng `MM/YYYY – MM/YYYY`; `end = null` → "nay" / "Present". Viết thành hàm thuần có unit test.

### 8.3 Dữ liệu ban đầu

Nội dung được sinh từ master CV của chủ dự án (D16). **Toàn bộ nội dung công ty và project nằm ở Phụ lục A**, người làm chép nguyên văn vào `content/companies.ts`.

| Công ty | Vai trò | Thời gian | Slot |
|---|---|---|---|
| Geocomply | Full Stack Engineer | 2022-05 → 2024-06 | bottom-left |
| Saola Labs | Frontend Engineer | 2024-07 → 2025-03 | bottom-right |
| Vietnam Silicon | Frontend Engineer | 2025-05 → nay | top-right |

- Mỗi công ty có 3 project, tất cả đều là `private` (không có link, chưa có ảnh minh họa).
- Mọi công ty và project gắn `isMock: true`. Ở đây cờ này nghĩa là **nội dung nháp, chưa được chủ dự án duyệt**.
- `profile.ts`:
  - `displayName: 'Tín'`
  - `yearsOfExperience: 4`
  - `email: 'btrongtin891@gmail.com'`
  - `githubUrl: 'https://github.com/btrongtin'`
  - `linkedinUrl: 'https://linkedin.com/in/tinbuitrong'`
  - `cvUrl`: **placeholder** `https://example.com/cv` cho cả `vi` và `en`, kèm comment `TODO: link Google Drive /view` để chủ dự án điền.
- **Không** đưa số điện thoại lên trang.
- Có unit test kiểm tra dữ liệu: id công ty không trùng; mỗi slot chỉ dùng một lần; công ty xếp theo `start` tăng dần; mỗi công ty có 2–4 project; id project không trùng.

### 8.4 Copy nháp (chủ dự án sẽ duyệt / sửa)

**Header**

| Key | VI | EN |
|---|---|---|
| nav.journey | Hành trình | Journey |
| nav.contact | Liên hệ | Contact |
| locale.switchTo | English | Tiếng Việt |
| locale.ariaLabel | Chuyển sang tiếng Anh | Switch to Vietnamese |
| theme.toNight | Chuyển sang ban đêm | Switch to night |
| theme.toDay | Chuyển sang ban ngày | Switch to day |

**Hero**

| Key | VI | EN |
|---|---|---|
| hero.greeting | Xin chào, mình là | Hi, I'm |
| hero.name | Tín | Tín |
| hero.role | Frontend Engineer · {years}+ năm kinh nghiệm | Frontend Engineer · {years}+ years of experience |
| hero.summary | Mình xây dựng ứng dụng web production với React, Next.js và TypeScript: từ hệ thống B2B nhiều module do mình một tay làm frontend, SDK onboarding dùng cho hơn 20 khách hàng, tới nền tảng chống gian lận xử lý hơn 30 triệu giao dịch mỗi tháng. Cuộn xuống để cùng mình đi qua hành trình ở ba công ty. | I build production web apps with React, Next.js and TypeScript: from a multi-module B2B platform where I was the sole frontend engineer, to an onboarding SDK used by 20+ clients, to an anti-fraud platform processing 30M+ transactions a month. Scroll down and ride along through my journey across three companies. |
| hero.cta.cv | Xem CV | View CV |
| hero.cta.contact | Liên hệ | Contact me |

(`hero.name` lấy từ `profile.displayName`; `{years}` lấy từ `profile.yearsOfExperience`.)

**Hành trình (Map)**

| Key | VI | EN |
|---|---|---|
| journey.title | Hành trình | The journey |
| journey.intro | Ba chặng đã qua, một chặng đang chờ. Chọn một điểm dừng để xem chi tiết. | Three stops so far, one still ahead. Pick a stop to see the details. |
| journey.next.title | Sẵn sàng cho chặng đường mới | Ready for the next leg |
| journey.next.body | Mình đang tìm cơ hội Frontend / Fullstack tiếp theo. Cùng trò chuyện nhé! | Open to my next Frontend / Fullstack role. Let's talk! |
| journey.next.cta | Liên hệ → | Contact me → |

**Section công ty**

| Key | VI | EN |
|---|---|---|
| company.role | Vai trò | Role |
| company.period | Thời gian | Period |
| company.stack | Công nghệ | Tech stack |
| company.projects | Dự án | Projects |
| company.present | nay | Present |
| project.contribution | Phần mình làm | What I did |
| project.impact | Kết quả | Impact |
| project.view | Xem dự án | View project |
| project.illustration | Ảnh minh họa | Illustration |

**Lời tựa**

| Key | VI | EN |
|---|---|---|
| foreword.title | Lời tựa | Foreword |
| foreword.body | Mình là một người học không ngừng. Trong thời đại AI, công cụ thay đổi từng tháng: hôm nay mình viết spec trước, để Claude Code và Cursor cùng làm, rồi tự kiểm chứng từng thay đổi. Công cụ sẽ còn đổi nữa, nhưng điều mình giữ lại là sự tò mò, thói quen tự kiểm chứng và mong muốn làm ra những sản phẩm mà người dùng thật sự thấy dễ chịu. Ở chặng tiếp theo, mình muốn đồng hành cùng một đội ngũ cũng nghĩ như vậy. | I'm a continuous learner. In the age of AI, tools change every month: today I write the spec first, build alongside Claude Code and Cursor, and verify every change myself. The tools will keep changing, but what I hold on to is curiosity, the habit of verifying things for myself, and the drive to build products people genuinely enjoy using. For the next leg, I'd love to ride with a team that thinks the same way. |

**Liên hệ**

| Key | VI | EN |
|---|---|---|
| contact.title | Liên hệ | Get in touch |
| contact.body | Mình luôn sẵn lòng trò chuyện về cơ hội mới, những dự án thú vị, hay đơn giản là chuyện frontend. | Always happy to chat about new opportunities, interesting projects, or just frontend things. |
| contact.email | Email | Email |
| contact.github | GitHub | GitHub |
| contact.linkedin | LinkedIn | LinkedIn |
| footer.copyright | © {year} Tín | © {year} Tín |

**Metadata**

| Key | VI | EN |
|---|---|---|
| meta.title | Tín · Frontend Engineer | Tín · Frontend Engineer |
| meta.description | Portfolio của Tín, Frontend Engineer hơn 4 năm kinh nghiệm với React, Next.js và TypeScript. | Portfolio of Tín, a Frontend Engineer with 4+ years of experience in React, Next.js and TypeScript. |

## 9. Các section

Thứ tự trong DOM = thứ tự hiển thị. Mỗi section là `<section>` có `id` và `aria-labelledby` trỏ tới heading của nó.

| id | Nội dung | Heading |
|---|---|---|
| `hero` | greeting, tên, role, summary; CTA: "Xem CV" (mở `cvUrl[locale]` ở tab mới, `rel="noopener noreferrer"`), "Liên hệ" (→ `#contact`), icon link LinkedIn, GitHub (có `aria-label`, mở tab mới) | `h1` = "Tín" (h1 duy nhất của trang) |
| `journey` | title, intro, lưới 4 slot | `h2` |
| `geocomply`, `saola-labs`, `vietnam-silicon` | tên công ty, vai trò, thời gian, stack (dạng chip), danh sách project | `h2` = tên công ty; mỗi project `h3` |
| `foreword` | title, body (text tĩnh, chưa có hiệu ứng gõ) | `h2` |
| `contact` | title, body, email (`mailto:`), GitHub, LinkedIn, copyright. Dùng `<footer>` bên trong hoặc bao ngoài, miễn là landmark hợp lệ | `h2` |

### 9.1 Map (lưới 4 slot)

- Lưới 2×2. Vị trí trên màn hình: trên trái = "?", trên phải = Vietnam Silicon, dưới trái = Geocomply, dưới phải = Saola Labs.
- **Thứ tự trong DOM theo thời gian**: Geocomply → Saola Labs → Vietnam Silicon → "?". Vị trí trên lưới đặt bằng CSS grid areas lấy từ `mapSlot`. Như vậy bàn phím và screen reader đi theo thứ tự thời gian.
- Mỗi slot công ty là một `<a href="#<company.id>">`, hiển thị tên công ty (logo để sau), vai trò, thời gian. Slot "?" hiển thị `journey.next.*`, cả khối là link `#contact`.
- Focus thấy rõ (`:focus-visible`, dùng token ring). Hover chỉ đổi nhẹ màu nền / viền, chưa có hiệu ứng balo.
- Dùng được trên mobile (lưới vẫn 2×2, chữ co lại; nếu quá chật thì tự chọn cách hợp lý, nhưng giữ thứ tự DOM).

### 9.2 Card project

- Dùng component Card của shadcn.
- Gồm: tên (`h3`), summary, "Phần mình làm", "Kết quả" (nhấn mạnh hơn), stack (chip).
- Public: link "Xem dự án" mở tab mới.
- Private: khung placeholder tỉ lệ cố định cho ảnh minh họa sau này, có nhãn "Ảnh minh họa" / "Illustration". Đợt này khung để trống (màu token), `aria-hidden`.

### 9.3 Cuộn tới anchor

- `scroll-behavior: smooth` trên `<html>`, tắt khi `prefers-reduced-motion: reduce`.
- `scroll-margin-top` trên mọi section (xem 5.3).

## 10. Design tokens và `docs/design.md`

### 10.1 Tokens

- Dùng hệ biến của shadcn (`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--ring`, …) làm lớp nền, giá trị riêng cho `:root` (ngày) và `.dark` (đêm).
- Thêm token riêng của dự án, khai báo cùng cách và đưa vào Tailwind theme:
  - `--road-width` (56px / 26px theo breakpoint)
  - `--frame-radius`
  - `--glass-bg`, `--glass-border`, `--glass-blur`, `--glass-bg-fallback` (khi không có `backdrop-filter`)
  - `--header-bg`, `--header-bg-fallback`
  - `--scene-bg` (gradient placeholder của L0/L3, ngày và đêm)
  - `--content-max-width`
  - Motion: `--duration-fast`, `--duration-base`, `--duration-slow`, `--ease-standard` (đợt này mới dùng ít, nhưng khai báo sẵn)
- Giá trị màu đợt này là **tạm**. Yêu cầu duy nhất: chữ chính và chữ phụ trên `--glass-bg` đạt WCAG AA (4.5:1) ở cả ngày lẫn đêm. Bảng màu chốt ở P3 khi có tranh thật (D10).
- Font: Be Vietnam Pro qua `next/font`, subset `latin` + `vietnamese`, khai báo thành biến font cho Tailwind. Font chốt ở P3.

### 10.2 `docs/design.md` (bản khung)

Tạo file với các mục sau, điền giá trị hiện tại và ghi rõ chỗ nào **tạm, chốt ở P3**:
1. Mood và nguyên tắc (lấy từ brief: tươi sáng, anime, nội dung trước hiệu ứng; đêm ấm, có đèn vàng).
2. Bảng token màu theo vai trò, ngày và đêm, kèm yêu cầu tương phản.
3. Typography: font, thang cỡ chữ, line-height.
4. Kính mờ: blur, độ trong, viền, fallback.
5. Khoảng cách, bo góc, bóng.
6. Motion: thời lượng, easing, quy tắc reduced-motion (trỏ tới bảng A1–A13 trong brief).
7. Bố cục 4 lớp (tóm tắt mục 5 của spec này).
8. Component patterns: slot Map, card project, chip stack, nút, link.
9. Những điều không làm: không màu/kích thước viết cứng, không chữ trong ảnh, không thêm thư viện UI ngoài shadcn/Base UI.

Sau khi tạo, cập nhật **Bản đồ tài liệu** trong `CLAUDE.md` (bỏ chữ "chưa tạo").

### 10.4 `docs/content-guide.md`

Đợt này tạo luôn file này, vì mô hình nội dung được dựng trong đợt này (*quyết định của Claude*). Nội dung:
1. **Cấu trúc file nội dung:** messages, `content/profile.ts`, `content/companies.ts`. Chữ nào để ở đâu.
2. **Schema:** công ty, project (public/private), profile. Ý nghĩa từng trường.
3. **Cách viết:**
   - Xưng "mình" trong tiếng Việt, giọng thân thiện, ngắn gọn.
   - Impact ưu tiên có số liệu, theo mẫu "động từ + kết quả + số liệu".
   - Mô tả ngắn: 1–2 câu.
4. **Quy tắc NDA:**
   - Project private không có link.
   - Ảnh minh họa chỉ ở mức khái niệm, không lộ UI hay flow thật, và phải gắn nhãn.
5. **Mock data:** cờ `isMock`. Trước khi ra mắt phải thay hết dữ liệu mock (D9).
6. **Cách thêm ngôn ngữ mới:**
   - Thêm vào `locales`.
   - Typecheck sẽ chỉ ra các trường `Localized` còn thiếu.
   - Thêm file messages mới.
   - Font CJK cần subset.

Sau khi tạo, cập nhật **Bản đồ tài liệu** trong `CLAUDE.md`.

`docs/performance-a11y.md` để sang đợt 2. Đợt 2 thêm JS chạy theo scroll, nên đó mới là lúc đo ngân sách JS và hiệu năng có ý nghĩa.

### 10.3 Trang styleguide nội bộ

- Route: `/[locale]/styleguide`. (Không dùng tên `_styleguide`: trong App Router, thư mục bắt đầu bằng `_` là private folder, không tạo route.)
- Hiển thị: bảng màu token, thang chữ, kính mờ mẫu, nút, chip, card project mẫu, slot Map mẫu. Có nút ngày/đêm để so sánh.
- Chỉ bật khi biến môi trường `ENABLE_STYLEGUIDE=1`. Không có biến → `notFound()`. Không đưa vào sitemap, có `robots: noindex`.
- Ghi biến này vào `.env.example`.

## 11. Accessibility

- Landmark: `header`, `main`, `footer` (hoặc tương đương), `nav` có `aria-label`.
- Một `h1` duy nhất, các heading không nhảy cấp.
- Có link "Bỏ qua tới nội dung" (skip link) hiện khi focus.
- L0, L1, L3 đều `aria-hidden`, không nhận focus, không chặn click (`pointer-events: none` cho L0/L1/L3).
- Link mở tab mới có báo hiệu cho screen reader (ví dụ chữ ẩn "(mở tab mới)" / "(opens in new tab)", qua i18n).
- Tương phản AA ở cả hai theme. Focus ring thấy rõ trên kính mờ ở cả hai theme.

## 12. Kiểm thử

Các lệnh sau phải có và phải pass: `lint`, `typecheck`, `test` (Vitest), `test:e2e` (Playwright), `build`.

**Unit (Vitest)**
- `resolveTheme`: có giá trị lưu hợp lệ; giá trị lưu không hợp lệ; không có giá trị lưu với các mốc giờ 5, 6, 17, 18, 23.
- Định dạng khoảng thời gian công ty (VI/EN, có và không có `end`).
- Toàn vẹn dữ liệu nội dung (mục 8.3).
- Hai file messages có cùng bộ key.

**E2E (Playwright, chạy trên bản build production)**
- `/` với `Accept-Language: en-US` → `/en`; với `vi` hoặc không xác định → `/vi`.
- `/vi` và `/en` có `h1` "Tín", `<html lang>` đúng.
- Không nháy theme:
  - localStorage `theme=night` → `<html>` có class `dark` ngay ở lần vẽ đầu (kiểm tra trước khi hydrate, ví dụ chặn JS bundle hoặc kiểm tra trong `DOMContentLoaded`).
  - Không có localStorage, giả lập giờ 20:00 → `dark`; giả lập 10:00 → không có `dark`.
- Bấm nút ngày/đêm → class đổi, tải lại trang vẫn giữ.
- Bấm slot Geocomply trên Map → URL có `#geocomply`, section hiện trong khung nhìn, heading không bị header che.
- Đi bằng Tab qua 4 slot theo đúng thứ tự thời gian.
- Ở `/vi#saola-labs`, bấm nút đổi ngôn ngữ → `/en#saola-labs`.
- `/vi/styleguide` trả 404 khi không có `ENABLE_STYLEGUIDE`.
- Khung nhìn mobile (ví dụ 390×844) và desktop (1440×900): nội dung không tràn ngang.

**Kiểm tra bằng mắt** (ghi trong plan để người làm tự chụp và soát)
- Cuộn qua toàn trang ở desktop và mobile, ngày và đêm: nội dung không lọt ra dải viền; góc khung không có vệt lạ.

## 13. Phần để người làm tự quyết

- Tên file / component cụ thể ngoài những tên đã nêu trong spec.
- Kỹ thuật mask chính xác cho L3 (miễn đạt yêu cầu 5.1).
- Cách giữ inline script và `resolveTheme` đồng bộ (miễn có e2e chứng minh).
- Giá trị token tạm (miễn đạt AA).
- Nội dung mock cụ thể (miễn nhìn rõ là giả và đủ trường).
- Cấu hình ESLint/Prettier (dùng mặc định của template, thêm Prettier nếu template chưa có).

## 14. Ghi chú về nội dung

- Mọi nội dung (mục 8.4 và Phụ lục A) là bản nháp sinh từ master CV. Chủ dự án sẽ review sau khi xong tất cả các bước, nên người implement **chép nguyên văn, không tự sửa nội dung**.
- Các số liệu được giữ nguyên như CV ghi. Những số CV đánh dấu là ước lượng đã được ghi chú ở Phụ lục A để chủ dự án soát lại.

---

## Phụ lục A — Nội dung công ty và project

Stack của công ty hiển thị dạng chip. Project nào cũng là `private`, không có link, không có ảnh. Id project dùng kebab-case như trong bảng.

### A.1 Geocomply — `geocomply`

- **Vai trò:** Full Stack Engineer / Full Stack Engineer
- **Thời gian:** 2022-05 → 2024-06
- **Stack:** React, Node.js, Google Maps API, Jest, Mocha

| id | Trường | VI | EN |
|---|---|---|---|
| `transaction-map` | name | Transaction Map | Transaction Map |
| | summary | Bản đồ giao dịch theo thời gian thực cho đội vận hành: mỗi giao dịch mới hiện thành một ghim đúng vị trí trên bản đồ. | A real-time transaction map for the operations team: every new transaction appears as a pin at its exact location. |
| | contribution | Xây dựng bản đồ với React và Google Maps API, cập nhật giao dịch mới mỗi giây; gom cụm các điểm dày đặc (tách ra khi zoom) và xử lý rò rỉ bộ nhớ từ marker và listener cũ. | Built the map with React and Google Maps API, polling new transactions every second; clustered dense locations (expanding on zoom) and fixed memory leaks from stale markers and listeners. |
| | impact | Bản đồ vẫn mượt với hơn 2.000 ghim cập nhật mỗi giây. | Kept the map smooth with 2k+ pins updating every second. |
| | stack | React, Google Maps API, Node.js | |
| `onboarding-sdk` | name | SDK onboarding | Onboarding SDK |
| | summary | SDK/plugin onboarding dùng lại được, tích hợp vào sản phẩm của các khách hàng để xác minh người dùng. | A reusable onboarding SDK/plugin that clients embed in their products to verify users. |
| | contribution | Xây dựng SDK và luồng onboarding dùng chung cho nhiều khách hàng. | Built the SDK and the shared onboarding flow used across clients. |
| | impact | Được hơn 20 khách hàng sử dụng; tỉ lệ xác minh thành công tăng từ 85% lên 93%. | Used by 20+ clients; raised verification success rate from 85% to 93%. |
| | stack | JavaScript, React | |
| `anti-fraud-detections` | name | Detection chống gian lận | Anti-fraud detections |
| | summary | Các detection mới cho nền tảng chống gian lận dựa trên vị trí địa lý. | New detections for a geolocation anti-fraud platform. |
| | contribution | Nghiên cứu và đưa vào production 4 detection; nâng độ phủ unit test từ 65% lên 80% với Jest và Mocha để release ổn định hơn. | Researched and shipped 4 detections; raised unit test coverage from 65% to 80% with Jest and Mocha for more stable releases. |
| | impact | Độ chính xác phát hiện tăng khoảng 5% trên nền tảng xử lý hơn 30 triệu giao dịch mỗi tháng. | Improved detection accuracy by ~5% on a platform processing 30M+ transactions a month. |
| | stack | Node.js, Jest, Mocha | |

### A.2 Saola Labs — `saola-labs`

- **Vai trò:** Frontend Engineer / Frontend Engineer
- **Thời gian:** 2024-07 → 2025-03
- **Stack:** React, JavaScript, Construct 3, Figma, Lighthouse

| id | Trường | VI | EN |
|---|---|---|---|
| `legacy-migration` | name | Chuyển đổi code cũ sang React | Legacy migration to React |
| | summary | Đưa ứng dụng JavaScript cũ sang kiến trúc React dạng module mà không làm gián đoạn tính năng đang chạy. | Moved a legacy JavaScript app to a modular React architecture without disrupting existing features. |
| | contribution | Refactor hơn 15 màn hình sang React, giữ tương thích ngược trong suốt quá trình chuyển đổi; tối ưu render bằng memoization, tách component và lazy loading; dùng Lighthouse để cải thiện Core Web Vitals và accessibility. | Refactored 15+ screens into React while keeping backward compatibility throughout; optimized rendering with memoization, component isolation and lazy loading; used Lighthouse audits to improve Core Web Vitals and accessibility. |
| | impact | Độ phản hồi giao diện tăng khoảng 30%. | Improved UI responsiveness by ~30%. |
| | stack | React, JavaScript, Lighthouse | |
| `game-integration` | name | Tích hợp React với game engine | React ↔ game engine integration |
| | summary | Lớp giao tiếp giữa ứng dụng React và game Construct 3 chạy trong iframe. | The communication layer between a React app and a Construct 3 game running in an iframe. |
| | contribution | Xây dựng cơ chế trao đổi message qua iframe, giữ state nhất quán giữa hai ứng dụng. | Built the iframe messaging layer and kept state consistent across both apps. |
| | impact | Hai ứng dụng chạy như một sản phẩm liền mạch, state luôn đồng bộ. | The two apps work as one seamless product with state always in sync. |
| | stack | React, Construct 3, postMessage | |
| `ui-and-security` | name | Giao diện từ Figma và tăng cường bảo mật | Figma-to-UI and security hardening |
| | summary | Hiện thực thiết kế Figma thành component React responsive và rà soát bảo mật phía client. | Turned Figma designs into responsive React components and reviewed client-side security. |
| | contribution | Chuyển thiết kế Figma thành hơn 30 component React responsive, bám sát thiết kế; tìm và sửa lỗ hổng XSS/CSRF. | Converted Figma designs into 30+ responsive React components with high fidelity; found and fixed XSS/CSRF vulnerabilities. |
| | impact | Hơn 30 component dùng lại được; sửa 3 lỗ hổng XSS/CSRF, giúp tương tác với API an toàn hơn. | 30+ reusable components; fixed 3 XSS/CSRF vulnerabilities, making API interactions safer. |
| | stack | React, Figma | |

### A.3 Vietnam Silicon — `vietnam-silicon`

- **Vai trò:** Frontend Engineer / Frontend Engineer
- **Thời gian:** 2025-05 → nay (`end: null`)
- **Stack:** React, TypeScript, MUI, ECharts, Axios, WebSocket, SSE

| id | Trường | VI | EN |
|---|---|---|---|
| `central-lab` | name | Central Lab | Central Lab |
| | summary | Hệ thống B2B số hóa quy trình cấp chứng nhận xuất khẩu GAP cho một mạng lưới phòng thí nghiệm tại Thái Lan. | A B2B system digitizing GAP export certification for a laboratory network in Thailand. |
| | contribution | Là frontend engineer duy nhất từ con số 0 tới bản demo: tự quyết định kiến trúc frontend; chuyển biểu mẫu giấy nhiều trang thành luồng nhiều bước có validate và logic điều kiện; làm xác thực JWT với refresh token ngầm và phân quyền giao diện cho 3 vai trò. | Sole frontend engineer from zero to demo: owned the frontend architecture; turned a multi-page paper form into a step-by-step flow with validation and conditional logic; implemented JWT auth with silent token refresh and role-based UI permissions for 3 user roles. |
| | impact | Hơn 6 module, hơn 20 màn hình cho 3 vai trò người dùng ở 5 văn phòng khu vực. | 6+ modules and 20+ screens for 3 user roles across 5 regional offices. |
| | stack | React, TypeScript, MUI, Axios | |
| `admin-dashboard` | name | Dashboard quản trị và thống kê | Admin and analytics dashboard |
| | summary | Dashboard cho nhân viên nội bộ theo dõi hồ sơ chứng nhận và tiến độ của các phòng thí nghiệm. | A dashboard for internal staff to track certification applications and lab progress. |
| | contribution | Xây dựng màn hình theo dõi, lọc và cập nhật trạng thái hồ sơ; giữ hiệu năng với dữ liệu lớn bằng phân trang, memoization và virtualization; làm biểu đồ thống kê tương tác bằng ECharts. | Built screens to track, filter and update application status; kept rendering fast on large datasets with pagination, memoization and virtualization; built interactive statistics charts with ECharts. |
| | impact | Quản lý hơn 1.000 hồ sơ chứng nhận; theo dõi tiến độ của 5 phòng thí nghiệm trên một màn hình. | Handles 1,000+ certification applications; tracks progress across 5 labs on one screen. |
| | stack | React, TypeScript, ECharts | |
| `realtime-integration` | name | Cập nhật thời gian thực và tích hợp microservice | Real-time updates and microservice integration |
| | summary | Lớp dữ liệu giữ giao diện đồng bộ với nhiều backend microservice. | The data layer that keeps the UI in sync with many microservice backends. |
| | contribution | Tích hợp frontend với các microservice qua REST API; làm cập nhật thời gian thực bằng WebSocket và SSE; cùng BA, backend và QA làm rõ yêu cầu với khách hàng và đề xuất luồng, component được team áp dụng. | Integrated the frontend with microservices through REST APIs; built real-time updates with WebSocket and SSE; worked with BAs, backend and QA to clarify requirements with the client and proposed flows and components the team adopted. |
| | impact | Kết nối hơn 8 backend microservice; hơn 5 luồng và component do mình đề xuất được team áp dụng. | Connected to 8+ microservice backends; 5+ flows and components I proposed were adopted by the team. |
| | stack | WebSocket, SSE, REST, Axios | |

### A.4 Ghi chú cho chủ dự án khi review

- Các số sau trong CV đang đánh dấu ước lượng/cần review: biểu mẫu giấy "10+ trang" (đã bỏ số), 1.000+ hồ sơ, 8+ microservice, 15+ màn hình, 30+ component, 3 lỗ hổng.
- Đã bỏ con số "giảm ~40% thời gian implement nhờ AI" vì CV ghi chưa rõ cách đo.
- Tên thật của Transaction Map không xuất hiện ở đâu (theo ghi chú trong CV).
- Vietnam Silicon hiển thị "nay" giống CV.
