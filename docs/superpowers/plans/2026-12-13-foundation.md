# Đợt 1 — Nền móng: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng project Next.js cho portfolio. Khi xong, `/vi` và `/en` hiển thị khung kính mờ trên nền placeholder, có 4 lớp hiển thị, đủ các section với nội dung từ file cấu hình, đổi được ngôn ngữ và ngày/đêm không nháy. Chưa có xe và chưa có art.

**Architecture:**
- Một trang duy nhất cho mỗi locale (`src/app/[locale]/page.tsx`), render tĩnh lúc build. Chỉ `src/proxy.ts` của next-intl chạy ở runtime.
- Nội dung tách hai loại:
  - Chữ giao diện nằm trong `messages/{vi,en}.json`.
  - Công ty, project và profile nằm trong `src/content/*.ts`, có kiểu chặt.
- Bốn lớp hiển thị:
  - L0: nền cố định.
  - L1: tấm kính cố định.
  - L2: nội dung, cuộn bằng window.
  - L3: viền cố định, vẽ lại L0 và dùng mask để chỉ hiện dải viền.
- Theme được đặt bằng inline script trong `<head>` trước khi trang hiển thị.

**Tech Stack:**

| Thư viện | Phiên bản |
|---|---|
| Next.js | 16.5.x |
| React | 19.x |
| TypeScript | theo template |
| Tailwind CSS | 4.3.x |
| shadcn CLI | 4.24.x, base = Base UI |
| next-intl | 4.17.x |
| Vitest | 5.x |
| Playwright | 1.66.x |
| Node | 24, dùng npm |

**Trạng thái:** đã duyệt (2026-12-13)

**Spec:** [docs/superpowers/specs/2026-12-13-foundation-design.md](../specs/2026-12-13-foundation-design.md). Đọc spec trước khi làm. Spec chứa copy (mục 8.4) và nội dung công ty (Phụ lục A) mà plan này **không chép lại**.

**Đọc thêm:** [CLAUDE.md](../../../CLAUDE.md), [docs/decisions.md](../../decisions.md).

## Global Constraints

Mọi task đều phải tuân theo các ràng buộc sau.

**Stack và thư viện**
- Package manager là **npm**. Không dùng `output: 'export'`.
- shadcn/ui với **Base UI** (`-b base`). Không cài Radix hay thư viện UI nào khác.
- Thêm component bằng `npx shadcn@latest add <name>`.
- Link trông như nút: dùng `<a className={buttonVariants(...)}>`. **Không** dùng `<Button render={<a/>}>`, vì Base UI gán `role="button"`.
- Không thêm dependency runtime ngoài: next, react, react-dom, next-intl, những gì shadcn tự cài, và lucide-react.
- Dev dependency được phép: vitest, @vitejs/plugin-react, vite-tsconfig-paths, jsdom, @playwright/test, @axe-core/playwright, prettier.

**Chữ và nội dung**
- Mọi chữ hiển thị đi qua next-intl (`messages/*.json`) hoặc `src/content/*.ts`. Không viết chữ cứng trong component.
  - Ngoại lệ duy nhất: trang `/styleguide` nội bộ được dùng chữ tiếng Anh viết cứng.
- Copy lấy **nguyên văn** từ spec mục 8.4. Nội dung công ty lấy **nguyên văn** từ spec Phụ lục A. Không tự sửa câu chữ.
- Tên hiển thị luôn là `Tín` (có dấu). Không đưa số điện thoại lên trang.

**Theme và token**
- Đêm = class `dark` trên `<html>`. Ngày = không có class.
- localStorage key `theme`, giá trị `"day"` hoặc `"night"`. Ngày là khi `6 <= giờ < 18`.
- Mọi màu, khoảng cách, bo góc, bóng, motion dùng token (CSS variable). Không dùng màu hex hay giá trị tùy ý (`p-[13px]`) trong component.
- `--road-width`: `26px` dưới `48rem`, `56px` từ `48rem` trở lên.
- Chỉ có 2 lớp `backdrop-filter`: L1 và header.

**Animation và a11y**
- Chỉ animate `transform`/`opacity`.
- `scroll-behavior: smooth` tắt khi `prefers-reduced-motion: reduce`.
- Chữ trên kính mờ và header phải đạt WCAG AA (4.5:1) ở cả ngày lẫn đêm.

**Quy trình**
- **Task có UI (Task 5, 6, 7): gọi skill `hallmark` trước khi viết markup và style.** Kết quả của hallmark vẫn phải theo các ràng buộc ở đây. Nếu hallmark mâu thuẫn với chúng thì ràng buộc ở đây thắng, và ghi chú lại để báo chủ dự án.
- Mỗi task chỉ được coi là xong khi `npm run lint`, `npm run typecheck`, `npm test` và test e2e của task đều pass.
- Gặp chỗ plan sai hoặc thiếu: dừng lại và ghi chú, không tự đổi hướng.

## Review Focus

Năm tình huống spec ngầm yêu cầu nhưng dễ bị bỏ sót. Mỗi dòng đã có test ở task tương ứng.

1. **localStorage bị chặn** (Safari private, trình duyệt cấm storage): trang vẫn hiển thị, theme theo giờ, nút đổi theme vẫn đổi được trong phiên mà không văng lỗi. Test ở Task 4.
2. **Giá trị `theme` rác trong localStorage** (ví dụ `"dark"` do code cũ để lại): coi như chưa chọn, rơi về theme theo giờ. Test ở Task 4.
3. **Locale hoặc đường dẫn không tồn tại** (`/fr`, `/vi/abc`): trả trang 404 có giao diện, không crash. Test ở Task 3.
4. **Màn hình rất hẹp (320px)**: không có thanh cuộn ngang, chữ dài (tên project, stack) tự xuống dòng. Test ở Task 6.
5. **Mở thẳng link có hash** (`/en#vietnam-silicon` từ LinkedIn): heading của section không bị header che. Test ở Task 6.

---

## File Structure

```
src/
  proxy.ts                          # next-intl: nhận diện locale, redirect "/"
  i18n/
    routing.ts                      # locales, defaultLocale
    request.ts                      # getRequestConfig, nạp messages
    navigation.ts                   # Link, useRouter, usePathname theo locale
  app/
    globals.css                     # token (shadcn + dự án), lớp L0–L3
    [locale]/
      layout.tsx                    # <html>, font, theme script, metadata, FrameLayers, Header
      page.tsx                      # ghép các section
      not-found.tsx                 # 404 có giao diện
      [...rest]/page.tsx            # bắt mọi path lạ → notFound()
      styleguide/page.tsx           # trang nội bộ, chỉ bật khi ENABLE_STYLEGUIDE=1
  lib/
    theme.ts                        # resolveTheme, applyInitialTheme, themeInitScript, THEME_STORAGE_KEY
    format.ts                       # formatPeriod
  content/
    types.ts                        # Locale, Localized, Company, Project, Profile…
    profile.ts
    companies.ts
  components/
    ui/                             # do shadcn sinh (button, card, badge)
    layout/
      frame-layers.tsx              # L0, L1, L3
      scene-background.tsx          # nền dùng chung cho L0 và L3
      site-header.tsx
      skip-link.tsx
      theme-toggle.tsx              # client
      locale-switcher.tsx           # client
      external-link.tsx             # <a target=_blank> + chữ ẩn "(mở tab mới)"
    sections/
      hero-section.tsx
      journey-section.tsx           # Map 4 slot
      company-section.tsx
      project-card.tsx
      foreword-section.tsx
      contact-section.tsx
messages/vi.json, messages/en.json
e2e/*.spec.ts
docs/design.md, docs/content-guide.md
```

Unit test đặt cạnh file nguồn (`*.test.ts`).

---

### Task 0: Tạo nhánh

- [ ] **Step 1:** Tạo nhánh làm việc từ `main`:

```bash
git checkout main
git pull
git checkout -b feat/foundation
```

Expected: `git branch --show-current` in ra `feat/foundation`.

---

### Task 1: Scaffold project và hạ tầng test

**Files:**
- Create: toàn bộ project do shadcn CLI sinh ra, `vitest.config.mts`, `playwright.config.ts`, `.env.example`, `.prettierrc`, `src/lib/smoke.test.ts`, `e2e/smoke.spec.ts`
- Modify: `.gitignore` (gộp với bản có sẵn)
- Giữ nguyên: `docs/`, `CLAUDE.md`, `local/`

**Interfaces:**
- Produces:
  - Các script npm: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`, `format`.
  - Alias `@/*` → `./src/*`.

- [ ] **Step 1: Scaffold vào thư mục tạm, rồi chuyển vào repo**

Repo không rỗng, nên scaffold ở thư mục tạm bên ngoài rồi chép vào:

```bash
cd ..
npx shadcn@latest init -t next -b base -n portfolio-scaffold --no-monorepo --no-rtl
```

- Nếu CLI hỏi preset thì chọn mặc định.
- Chép mọi file trong `portfolio-scaffold/` vào gốc repo, **trừ** `.git/` và `README.md`. Nếu template sinh README thì giữ lại nhưng thay nội dung bằng 3 dòng: tên dự án, lệnh `npm run dev`, và trỏ tới `CLAUDE.md`.
- Nếu template không dùng thư mục `src/`: chuyển `app/`, `components/`, `lib/` vào `src/`, sửa `paths` trong `tsconfig.json` thành `"@/*": ["./src/*"]`, và sửa đường dẫn trong `components.json` cho khớp.
- Xóa `portfolio-scaffold/`.

- [ ] **Step 2: Gộp `.gitignore`**

Giữ mọi dòng đang có, thêm:

```
.next/
out/
next-env.d.ts
.env*
!.env.example
test-results/
playwright-report/
*.tsbuildinfo
```

- [ ] **Step 3: Kiểm tra `components.json`**

Xác nhận file thể hiện base là Base UI (không phải radix) và CSS variables đang bật. Sau đó:

```bash
npm install
npx shadcn@latest add button card badge
```

Expected: có `src/components/ui/button.tsx`, `card.tsx`, `badge.tsx`; không có package `@radix-ui/*` nào trong `package.json`.

- [ ] **Step 4: Cài công cụ test**

```bash
npm i -D vitest @vitejs/plugin-react vite-tsconfig-paths jsdom @playwright/test @axe-core/playwright prettier
npx playwright install chromium
```

- [ ] **Step 5: Cấu hình**

`vitest.config.mts`:
- plugins: `react()` và `tsconfigPaths()`.
- `test.include: ['src/**/*.test.{ts,tsx}']`.
- `test.environment: 'node'`. File nào cần DOM thì tự khai báo `// @vitest-environment jsdom`.

`playwright.config.ts`:
- `testDir: 'e2e'`, `use.baseURL: 'http://localhost:3000'`.
- Một project chromium.
- `webServer: { command: 'npm run build && npm run start', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI, timeout: 180_000 }`.

Các script trong `package.json` (giữ `dev`, `build`, `start`, `lint` của template):

```json
"typecheck": "tsc --noEmit",
"test": "vitest run",
"test:e2e": "playwright test",
"format": "prettier --write ."
```

`.env.example`:

```
# URL gốc dùng cho metadata (hreflang, OG)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
# Đặt =1 để bật trang /[locale]/styleguide
ENABLE_STYLEGUIDE=
```

`.prettierrc`: `{ "singleQuote": true }`. Nếu template đã có Prettier thì giữ cấu hình của template.

- [ ] **Step 6: Viết smoke test**

`src/lib/smoke.test.ts`: test `smoke > runs`, `expect(1 + 1).toBe(2)`.

`e2e/smoke.spec.ts`: test `home responds`, `const res = await page.goto('/')`, `expect(res?.ok()).toBe(true)`.

- [ ] **Step 7: Chạy toàn bộ**

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: tất cả PASS.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js + shadcn (Base UI) with Vitest and Playwright"
```

---

### Task 2: Mô hình nội dung và dữ liệu

**Files:**
- Create: `src/content/types.ts`, `src/content/profile.ts`, `src/content/companies.ts`, `src/content/companies.test.ts`, `src/lib/format.ts`, `src/lib/format.test.ts`

**Interfaces:**
- Produces (`src/content/types.ts`), đúng như spec mục 8.2:
  - `locales = ['vi','en'] as const`, `Locale`, `Localized = Record<Locale,string>`, `` YearMonth = `${number}-${number}` ``
  - `PublicProject | PrivateProject = Project`, `MapSlot`, `CompanyId = 'geocomply' | 'saola-labs' | 'vietnam-silicon'`, `Company`, `Profile`
- Produces:
  - `src/content/profile.ts`: `export const profile: Profile`
  - `src/content/companies.ts`: `export const companies: readonly Company[]`, theo thứ tự thời gian
  - `src/lib/format.ts`: `formatPeriod(start: YearMonth, end: YearMonth | null, presentLabel: string): string`

- [ ] **Step 1: Viết test (sẽ fail)**

`src/lib/format.test.ts`:
- `formatPeriod('2022-05', '2024-06', 'nay')` → `'05/2022 – 06/2024'`. Dấu nối là en dash `–`, hai bên có dấu cách.
- `formatPeriod('2025-05', null, 'nay')` → `'05/2025 – nay'`
- `formatPeriod('2025-05', null, 'Present')` → `'05/2025 – Present'`

`src/content/companies.test.ts`:
- `ids are unique`: tập `companies.map(c => c.id)` có 3 phần tử.
- `map slots are unique`: tập `mapSlot` có 3 phần tử.
- `sorted by start ascending`: `start` của mỗi công ty nhỏ hơn `start` của công ty kế tiếp (so chuỗi được).
- `matches spec periods`:
  - geocomply `2022-05`/`2024-06`/`bottom-left`
  - saola-labs `2024-07`/`2025-03`/`bottom-right`
  - vietnam-silicon `2025-05`/`null`/`top-right`
- `2–4 projects each`, `project ids unique across all companies`.
- `public projects have https url`: với mọi project `visibility === 'public'`, `url` bắt đầu bằng `https://`. Hiện chưa có project public nào, test vẫn phải chạy được.
- `no empty localized strings`: mọi trường `Localized` của công ty và project, ở cả `vi` và `en`, đều có `trim().length > 0`.
- `profile`: `displayName === 'Tín'`, `yearsOfExperience === 4`.

- [ ] **Step 2: Chạy test**

`npm test`. Expected: FAIL vì module chưa tồn tại.

- [ ] **Step 3: Implement**

- `types.ts`: theo spec mục 8.2. `Company.id` có kiểu `CompanyId`.
- `profile.ts`: giá trị theo spec mục 8.3. Riêng `cvUrl` là `{ vi: 'https://example.com/cv', en: 'https://example.com/cv' }` kèm comment `// TODO(owner): Google Drive /view link`.
- `companies.ts`: chép **nguyên văn** spec Phụ lục A.1–A.3: id, vai trò, thời gian, stack, 3 project mỗi công ty. Mọi project có `visibility: 'private'`, không có `illustration`. Mọi công ty và project có `isMock: true`.
  - Thêm comment đầu file: `// Draft content from master CV — isMock=true means "not yet reviewed by owner" (D16).`
- `format.ts`: tách `YYYY-MM` rồi ghép lại thành `MM/YYYY`.

- [ ] **Step 4: Chạy test**

`npm test`. Expected: PASS. Chạy thêm `npm run typecheck`. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/content src/lib/format.ts src/lib/format.test.ts
git commit -m "feat(content): typed content model with draft data from master CV"
```

---

### Task 3: Routing và i18n

**Files:**
- Create: `src/i18n/routing.ts`, `src/i18n/request.ts`, `src/i18n/navigation.ts`, `src/proxy.ts`, `messages/vi.json`, `messages/en.json`, `src/i18n/messages.test.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/not-found.tsx`, `src/app/[locale]/[...rest]/page.tsx`, `e2e/i18n.spec.ts`
- Modify: `next.config.ts` (bọc bằng `createNextIntlPlugin()`)
- Delete: `src/app/layout.tsx`, `src/app/page.tsx` của template (layout gốc giờ là `[locale]/layout.tsx`)
- Delete: `e2e/smoke.spec.ts`, `src/lib/smoke.test.ts`

**Interfaces:**
- Consumes: `locales`, `Locale` từ `src/content/types.ts`.
- Produces:
  - `routing` gồm `defineRouting({ locales, defaultLocale: 'vi', localePrefix: 'always' })`. Dùng cấu hình cookie mặc định của next-intl, đã được chốt ở spec mục 6.
  - `Link`, `useRouter`, `usePathname`, `getPathname` từ `src/i18n/navigation.ts`.
  - Các key trong messages (Task 5–7 dùng): đúng như các bảng ở spec mục 8.4, lồng theo dấu chấm (ví dụ `hero.cta.cv` → `{ "hero": { "cta": { "cv": … } } }`). Thêm các key sau:

| Key | VI | EN |
|---|---|---|
| a11y.skipToContent | Bỏ qua tới nội dung | Skip to content |
| a11y.opensInNewTab | (mở tab mới) | (opens in new tab) |
| nav.ariaLabel | Điều hướng chính | Main navigation |
| notFound.title | Không tìm thấy trang này | Page not found |
| notFound.back | Về trang chủ | Back to home |

- [ ] **Step 1: Tra docs**

Tra Context7 (`/amannn/next-intl` và `/vercel/next.js`) để xác nhận hai điều với Next 16:
- Tên file `proxy.ts` và cách export (default hay named `proxy`).
- Matcher do next-intl khuyến nghị.

Ghi kết quả tra được vào comment đầu `src/proxy.ts`.

- [ ] **Step 2: Viết test (sẽ fail)**

`src/i18n/messages.test.ts`:
- `vi and en have identical key sets`: làm phẳng hai file thành danh sách key dạng `a.b.c`, rồi so sánh hai danh sách đã sort.
- `no empty strings`.
- `hero.name is Tín in both`.

`e2e/i18n.spec.ts`:
- `"/" redirects by Accept-Language`: `request.get('/', { headers: { 'accept-language': 'en-US,en;q=0.9' }, maxRedirects: 0 })` → status 307 hoặc 308, header `location` kết thúc bằng `/en`. Với `'vi'` → `/vi`. Với `'fr'` → `/vi`.
- `locale pages render`: với mỗi `vi`/`en`, `page.goto('/<l>')` → `html[lang="<l>"]`, `getByRole('heading', { level: 1 })` có text `Tín`.
- `unknown paths 404`: `page.goto('/vi/abc')` và `page.goto('/fr')` (đi theo redirect) → response cuối có status 404, và trang hiện text `notFound.title` của locale tương ứng.
- `hreflang alternates`: `/vi` có `link[rel="alternate"][hreflang="en"]` với `href` kết thúc bằng `/en`, và ngược lại.

- [ ] **Step 3: Implement**

- `request.ts`: theo mẫu `requestLocale` + `hasLocale` của next-intl 4. Nạp `messages/${locale}.json`.
- `[locale]/layout.tsx`:
  - `generateStaticParams()` trả về 2 locale.
  - `hasLocale`, nếu không hợp lệ thì `notFound()`.
  - Gọi `setRequestLocale(locale)`.
  - Render `<html lang={locale} suppressHydrationWarning>` và `NextIntlClientProvider`.
  - `generateMetadata`: `metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000')`, `title` từ `meta.title`, `description` từ `meta.description`, `alternates.languages: { vi: '/vi', en: '/en' }`.
- `[locale]/page.tsx` tạm thời: gọi `setRequestLocale` và render `<main id="main"><h1>{t('hero.name')}</h1></main>`. Task 6 sẽ thay nội dung này.
- `[...rest]/page.tsx`: gọi `notFound()`.
- `not-found.tsx`: hiện `notFound.title` và link `notFound.back` về `/`.
- Messages: chép **nguyên văn** mọi bảng ở spec mục 8.4, cộng 5 key ở bảng trên. `footer.copyright` giữ placeholder `{year}`. `hero.role` giữ placeholder `{years}`.

- [ ] **Step 4: Chạy test**

`npm test && npm run test:e2e`. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(i18n): next-intl routing with /vi and /en, messages, 404"
```

---

### Task 4: Theme ngày/đêm không nháy

**Files:**
- Create: `src/lib/theme.ts`, `src/lib/theme.test.ts`, `src/components/layout/theme-toggle.tsx`, `e2e/theme.spec.ts`
- Modify: `src/app/[locale]/layout.tsx` (chèn script vào `<head>`)

**Interfaces:**
- Produces (`src/lib/theme.ts`):
  - `type Theme = 'day' | 'night'`
  - `THEME_STORAGE_KEY = 'theme'`
  - `resolveTheme(stored: string | null, hour: number): Theme`: nếu `stored` là `'day'` hoặc `'night'` thì trả về `stored`. Còn lại trả `'day'` khi `6 <= hour < 18`, ngược lại trả `'night'`.
  - `applyInitialTheme(): void`: hàm **tự chứa**, không tham chiếu biến nào bên ngoài. Hàm này chạy trong `<head>`:
    - Đọc `localStorage.getItem('theme')` bên trong `try/catch`. Lỗi thì coi như `null`.
    - Lấy `new Date().getHours()`.
    - Áp lại đúng logic của `resolveTheme`.
    - Bật/tắt class `dark` và đặt `style.colorScheme` (`'light'` hoặc `'dark'`) trên `document.documentElement`.
  - `themeInitScript: string = \`(${applyInitialTheme.toString()})()\``
  - `ThemeToggle` (client component, không có props).

- [ ] **Step 1: Viết test (sẽ fail)**

`src/lib/theme.test.ts` (có `// @vitest-environment jsdom`):
- `resolveTheme` trả về đúng với các trường hợp sau:

| stored | hour | kết quả |
|---|---|---|
| `'night'` | 10 | `'night'` |
| `'day'` | 23 | `'day'` |
| `'dark'` | 10 | `'day'` |
| `null` | 5 | `'night'` |
| `null` | 6 | `'day'` |
| `null` | 17 | `'day'` |
| `null` | 18 | `'night'` |
| `null` | 23 | `'night'` |

- `applyInitialTheme matches resolveTheme`: với mỗi tổ hợp `stored ∈ {null,'day','night','dark'}` × `hour ∈ {5,6,17,18}`:
  - Dùng `vi.setSystemTime` để đặt giờ, set localStorage, gọi `applyInitialTheme()`.
  - Kỳ vọng `documentElement.classList.contains('dark') === (resolveTheme(stored,hour) === 'night')`.
- `applyInitialTheme survives blocked storage` (Review Focus 1): `vi.spyOn(Storage.prototype,'getItem').mockImplementation(() => { throw new Error('blocked') })`, giờ là 20 → không throw, có class `dark`.
- `themeInitScript is self-contained`: chạy `new Function(themeInitScript)()` trong jsdom với localStorage `'night'` → có class `dark`.

`e2e/theme.spec.ts` (context có `timezoneId: 'Asia/Ho_Chi_Minh'`):
- `stored night applies before any JS bundle`:
  - `page.route('**/_next/static/**/*.js', r => r.abort())` để chặn bundle.
  - `addInitScript` đặt localStorage `theme=night`.
  - Goto `/vi` → `html` có class `dark`.
- `time-based default`:
  - `page.clock.install({ time: new Date('2026-01-01T20:00:00+07:00') })`, không có localStorage → có `dark`.
  - Với `10:00+07:00` → không có `dark`.
- `toggle switches and persists`: bấm nút có tên `theme.toNight` khi đang ngày → có `dark`. Reload → vẫn `dark`. Bấm lại → mất `dark`.
- `toggle works with blocked storage` (Review Focus 1):
  - `addInitScript` ghi đè `Storage.prototype.getItem` và `setItem` để throw.
  - Goto → không có `pageerror`.
  - Bấm toggle → class đổi.

- [ ] **Step 2: Chạy test**

`npm test`. Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/theme.ts`** theo phần Interfaces.

- [ ] **Step 4: Chèn script vào layout**

Trong `<head>` của layout, thêm `<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />`, đặt trước mọi stylesheet hay script khác mà layout tự thêm.

- [ ] **Step 5: Implement `ThemeToggle`**

- Dùng `Button` của shadcn, `variant="ghost"`, `size="icon"`.
- Icon: `Sun` hiện khi đêm (bấm để sang ngày), `Moon` hiện khi ngày. Chọn icon bằng class `dark:` (`dark:hidden` / `hidden dark:inline`) để **không** cần đọc state lúc render, tránh lệch hydration.
- Tên cho screen reader: `<span className="sr-only">` chứa 2 span, `t('theme.toNight')` với `dark:hidden` và `t('theme.toDay')` với `hidden dark:inline`.
- `onClick`:
  - Đọc `documentElement.classList.contains('dark')`, đảo class `dark` và `colorScheme`.
  - `localStorage.setItem(THEME_STORAGE_KEY, next)` trong `try/catch`, lỗi thì bỏ qua.
- Tạm gắn component vào `[locale]/page.tsx` để e2e chạy được. Task 5 sẽ chuyển nó vào header.

- [ ] **Step 6: Chạy test**

`npm test && npm run test:e2e`. Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(theme): flash-free day/night theme with persisted toggle"
```

---

### Task 5: Token, font, 4 lớp hiển thị, header

**Files:**
- Modify: `src/app/globals.css`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`
- Create: `src/components/layout/{scene-background,frame-layers,site-header,skip-link,locale-switcher,external-link}.tsx`, `e2e/layout.spec.ts`, `docs/design.md`
- Modify: `CLAUDE.md` (bỏ "chưa tạo" ở dòng `docs/design.md`)

**Interfaces:**
- Consumes: `ThemeToggle`, `useRouter`/`usePathname` từ `@/i18n/navigation`, `routing.locales`.
- Produces:
  - `<FrameLayers />`: render L0, L1, L3, đều có `aria-hidden` và `pointer-events: none`.
  - `<SceneBackground />`: một `div` phủ kín cha, dùng `background: var(--scene-bg)`. **Cả L0 và L3 đều render component này.**
  - `<SiteHeader />`
  - `<SkipLink />`: trỏ tới `#main`.
  - `<LocaleSwitcher />`
  - `<ExternalLink href children className? />`: `target="_blank" rel="noopener noreferrer"`, có thêm `<span className="sr-only"> {t('a11y.opensInNewTab')}</span>`.
  - CSS class `.content-shell` cho L2. Token như bảng dưới.

- [ ] **Step 1: Gọi skill `hallmark`**

Brief cho hallmark: concept "đảo anime nhìn từ trên cao, tươi sáng, khung kính mờ", lấy từ `docs/portfolio-brief.md` mục 2. Chỉ chọn giá trị **tạm** cho token. Giữ đúng cấu trúc token và 4 lớp trong task này.

- [ ] **Step 2: Viết e2e test (sẽ fail)**

`e2e/layout.spec.ts`. Chạy ở 2 viewport: `390×844` và `1440×900`.
- `road width token`: `getComputedStyle(documentElement).getPropertyValue('--road-width').trim()` là `'26px'` ở mobile và `'56px'` ở desktop.
- `layers are decorative`: `[data-layer="L0"]`, `[data-layer="L1"]`, `[data-layer="L3"]` đều có `aria-hidden="true"` và `pointer-events` là `none`.
- `L3 is masked`: computed `mask-composite` (hoặc `-webkit-mask-composite`) của L3 khác `'add'` và khác rỗng.
- `header inside frame`: `boundingBox` của `banner` có `y >= roadWidth` và `x >= roadWidth`.
- `header sticks`: sau khi `window.scrollTo(0, 2000)` (trang tạm cần đủ dài, xem Step 6), `y` của banner vẫn bằng `roadWidth` (sai số ±1).
- `skip link`: nhấn `Tab` lần đầu, phần tử được focus có tên `a11y.skipToContent`. Nhấn `Enter` → URL kết thúc bằng `#main`.
- `locale switch keeps hash`: goto `/vi#saola-labs`, bấm nút có tên `locale.ariaLabel` (VI) → URL là `/en#saola-labs`.
- `no horizontal overflow`: `document.documentElement.scrollWidth <= innerWidth`.
- `axe`: `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa']).analyze()` → `violations` rỗng, chạy ở cả ngày và đêm (đặt `theme` trong localStorage trước khi goto).

- [ ] **Step 3: Token trong `globals.css`**

- Giữ các biến shadcn của template trong `:root` và `.dark`. Sửa giá trị theo hướng hallmark.
- Thêm các token sau và đưa vào Tailwind bằng `@theme inline` khi cần dùng trong class:

| Token | Giá trị / ghi chú |
|---|---|
| `--road-width` | `26px`; `@media (min-width: 48rem)` → `56px` |
| `--frame-radius` | ví dụ `1.5rem` |
| `--frame-padding` | phải `>= --frame-radius` ở mọi viewport (spec 5.1). Ví dụ `clamp(1.5rem, 4vw, 3rem)` |
| `--header-height` | chiều cao header |
| `--content-max-width` | khoảng `72rem` |
| `--glass-bg`, `--glass-bg-fallback`, `--glass-border`, `--glass-blur` | ngày/đêm |
| `--header-bg`, `--header-bg-fallback` | đục hơn `--glass-bg` |
| `--scene-bg` | gradient trời xanh (ngày), trời đêm (đêm) |
| `--duration-fast`, `--duration-base`, `--duration-slow`, `--ease-standard` | motion |

- `html`:
  - `scroll-behavior: smooth`.
  - `scroll-padding-top: calc(var(--road-width) + var(--header-height) + 1rem)`. Cách này đạt yêu cầu "không bị header che" của spec 5.3, áp cho cả anchor lẫn focus bằng bàn phím.
  - Trong `@media (prefers-reduced-motion: reduce)` thì `scroll-behavior: auto`.
- Fallback: `@supports not (backdrop-filter: blur(1px))` → L1 dùng `--glass-bg-fallback`, header dùng `--header-bg-fallback`.

- [ ] **Step 4: Các lớp**

Thứ tự xếp lớp:

| Lớp | Định vị | z |
|---|---|---|
| L0 `[data-layer="L0"]` | `fixed inset-0` | 0 |
| L1 `[data-layer="L1"]` | `fixed`, `inset: var(--road-width)`, `border-radius: var(--frame-radius)`, nền `--glass-bg`, `backdrop-filter: blur(var(--glass-blur))`, viền `--glass-border` | 0, đứng sau L0 trong DOM |
| L2 `.content-shell` | `relative`, `padding: var(--road-width)` | 10 |
| L3 `[data-layer="L3"]` | `fixed inset-0`, chứa `<SceneBackground />` | 20 |

Mask của L3 (lỗ chữ nhật cách mép `--road-width`):

```css
[data-layer="L3"] {
  padding: var(--road-width);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
```

Bên trong `.content-shell`:
- `<SiteHeader />`: `sticky`, `top: var(--road-width)`, chiều rộng bằng khung, bo 2 góc trên theo `--frame-radius`, nền `--header-bg`, có `backdrop-filter`.
- `<main id="main">`: padding `--frame-padding`, cột nội dung `max-width: var(--content-max-width)`, căn giữa.

- [ ] **Step 5: Header, LocaleSwitcher, font**

Header (`<header>`, landmark banner):
- Bên trái: link `Tín` (`profile.displayName`) → `#hero`.
- `<nav aria-label={t('nav.ariaLabel')}>` có 2 link: `#journey` (`nav.journey`) và `#contact` (`nav.contact`). Ẩn dưới `md`.
- Bên phải: `<LocaleSwitcher />` và `<ThemeToggle />`.

`LocaleSwitcher`:
- Là `<button>`, chữ hiển thị `t('locale.switchTo')`, `aria-label={t('locale.ariaLabel')}`.
- Locale đích là locale đầu tiên trong `routing.locales` khác locale hiện tại.
- `onClick`: `router.replace(\`${pathname}${window.location.hash}\`, { locale: target })`. Nếu cách này làm mất hash (kiểm bằng e2e), đổi sang `window.location.assign(getPathname({ href: pathname, locale: target }) + window.location.hash)`.

`SkipLink`: là phần tử đầu tiên trong `<body>`, chỉ hiện khi được focus.

Font:
- Be Vietnam Pro qua `next/font/google`, `subsets: ['latin','vietnamese']`, `weight: ['400','500','600','700']`, `variable: '--font-sans'`.
- Thay font mặc định của template. Gắn biến font lên `<html>`.

`page.tsx` tạm thời:
- Render `<h1>` cùng các `<section>` rỗng có id `hero`, `journey`, `geocomply`, `saola-labs`, `vietnam-silicon`, `foreword`, `contact`.
- Mỗi section có `min-h-screen` để e2e cuộn được.
- Task 6 thay toàn bộ nội dung này.

- [ ] **Step 6: Chạy test**

`npm test && npm run test:e2e`. Expected: PASS. Nếu axe báo lỗi tương phản thì chỉnh giá trị token, **không** tắt rule.

- [ ] **Step 7: Viết `docs/design.md`**

Đủ 9 mục như spec 10.2:
- Điền giá trị token thực tế.
- Đánh dấu **(tạm, chốt ở P3)** cho màu và font.
- Ghi quy tắc "chỉ 2 lớp blur: L1 và header".
- Ghi bảng 4 lớp và đoạn CSS mask ở trên.

Sau đó cập nhật dòng `docs/design.md` trong bản đồ tài liệu của `CLAUDE.md`.

- [ ] **Step 8: Soát bằng mắt**

Chụp screenshot ở 390×844 và 1440×900, ngày và đêm, đặt trong `test-results/` (không commit). Cuộn tới giữa trang rồi kiểm tra:
- Nội dung không lọt vào dải viền.
- Góc khung không có vệt lạ.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(layout): design tokens, 4-layer frame, sticky header, locale switcher"
```

---

### Task 6: Các section nội dung

**Files:**
- Create: `src/components/sections/{hero-section,journey-section,company-section,project-card,foreword-section,contact-section}.tsx`, `e2e/sections.spec.ts`
- Modify: `src/app/[locale]/page.tsx`

**Interfaces:**
- Consumes:
  - `companies`, `profile`, `Company`, `Project`, `Locale`
  - `formatPeriod`
  - `ExternalLink`
  - shadcn `Card`, `Badge`, `buttonVariants`
- Produces:
  - `<HeroSection />`, `<JourneySection />`, `<CompanySection company={Company} />`, `<ProjectCard project={Project} />`, `<ForewordSection />`, `<ContactSection />`.
  - Mỗi section là `<section id aria-labelledby>`.
  - Lấy locale bằng `useLocale()` / `getLocale()` của next-intl, rồi đọc `Localized` bằng `value[locale]`.

- [ ] **Step 1: Gọi skill `hallmark`** cho các section, theo spec mục 9 và 9.1–9.2.

- [ ] **Step 2: Viết e2e test (sẽ fail)**

`e2e/sections.spec.ts`:
- `section order`: thứ tự `id` của mọi `section[id]` theo thứ tự trong tài liệu là `['hero','journey','geocomply','saola-labs','vietnam-silicon','foreword','contact']`.
- `single h1`: có đúng 1 `h1`. Mỗi section công ty có `h2` là tên công ty.
- `vi copy`:
  - Ở `/vi` thấy `Xin chào, mình là` và `Frontend Engineer · 4+ năm kinh nghiệm`.
  - Section `geocomply` chứa `05/2022 – 06/2024` và `Full Stack Engineer`.
  - Section `vietnam-silicon` chứa `05/2025 – nay`.
  - Ở `/en`, section `vietnam-silicon` chứa `05/2025 – Present`.
- `CV link`: link `hero.cta.cv` có `href="https://example.com/cv"`, `target="_blank"`, và `rel` chứa `noopener`.
- `contact links`: có `a[href="mailto:btrongtin891@gmail.com"]`, `a[href="https://github.com/btrongtin"]`, `a[href="https://linkedin.com/in/tinbuitrong"]`.
- `no phone number`: `page.content()` không khớp với `/0828\s?582\s?484/`.
- `map slot navigates`: bấm link Geocomply trong `#journey` → URL kết thúc bằng `#geocomply`. Đợi cuộn xong, heading của `#geocomply` có `boundingBox().y >= roadWidth + headerHeight`.
- `slot "?" goes to contact`: bấm link chứa `journey.next.title` → URL kết thúc bằng `#contact`.
- `map tab order is chronological`: focus vào link đầu tiên trong `#journey`, nhấn Tab 3 lần, ghi lại `href` → `['#geocomply','#saola-labs','#vietnam-silicon','#contact']`.
- `map visual placement`: ở 1440×900, slot "?" và Vietnam Silicon có `y` gần bằng nhau (lệch < 5px) và nhỏ hơn `y` của Geocomply. Slot "?" có `x` nhỏ hơn Vietnam Silicon. Geocomply có `x` nhỏ hơn Saola Labs.
- `deep link not hidden by header` (Review Focus 5): goto thẳng `/en#vietnam-silicon`, đợi 500ms → heading có `y >= roadWidth + headerHeight`.
- `narrow viewport` (Review Focus 4): viewport `320×640`, ở `/vi` và `/en` → `scrollWidth <= innerWidth`.
- `private project placeholder`: mọi `[data-project-visibility="private"]` có text `project.illustration` và không có link `project.view`.
- `axe on full page`: ngày và đêm, cả `/vi` và `/en` → không có vi phạm.

- [ ] **Step 3: Implement các section**

Theo spec mục 9. Những điểm cần giữ đúng:
- **Hero:**
  - `h1` = `profile.displayName`, `hero.role` với `{ years: profile.yearsOfExperience }`.
  - CTA "Xem CV" là `ExternalLink` tới `profile.cvUrl[locale]`, có `buttonVariants()`.
  - CTA "Liên hệ" là `<a href="#contact">` có `buttonVariants({ variant: 'outline' })`.
  - LinkedIn và GitHub là `ExternalLink` dạng icon (lucide), `aria-label` lấy từ `contact.linkedin`/`contact.github`.
- **Journey:**
  - Lưới 2×2 bằng CSS grid areas.
  - Ánh xạ slot sang class Tailwind bằng một object tĩnh (`Record<MapSlot | 'next', string>`), không ghép chuỗi class động.
  - Thứ tự DOM: 3 công ty theo thứ tự mảng `companies`, rồi tới slot "?".
  - Mỗi slot là một `<a>`. Slot công ty hiện tên, `role[locale]`, `formatPeriod(...)`. Slot "?" hiện `journey.next.title`, `journey.next.body`, `journey.next.cta`.
  - Có `:focus-visible` ring dùng token `--ring`.
- **CompanySection:** `h2` là tên, sau đó một `<dl>` gồm vai trò, thời gian, stack (`Badge`), rồi danh sách `ProjectCard`.
- **ProjectCard:**
  - `Card`, `h3` là tên, `summary`, rồi `contribution` (nhãn `project.contribution`) và `impact` (nhãn `project.impact`, nhấn mạnh hơn), stack bằng `Badge`.
  - Đặt `data-project-visibility`.
  - Project private có khối placeholder `aspect-video` với nền token, chứa nhãn `project.illustration`, và khối này `aria-hidden`.
  - Project public có `ExternalLink` với chữ `project.view`.
- **Foreword:** `h2` + `foreword.body`, chữ tĩnh.
- **Contact:**
  - Bọc trong `<footer>` (landmark contentinfo), bên trong là `<section id="contact">`.
  - Gồm `contact.title`, `contact.body`, email (`mailto:`), GitHub, LinkedIn.
  - `footer.copyright` với `{ year: new Date().getFullYear() }`.
- Chữ dài phải tự xuống dòng (`break-words` hoặc `overflow-wrap: anywhere` cho chip stack).

- [ ] **Step 4: Chạy test**

`npm test && npm run test:e2e`. Expected: PASS.

- [ ] **Step 5: Soát bằng mắt**

Chụp screenshot như Task 5 Step 8 rồi kiểm:
- Đọc lướt trang trong ~30 giây có nắm được ai, làm gì, ở đâu không.
- Map 2×2 đúng vị trí.
- Card dễ đọc ở cả ngày lẫn đêm.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(sections): hero, journey map, company sections, foreword, contact"
```

---

### Task 7: Styleguide, content guide, hoàn tất tài liệu

**Files:**
- Create: `src/app/[locale]/styleguide/page.tsx`, `e2e/styleguide.spec.ts`, `docs/content-guide.md`
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: token, `ThemeToggle`, `Badge`, `Card`, `buttonVariants`, `ProjectCard`, dữ liệu `companies[0]`.

- [ ] **Step 1: Viết e2e test (sẽ fail)**

`e2e/styleguide.spec.ts`:
- `styleguide is 404 without flag`: webServer mặc định không có `ENABLE_STYLEGUIDE` → `page.goto('/vi/styleguide')` trả status 404.

- [ ] **Step 2: Implement styleguide**

- `generateStaticParams` trả về 2 locale.
- Nếu `process.env.ENABLE_STYLEGUIDE !== '1'` thì `notFound()`.
- `metadata.robots = { index: false, follow: false }`.
- Nội dung (gọi skill `hallmark` cho bố cục trang này), chữ tiếng Anh viết cứng được phép:
  - Bảng màu: swatch của mọi token màu (shadcn + dự án).
  - Thang chữ.
  - Mẫu tấm kính mờ.
  - Các biến thể nút (`buttonVariants`).
  - Badge.
  - Một `ProjectCard` lấy từ `companies[0].projects[0]`.
  - Một slot Map mẫu.
  - `ThemeToggle` ở đầu trang.
- Kiểm tra thủ công: `ENABLE_STYLEGUIDE=1 npm run build && npm run start`, mở `/vi/styleguide` thấy đủ các mục trên.

- [ ] **Step 3: Chạy test**

`npm run test:e2e`. Expected: PASS.

- [ ] **Step 4: Viết `docs/content-guide.md`**

Đủ 6 mục như spec 10.4, kèm đường dẫn thật tới các file:
- `src/content/types.ts`, `profile.ts`, `companies.ts`
- `messages/*.json`

Nêu rõ: `isMock: true` hiện có nghĩa là "nội dung nháp, chưa được duyệt" (D16).

- [ ] **Step 5: Cập nhật `CLAUDE.md`**

- Mục **Lệnh**: thay khối "(chưa có)" bằng các lệnh thật: `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run format`. Ghi chú `ENABLE_STYLEGUIDE=1` để bật `/[locale]/styleguide`.
- **Bản đồ tài liệu**: bỏ "(chưa tạo)" ở `docs/content-guide.md`.
- **Trạng thái hiện tại**: "Đợt 1 (nền móng) xong. Kế tiếp: đợt 2, xe chạy theo scroll (greybox)."

- [ ] **Step 6: Kiểm tra cuối**

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e && npm run build
```

Expected: tất cả PASS. Ghi lại kích thước First Load JS của route `/[locale]` trong output build để đối chiếu với ngân sách 100KB gzip. Nếu vượt ngân sách thì ghi chú để báo, **không** tự tối ưu ngoài phạm vi plan.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: internal styleguide, content guide, update CLAUDE.md"
```
