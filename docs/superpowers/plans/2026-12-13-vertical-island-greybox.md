# Đợt 2 — Greybox đảo dọc: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay khung kính + đường viền của đợt 1 bằng một hòn đảo dọc (placeholder): card so le, đường uốn lượn do code vẽ từ vị trí thật của card, xe chạy theo cuộn từ Hero tới trước cửa nhà, bản đồ Hành trình kiểu game; đo hiệu năng.

**Architecture:**
- Toán thuần (dựng mốc, Bézier, lấy mẫu, tiến độ → quãng đường, tư thế xe, đặt đèn/trang trí) nằm trong `src/lib/route/`, không đụng DOM, có unit test.
- Trang vẫn render tĩnh. Hòn đảo là `main` (server). Các khối cần cho việc dựng đường mang `data-route` / `data-zone`.
- Một client component duy nhất (`IslandOverlay`) đo DOM (chỉ khi mount, khi font tải xong và khi `ResizeObserver` báo), dựng đường bằng toán thuần, vẽ SVG đường/đèn/trang trí bằng React, rồi chạy **một** vòng rAF cập nhật xe, khói, cây rung bằng cách ghi thẳng `style.transform` (không re-render React mỗi frame).

**Tech Stack:** giữ nguyên đợt 1 (Next.js 16.5.x, React 19.x, Tailwind 4.x, next-intl 4.17.x, Vitest 5.x, Playwright 1.66.x, Node 24, npm). **Không thêm dependency nào.**

**Trạng thái:** đã duyệt (2026-12-13)

**Spec:** [docs/superpowers/specs/2026-12-13-vertical-island-greybox-design.md](../specs/2026-12-13-vertical-island-greybox-design.md). **Đọc spec trước khi làm.** Plan này dẫn số mục của spec (ví dụ "spec §6.2") thay vì chép lại; số liệu cụ thể của spec có trong spec.

**Đọc thêm:** [CLAUDE.md](../../../CLAUDE.md), [docs/decisions.md](../../decisions.md) (D20–D26), [docs/design.md](../../design.md).

## Global Constraints

Mọi task đều phải tuân theo các ràng buộc sau (trích từ CLAUDE.md và spec).

**Stack**
- npm. Không dependency mới (runtime hay dev). Không Radix, không thư viện animation, không thư viện đo bundle.
- Không `output: 'export'`. Trang render tĩnh; `IslandOverlay` là client component mới **duy nhất**.

**Chữ và nội dung**
- Mọi chữ hiển thị qua next-intl hoặc `src/content/*.ts`. Không sửa copy/dữ liệu ngoài các key ở spec §11.
- Giữ nguyên mọi `id` anchor (`hero`, `journey`, `geocomply`, `saola-labs`, `vietnam-silicon`, `foreword`, `contact`) và thứ tự DOM của section.

**Token và theme**
- Mọi màu, khoảng cách, bo góc, bóng, motion trong component dùng token. Không hex, không class tùy ý `p-[13px]`. Toạ độ tính bằng JS (left/top của đèn, trang trí; `transform` của xe) được phép là inline style số.
- Component không rẽ nhánh theo ngày/đêm. Đêm = class `dark` trên `<html>`.
- `--road-width`: `24px` dưới `48rem`, `36px` từ `48rem` (spec §6.4).

**Animation, hiệu năng, a11y**
- Chỉ animate `transform`/`opacity`.
- Scroll listener passive; không đọc layout trong handler scroll hay trong vòng rAF; một vòng rAF duy nhất; dừng khi `document.hidden`.
- `prefers-reduced-motion: reduce`: xe nhảy thẳng, không khói, không rung, không đung đưa, đèn sáng cố định (spec §7.7).
- Lớp trang trí, đường, xe, tranh Hero, nhà, SVG bản đồ: `aria-hidden="true"`, `pointer-events: none`.
- Chữ đạt WCAG AA 4.5:1 ở ngày và đêm (spec §10.2).

**Quy trình**
- **Task có UI (Task 5, 6, 7, 8, 9): gọi skill `hallmark` trước khi viết markup/style.** Ràng buộc ở đây và trong spec thắng nếu mâu thuẫn; ghi chú lại để báo chủ dự án.
- Mỗi task xong khi `npm run lint`, `npm run typecheck`, `npm test` pass, và `npm run test:e2e` pass từ Task 5 trở đi. Tắt `npm run dev` trước khi chạy e2e.
- Plan sai hoặc thiếu: dừng lại, ghi chú, không tự đổi hướng.

**Chỗ plan lệch hoặc bổ sung spec (đã cân nhắc, không cần hỏi lại)**
- Spec §5.5 không ghi khoảng cách giữa tranh và chữ Hero trên mobile. Plan chốt **5rem**: với điểm bắt đầu ở `0.62 × W` và đường đi sang dải bên phải, khe nhỏ hơn khoảng 75px thì đường sát góc trên-phải khối chữ dưới mức biên an toàn.
- Spec §13 gọi script đo là `e2e/perf/scroll-fps.ts` chạy bằng `npx playwright test e2e/perf`. Playwright mặc định chỉ nhận `*.spec.ts`, nên plan đặt tên `e2e/perf/scroll-fps.spec.ts`, thêm `playwright.perf.config.ts` và loại `perf/**` khỏi config chính (Task 10).

## Review Focus

Năm tình huống spec ngầm yêu cầu nhưng dễ bị bỏ sót. Mỗi dòng có test ở task tương ứng.

1. **Card đổi chiều cao sau lần đo đầu** (font tải muộn, EN dài hơn VI, nội dung đổi): đường phải tính lại và vẫn không đè card. Test "recomputes when a card grows" ở Task 8.
2. **Mở thẳng link có hash** (`/vi#contact`, `/en#vietnam-silicon` từ LinkedIn): xe phải ở đúng tiến độ ngay khi xuất hiện, tức là nằm trong khung nhìn, không kẹt ở điểm bắt đầu. Test "deep link places the bike in view" ở Task 9.
3. **Màn hình thấp** (laptop 1280×650, mobile 360×640): xe nằm trọn trong khung nhìn lúc `p = 0`. Test "bike visible at load" ở Task 9.
4. **Đổi kích thước hoặc xoay máy giữa chừng** (desktop → mobile): đường dựng lại theo bố cục mới, xe nhảy tới vị trí mới. Test "resize rebuilds the road" ở Task 8.
5. **Tab ẩn rồi hiện lại**: vòng rAF dừng, loop CSS tạm dừng (`data-tab-hidden` trên `<html>`), hiện lại thì chạy tiếp. Test "pauses when the tab is hidden" ở Task 9.

---

## File Structure

```
src/lib/route/
  types.ts            # Point, Rect, Side, Layout, Sample, Facing, ZoneName
  config.ts           # mọi hằng số (spec §6.6, §7, §8)
  geometry.ts         # distanceToRect, rectsIntersect, expandRect
  path.ts             # toSvgPath, samplePath, pointAtArc, tangentAtArc
  build-route.ts      # RouteInput, buildWaypoints, houseAnchors, houseBody, routeObstacles
  progress.ts         # scrollProgress, arcAtProgress, smoothArc
  pose.ts             # bikePose
  placement.ts        # mulberry32, placeLamps, placeDecor, vignetteSlots
  *.test.ts           # unit test cạnh mỗi file
src/components/island/
  island.tsx          # <main id="main" data-island> (server)
  zone.tsx            # <div data-zone> (server)
  island-card.tsx     # card kính mờ + data-route/data-side + nhãn khu (server)
  hero-art.tsx        # SVG placeholder bãi biển (server)
  home-house.tsx      # SVG placeholder nhà (server)
  bike-sprite.tsx     # SVG placeholder xe (server-safe, dùng trong overlay)
  measure.ts          # đo DOM → RouteInput (chỉ chạy trong overlay)
  island-overlay.tsx  # "use client": đường, đèn, trang trí, cụm cảnh, xe, khói, vòng rAF
src/components/sections/
  journey-map.tsx     # bản đồ kiểu game (mới)
  journey-section.tsx # dùng JourneyMap
  company-section.tsx # danh sách project 1 cột
  contact-section.tsx # chỉ còn section, bỏ <footer>
  site-footer.tsx     # <footer> copyright trên biển (mới)
  map-slot.tsx        # XÓA
src/components/layout/
  frame-layers.tsx, scene-background.tsx   # XÓA
  site-header.tsx     # header nổi fixed
src/app/globals.css   # token mới, bỏ L0–L3/.content-shell/.journey-map
src/app/[locale]/layout.tsx, page.tsx, styleguide/page.tsx
messages/vi.json, messages/en.json
e2e/island.spec.ts (mới), e2e/layout.spec.ts, e2e/sections.spec.ts
e2e/perf/scroll-fps.spec.ts, playwright.perf.config.ts (mới), playwright.config.ts
docs/design.md, docs/performance-a11y.md (mới), docs/assets.md (mới), CLAUDE.md, docs/content-guide.md
```

**Hệ toạ độ:** mọi `Rect`/`Point` trong `src/lib/route` tính theo phần tử đảo (`main[data-island]`), gốc ở góc trên-trái của nó, đơn vị px CSS.

**Thuộc tính dữ liệu** (đặt ở Task 6, đọc ở Task 8 và trong e2e):

| Thuộc tính | Đặt trên |
|---|---|
| `data-island` | `main` |
| `data-zone="beach\|park\|market\|fun\|city\|build\|home"` | phần tử bao mỗi khu |
| `data-route="card"` + `data-side="left\|right"` | mỗi `IslandCard` |
| `data-route="hero-text"` | khối chữ Hero |
| `data-route="hero-art"` | tranh placeholder Hero |
| `data-route="house"` | nhà placeholder |
| `data-road`, `data-road-edge`, `data-road-surface`, `data-road-line` | `<svg>` đường và 3 path |
| `data-bike` (+ `data-facing`, `data-moving`, `data-ready`) | phần tử bao xe (kích thước 0×0, gốc = điểm trên tim đường) |
| `data-lamp`, `data-decor="tree\|building"`, `data-vignette`, `data-smoke` | trang trí |

---

### Task 0: Tạo nhánh

- [ ] **Step 1:** Từ HEAD hiện tại (nhánh `feat/foundation`, đã có docs đợt 2), tạo nhánh mới.

```bash
git checkout -b feat/island-greybox
```

Expected: `Switched to a new branch 'feat/island-greybox'`. Không merge, không rebase lên `main` trong plan này.

---

### Task 1: Kiểu, hằng số, hình học và đường Bézier

**Files:**
- Create: `src/lib/route/types.ts`, `src/lib/route/config.ts`, `src/lib/route/geometry.ts`, `src/lib/route/path.ts`
- Test: `src/lib/route/geometry.test.ts`, `src/lib/route/path.test.ts`

**Interfaces:**
- Produces:

```ts
// types.ts
export type Point = { x: number; y: number }
export type Rect = { left: number; top: number; right: number; bottom: number }
export type Side = "left" | "right"
export type Layout = "desktop" | "mobile"
export type Sample = { x: number; y: number; s: number } // s: quãng đường từ đầu (px)
export type Facing = 1 | -1
export type ZoneName = "beach" | "park" | "market" | "fun" | "city" | "build" | "home"

// config.ts
export type RouteConfig = {
  cardGap: number | null        // desktop 48; mobile null = tâm dải trống
  zigzag: number                // desktop 24; mobile 0
  startXRatio: number           // 0.58 / 0.62
  startDy: number               // so với đáy tranh Hero: -80 / -30
  houseApproachDy: number       // so với groundY: +26 / +18
  endDy: number                 // so với groundY: +96 / +72
}
export const ROUTE_CONFIG: Record<Layout, RouteConfig>
export const SAMPLE_STEP = 3
export const ROAD_CLEARANCE = 4                       // px ngoài nửa độ rộng đường
export const DOOR = { xRatio: 0.52, groundRatio: 0.936 }
export const BIKE = { tauMs: 90, snapPx: 0.5, tangentWindow: 12, facingThreshold: 1.5,
  maxTiltDeg: 30, anchorY: 0.85, scale: { desktop: 1, mobile: 0.62 } }
export const SMOKE = { minSpeed: 40, intervalMs: 70, pool: 12, durationMs: 800, back: 30, up: 12 }
export const LAMPS = { first: 160, every: { desktop: 300, mobile: 260 }, sideGap: 10, tailStop: 120 }
export const DECOR = { areaPerItem: { desktop: 26000, mobile: 15000 }, maxPerZone: 46, margin: 6,
  sizes: { desktop: { tree: [28, 42], building: [46, 58] }, mobile: { tree: [20, 34], building: [30, 42] } } }
export const ZONE_TREE_RATIO: Record<ZoneName, number> =
  { beach: 0.7, park: 0.85, market: 0.35, fun: 0.5, city: 0.25, build: 0.5, home: 0.7 }
export const SHAKE = { radius: 85, yBand: 90, durationMs: 600, checkEveryMs: 100 }
export const VIGNETTE = { gap: 24, edge: 24, minWidth: 220 }

// geometry.ts
export function expandRect(r: Rect, by: number): Rect
export function rectsIntersect(a: Rect, b: Rect): boolean
export function distanceToRect(p: Point, r: Rect): number   // 0 nếu p nằm trong r

// path.ts
export function toSvgPath(points: Point[]): string
export function samplePath(points: Point[], step: number): Sample[]
export function pointAtArc(samples: Sample[], s: number): Point          // s bị kẹp vào [0, tổng]
export function tangentAtArc(samples: Sample[], s: number, window: number): Point // vector (dx, dy) từ s−window tới s+window
```

- [ ] **Step 1: Viết test thất bại** cho `geometry.ts` và `path.ts`:

```ts
// geometry.test.ts
test("distanceToRect is 0 inside and euclidean outside", () => {
  const r = { left: 0, top: 0, right: 10, bottom: 10 }
  expect(distanceToRect({ x: 5, y: 5 }, r)).toBe(0)
  expect(distanceToRect({ x: 13, y: 14 }, r)).toBe(5)
})
test("rectsIntersect / expandRect", () => {
  const a = { left: 0, top: 0, right: 10, bottom: 10 }
  expect(rectsIntersect(a, { left: 11, top: 0, right: 20, bottom: 10 })).toBe(false)
  expect(rectsIntersect(expandRect(a, 2), { left: 11, top: 0, right: 20, bottom: 10 })).toBe(true)
})

// path.test.ts
const pts = [{ x: 100, y: 0 }, { x: 300, y: 200 }, { x: 300, y: 500 }, { x: 50, y: 620 }]
test("toSvgPath: M then one C per segment with vertical tangents", () => {
  expect(toSvgPath(pts)).toBe(
    "M100,0 C100,100 300,100 300,200 C300,350 300,350 300,500 C300,560 50,560 50,620")
})
test("samplePath: endpoints, monotonic y and s, uniform step", () => {
  const s = samplePath(pts, 3)
  expect(s[0]).toMatchObject({ x: 100, y: 0, s: 0 })
  expect(s.at(-1)!.x).toBeCloseTo(50, 5); expect(s.at(-1)!.y).toBeCloseTo(620, 5)
  for (let i = 1; i < s.length; i++) {
    expect(s[i].y).toBeGreaterThanOrEqual(s[i - 1].y)
    expect(s[i].s).toBeGreaterThan(s[i - 1].s)
    if (i < s.length - 1) expect(Math.hypot(s[i].x - s[i-1].x, s[i].y - s[i-1].y)).toBeCloseTo(3, 0)
  }
})
test("pointAtArc clamps and interpolates; tangentAtArc points along travel", () => {
  const s = samplePath(pts, 3)
  expect(pointAtArc(s, -10)).toEqual({ x: 100, y: 0 })
  expect(pointAtArc(s, 1e9).y).toBeCloseTo(620, 5)
  const t = tangentAtArc(s, s.at(-1)!.s - 5, 12)
  expect(t.x).toBeLessThan(0) // đoạn cuối đi sang trái
})
```

Số trong chuỗi `toSvgPath` dùng định dạng số mặc định của JS (không làm tròn).

- [ ] **Step 2: Chạy** `npx vitest run src/lib/route` → FAIL (module chưa có).
- [ ] **Step 3: Viết `types.ts`, `config.ts` (đúng các giá trị ở Interfaces), `geometry.ts`, `path.ts`.**
  - `toSvgPath`: mỗi đoạn `A → B` là `C A.x,(A.y+h) B.x,(B.y−h) B.x,B.y`, `h = (B.y − A.y)/2` (spec §6.1).
  - `samplePath`: với mỗi đoạn, tính điểm Bézier dày (`n = max(16, ceil(độ dài dây cung / 1))` điểm), cộng dồn độ dài thành polyline; rồi đi dọc polyline lấy mẫu mỗi `step` px bằng nội suy tuyến tính; luôn thêm điểm cuối chính xác.
  - `pointAtArc` / `tangentAtArc`: tìm nhị phân theo `s`, nội suy.
- [ ] **Step 4: Chạy** `npx vitest run src/lib/route` → PASS. Rồi `npm run lint && npm run typecheck`.
- [ ] **Step 5: Commit** `git commit -m "feat(route): types, config, geometry and Bezier sampling"`

---

### Task 2: Dựng điểm mốc của đường

**Files:**
- Create: `src/lib/route/build-route.ts`
- Test: `src/lib/route/build-route.test.ts`

**Interfaces:**
- Consumes: Task 1 (`Point`, `Rect`, `Side`, `Layout`, `ROUTE_CONFIG`, `DOOR`, `ROAD_CLEARANCE`, `samplePath`, `distanceToRect`).
- Produces:

```ts
export type RouteCard = { rect: Rect; side: Side }
export type RouteInput = {
  layout: Layout
  width: number          // độ rộng đảo
  heroArt: Rect
  heroText: Rect
  cards: RouteCard[]     // thứ tự DOM; card cuối là Liên hệ (side "right")
  house: Rect
}
export function houseAnchors(house: Rect): { doorX: number; groundY: number }
export function houseBody(house: Rect): Rect          // left..right × top..groundY (spec §5.6)
export function routeObstacles(input: RouteInput): Rect[] // cards + heroText + houseBody
export function buildWaypoints(input: RouteInput): Point[]
```

- [ ] **Step 1: Viết test thất bại.** Dựng hai bộ dữ liệu giả, đặt trong file test:

```ts
// DESKTOP: W = 1200; heroArt {left:504,top:0,right:1200,bottom:620}; heroText {left:60,top:120,right:580,bottom:520}
// cards (top/bottom, side): journey 780–1240 L, geocomply 1400–2300 R, saola 2460–3300 L,
//   vietnam 3460–4300 R, foreword 4460–4800 L, contact 4960–5240 R
// card trái: left 36, right 700; card phải: left 500, right 1164
// house {left:60, top:4980, right:396, bottom:5242}
// MOBILE: W = 370; heroArt {0,0,370,220}; heroText {left:18,top:300,right:314,bottom:820}  (khe 80px, xem Task 6)
//   card trái: left 8, right 314; card phải: left 56, right 362; cùng 6 card với y khác (tự chọn, khe ≥ 120)
//   house {left:64, top: contact.bottom + 48, right: 296, bottom: … + 181}
```

Các test (chạy cho cả hai bộ):
- `"waypoints have strictly increasing y"`.
- `"desktop start/end follow spec §6.2"`: điểm đầu `{ x: 0.58*1200, y: 620 - 80 }`; điểm cuối `{ x: doorX, y: groundY + 96 }` với `houseAnchors(house)`; điểm áp chót `{ x: 500 - 48, y: groundY + 26 }`.
- `"mobile start/end follow spec §6.3"`: điểm đầu `{ x: 0.62*370, y: 220 - 30 }`; mốc thứ 2–3 là `(roadX, heroText.top)`, `(roadX, heroText.bottom)` với `roadX = (heroText.right + 370)/2`; điểm cuối `{ x: doorX, y: groundY + 72 }`; áp chót `{ x: 56/2, y: groundY + 18 }`.
- `"zigzag moves away from the card"` (desktop): mốc giữa của card trái có `x = card.right + 48 + 24`; của card phải `x = card.left − 48 − 24`.
- `"road keeps clear of every obstacle"`: `samplePath(buildWaypoints(input), 3)`; với mọi mẫu và mọi rect trong `routeObstacles(input)`: `distanceToRect(sample, rect) >= roadWidth/2 + ROAD_CLEARANCE − 0.5` (desktop `roadWidth = 36`, mobile `24`).
- `"houseAnchors uses DOOR ratios"`: `doorX = left + 0.52*w`, `groundY = top + 0.936*h`.

- [ ] **Step 2: Chạy** `npx vitest run src/lib/route/build-route.test.ts` → FAIL.
- [ ] **Step 3: Viết `build-route.ts`** theo đúng spec §6.2 (desktop) và §6.3 (mobile). `roadX` desktop: card trái `rect.right + 48`, card phải `rect.left − 48`; mobile: tâm dải trống. Trên mobile `heroText` là một card trái đứng trước mọi card. `routeObstacles` trả `cards`, `heroText` và `houseBody` (không gồm `heroArt`).
- [ ] **Step 4: Chạy lại** → PASS. Nếu test "keeps clear" fail với dữ liệu đúng spec thì dừng và ghi chú (spec sai), không tự đổi hằng số.
- [ ] **Step 5: Commit** `git commit -m "feat(route): build waypoints from card layout"`

---

### Task 3: Tiến độ, làm mượt, tư thế xe

**Files:**
- Create: `src/lib/route/progress.ts`, `src/lib/route/pose.ts`
- Test: `src/lib/route/progress.test.ts`, `src/lib/route/pose.test.ts`

**Interfaces:**
- Consumes: `Sample`, `Facing`, `BIKE`, `pointAtArc`, `tangentAtArc`.
- Produces:

```ts
export function scrollProgress(scrollY: number, scrollHeight: number, innerHeight: number): number
export function arcAtProgress(samples: Sample[], p: number): number   // p → yTarget → s (spec §7.1)
export function smoothArc(current: number, target: number, dtMs: number, tauMs: number): number
export type Pose = { x: number; y: number; facing: Facing; tiltDeg: number }
export function bikePose(samples: Sample[], s: number, motion: Facing, prevFacing: Facing): Pose
```

- [ ] **Step 1: Viết test thất bại:**
  - `scrollProgress(0, 3000, 1000) === 0`; `(2000, 3000, 1000) === 1`; `(1000, 3000, 1000) === 0.5`; `(-50, …) === 0`; `(9999, …) === 1`; `(0, 800, 1000) === 0` (mẫu số ≤ 0).
  - `arcAtProgress`: dùng mẫu của đường 4 điểm ở Task 1. `p=0 → 0`; `p=1 → s cuối`; `p` tăng thì kết quả không giảm (thử 21 giá trị); `pointAtArc(samples, arcAtProgress(samples, 0.5)).y` ≈ `0 + 0.5*620` (±1).
  - `smoothArc(0, 100, 0, 90) === 0`; `smoothArc(0, 100, 90, 90)` ≈ `100*(1 − e^-1)` (±0.01); sau 30 lần `dt=16` không vượt 100; `smoothArc(99.7, 100, 16, 90) === 100` (snap < 0.5).
  - `bikePose` trên một đường giả: đoạn ngang sang phải → `facing 1`, `tiltDeg ≈ 0`; cùng đoạn với `motion −1` → `facing −1`; đoạn thẳng đứng (dx ≈ 0) giữ `prevFacing` và `tiltDeg === 30` khi đi xuống, `−30` khi `motion −1`; mọi trường hợp `|tiltDeg| ≤ 30`.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Viết code** theo spec §7.1–7.2. `arcAtProgress`: `yT = s0.y + p*(sN.y − s0.y)`, tìm nhị phân mẫu đầu tiên có `y ≥ yT`, nội suy `s` theo tỉ lệ y. `smoothArc`: `current + (target − current)*(1 − exp(−dt/tau))`, gán bằng `target` nếu chênh < `BIKE.snapPx`. `bikePose`: tiếp tuyến `tangentAtArc(samples, s, BIKE.tangentWindow)` nhân `motion`; `facing = |dx| > BIKE.facingThreshold ? sign(dx) : prevFacing`; `tilt = clamp(atan2(dy, dx*facing) độ, ±BIKE.maxTiltDeg)`.
- [ ] **Step 4: Chạy** → PASS; lint + typecheck.
- [ ] **Step 5: Commit** `git commit -m "feat(route): scroll progress, smoothing and bike pose"`

---

### Task 4: Đặt đèn, trang trí, vùng cụm cảnh

**Files:**
- Create: `src/lib/route/placement.ts`
- Test: `src/lib/route/placement.test.ts`

**Interfaces:**
- Consumes: Task 1–2 (`Sample`, `Rect`, `RouteInput`, `routeObstacles`, `houseBody`, `pointAtArc`, `tangentAtArc`, `distanceToRect`, `rectsIntersect`, `expandRect`, `LAMPS`, `DECOR`, `VIGNETTE`).
- Produces:

```ts
export function mulberry32(seed: number): () => number
export function placeLamps(samples: Sample[], opts: { first: number; every: number; offset: number; tailStop: number },
  obstacles: Rect[]): Point[]
export type DecorKind = "tree" | "building"
export type DecorItem = { x: number; y: number; size: number; kind: DecorKind } // (x, y) = gốc dưới-giữa
export function decorBox(item: DecorItem): Rect   // left x−size/2, top y−size, right x+size/2, bottom y
export function placeDecor(opts: {
  bounds: Rect; obstacles: Rect[]; samples: Sample[]; roadWidth: number
  areaPerItem: number; maxItems: number; treeRatio: number
  sizes: { tree: [number, number]; building: [number, number] }; margin: number; seed: number
}): DecorItem[]
export function vignetteSlots(input: RouteInput, samples: Sample[], roadWidth: number): Rect[]
```

- [ ] **Step 1: Viết test thất bại:**
  - `mulberry32(7)` cho cùng dãy 5 số ở hai lần gọi; mọi số trong `[0, 1)`.
  - `placeLamps` trên một đường thẳng đứng dài 1000px (`x = 200`), `first 160, every 300, offset 28, tailStop 120`: 3 đèn ở `s = 160, 460, 760`; `|x − 200| = 28`; dấu của `x − 200` xen kẽ; thêm một obstacle phủ điểm thứ 2 thì còn 2 đèn.
  - `placeDecor`: `bounds 0..1000 × 0..800`, obstacle `{300,200,700,600}`, đường thẳng đứng `x = 150`, `roadWidth 36`, `areaPerItem 26000`, `maxItems 46`, `seed 1`: gọi hai lần ra cùng kết quả (`toEqual`); số vật ≤ `min(46, round(1000*800/26000))`; mọi `decorBox` nằm trong `bounds`, không giao `expandRect(obstacle, 6)`; mọi vật có khoảng cách từ `(x, y − size/2)` tới mọi mẫu ≥ `18 + 0.55*size + 6`; `seed 2` cho kết quả khác.
  - `vignetteSlots`: dữ liệu DESKTOP ở Task 2 → mỗi slot rộng ≥ 220, không giao card nào, không giao `houseBody`, khoảng cách tới mọi mẫu có y trong khoảng của slot ≥ `18`; dữ liệu MOBILE → `[]`; đổi `width` sao cho vùng ngoài đường của một card < 220 → slot đó bị bỏ.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Viết code.**
  - `placeLamps`: duyệt `s = first; s ≤ tổng − tailStop; s += every`, pháp tuyến = tiếp tuyến xoay 90°, chuẩn hoá, nhân `offset` với dấu `(−1)^k`; bỏ nếu điểm nằm trong `expandRect(obstacle, 4)`.
  - `placeDecor`: số mục tiêu `min(maxItems, round(diện tích/areaPerItem))`, tối đa `mục tiêu × 25` lần thử; mỗi lần: `x ∈ [left+14, right−14]`, `y ∈ [top+30, bottom−10]`, loại theo `treeRatio`, cỡ ngẫu nhiên trong khoảng; loại nếu `decorBox` ra ngoài `bounds`, giao obstacle (nới `margin`) hoặc gần đường (chỉ xét các mẫu có `y` trong ±80px, tìm nhị phân).
  - `vignetteSlots` (desktop): với mỗi card, lấy `x` của đường trong khoảng y của card (lớn nhất nếu card trái, nhỏ nhất nếu card phải); slot = từ `x ± (roadWidth/2 + 24)` tới mép đảo `∓ 24`, cao `card.top..card.bottom`; bỏ nếu rộng < 220 hoặc giao `houseBody`.
- [ ] **Step 4: Chạy** → PASS; lint + typecheck.
- [ ] **Step 5: Commit** `git commit -m "feat(route): lamp, decor and vignette placement"`

---

### Task 5: Token mới, bỏ khung cũ, header nổi, footer trên biển

**Files:**
- Modify: `src/app/globals.css`, `src/app/[locale]/layout.tsx`, `src/components/layout/site-header.tsx`, `src/components/sections/contact-section.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/styleguide/page.tsx`
- Create: `src/components/sections/site-footer.tsx`
- Delete: `src/components/layout/frame-layers.tsx`, `src/components/layout/scene-background.tsx`
- Test: `e2e/layout.spec.ts`, `e2e/sections.spec.ts`

**Interfaces:**
- Produces: các token ở spec §10.2 trong `:root` và `.dark`; trong `@theme inline` thêm ánh xạ `--spacing-header-inset`, `--spacing-road-gutter`, `--spacing-sea-top` và màu `--color-sea`, `--color-sea-foam`, `--color-coast`, `--color-zone-{beach,park,market,fun,city,build,home}`, `--color-road-surface`, `--color-road-edge`, `--color-road-line`, `--color-lamp`, `--color-window-light`, `--color-decor-tree`, `--color-decor-building`, `--color-vignette-placeholder`, `--color-smoke`, `--color-bike-body`, `--color-bike-tire`, `--color-bike-rider` (để dùng class `bg-zone-park`, `fill-zone-market`, `top-header-inset`…). `SiteFooter()` không prop.

- [ ] **Step 0:** Gọi skill `hallmark` (Global Constraints).
- [ ] **Step 1: Sửa e2e trước (thất bại).** Trong `e2e/layout.spec.ts`:
  - `VIEWPORTS`: `road` thành `24` (mobile) và `36` (desktop); "road width token" giữ nguyên logic.
  - Bỏ `DECORATIVE`, "layers are decorative", "L3 is masked", "header inside frame".
  - Thay "header sticks" bằng "header floats": trước và sau khi cuộn 2000px, `banner` có `box.y` và `box.x` trong `12 ± 1`, `box.width` ≈ `viewport − 24` (±1).
  - Thêm "footer sits on the sea below the island": `footer` nằm sau `main` (`footer.boundingBox().y ≥ main.boundingBox().y + main.boundingBox().height`), chứa chữ copyright.

  Trong `e2e/sections.spec.ts`: bỏ `ROAD`; `HEADER` thành `HEADER_BOTTOM = 12 + 64`; `expectBelowHeader` dùng `box.y ≥ HEADER_BOTTOM`. Test "no overflow at 320px": bỏ phần tử nằm trong `[aria-hidden="true"]` (`!element.closest('[aria-hidden="true"]')`) và đổi ngưỡng `− 26` thành `− 10` (lề đảo `0.625rem`). "section order" giữ nguyên (Liên hệ vẫn là `section#contact`).
- [ ] **Step 2: Chạy** `npm run test:e2e -- e2e/layout.spec.ts` → FAIL ở road width và header floats.
- [ ] **Step 3: Sửa code.**
  - `globals.css`: bỏ `--frame-radius`, `--frame-padding`, `--scene-bg` và ánh xạ `spacing-frame`, `radius-frame`; bỏ CSS `.scene-background`, `[data-layer]…`, `.content-shell`, `@supports … [data-layer="L1"]`. Đổi `--road-width` (24px / từ 48rem 36px). Thêm token spec §10.2 (giá trị tạm, `oklch`, tham khảo bảng màu mockup; ngày ở `:root`, đêm ở `.dark`): `--sea-top` 6.875rem (5.5rem dưới 48rem), `--header-inset` 0.75rem, `--road-gutter` 3.5rem, `--island-radius`. `body` nền `--sea` + chấm bọt (radial-gradient tĩnh). `scroll-padding-top: calc(var(--header-inset) + var(--header-height) + 1rem)`.
  - `site-header.tsx`: `fixed` ở `top-header-inset`, `inset-x-header-inset`, `z-40`, bo góc `rounded-xl`, giữ `.site-header` (nền + blur + fallback).
  - `layout.tsx`: bỏ `FrameLayers` và `div.content-shell`; body gồm `SkipLink`, `ThemeSync`, `SiteHeader`, `children`. Skip link `z-50`.
  - `contact-section.tsx`: trả về đúng `section#contact` (bỏ `<footer>` và copyright); `site-footer.tsx`: `<footer>` chứa copyright (`footer.copyright`), căn giữa trên biển, chữ đạt AA trên `--sea`.
  - `page.tsx`: tạm thời giữ cấu trúc cũ nhưng bọc bằng `<main id="main">…<ContactSection/></main><SiteFooter/>`, thêm khoảng `pt-sea-top`. (Task 6 thay bằng đảo.)
  - `styleguide/page.tsx`: thay `p-frame`/`rounded-frame` bằng spacing/radius chuẩn; bỏ swatch `scene-bg`, thêm swatch các token mới.
  - Xóa `frame-layers.tsx`, `scene-background.tsx`.
- [ ] **Step 4: Chạy** `npm run lint && npm run typecheck && npm test && npm run test:e2e` → PASS (axe pass ở ngày và đêm).
- [ ] **Step 5: Commit** `git commit -m "refactor(layout): drop frame layers, floating header, footer on the sea"`

---

### Task 6: Hòn đảo, các khu, card so le, Hero và nhà

**Files:**
- Create: `src/components/island/island.tsx`, `zone.tsx`, `island-card.tsx`, `hero-art.tsx`, `home-house.tsx`
- Modify: `src/app/[locale]/page.tsx`, `src/components/sections/hero-section.tsx`, `src/components/sections/company-section.tsx`, `src/app/globals.css`, `messages/vi.json`, `messages/en.json`
- Test: `e2e/island.spec.ts` (mới, phần bố cục)

**Interfaces:**
- Consumes: token Task 5.
- Produces:

```tsx
export function Island({ children }: { children: React.ReactNode })      // <main id="main" data-island className="island">
export function Zone({ name, children }: { name: ZoneName; children: React.ReactNode }) // <div data-zone={name}>
export function IslandCard({ side, label, children }:
  { side: Side; label?: string; children: React.ReactNode })              // data-route="card" data-side
export function HeroArt()     // data-route="hero-art", aria-hidden
export function HomeHouse()   // data-route="house", aria-hidden, SVG viewBox 0 0 320 250
```

- [ ] **Step 0:** Gọi skill `hallmark`.
- [ ] **Step 1: Viết e2e thất bại** trong `e2e/island.spec.ts` (`test.describe("layout")`), chạy ở 1440×900 và 390×844:
  - `"zones in order"`: `[data-zone]` theo thứ tự `beach, park, market, fun, city, build, home`.
  - `"cards alternate sides"`: `[data-route="card"]` có `data-side` lần lượt `left, right, left, right, left, right`, và chứa lần lượt `#journey, #geocomply, #saola-labs, #vietnam-silicon, #foreword, #contact`.
  - `"cards leave a road lane"` (desktop): card trái có `right ≤ islandRight − 0.3*islandWidth`; card phải có `left ≥ islandLeft + 0.3*islandWidth`. (mobile): card trái `right ≤ islandRight − 48`, card phải `left ≥ islandLeft + 48` (±1).
  - `"gaps between cards"`: khoảng giữa đáy card này và đỉnh card sau ≥ 160 (desktop) / 120 (mobile).
  - `"hero art placement"`: desktop: `hero-art` nằm bên phải (`left ≥ islandLeft + 0.4*W`), cao bằng Hero; mobile: `hero-text.top − hero-art.bottom ≥ 76`, `hero-text.right ≤ islandRight − 48`.
  - `"house beside contact"`: desktop: `house.right ≤ contact.left − 82`, `|house.bottom − contact.bottom| ≤ 2`; mobile: `house.top ≥ contact.bottom + 40`, `house.left ≥ islandLeft + 56`.
  - `"decorative parts are hidden"`: `[data-route="hero-art"]`, `[data-route="house"]` có `aria-hidden="true"`, `pointer-events: none`.
  - `"zone labels"`: card công ty đầu tiên chứa `vi.zones.market`.
- [ ] **Step 2: Chạy** `npm run test:e2e -- e2e/island.spec.ts` → FAIL.
- [ ] **Step 3: Viết code.**
  - i18n: thêm `zones.*` (spec §11) vào cả hai file; sửa `journey.intro`; **chưa** bỏ `journey.next.cta` (Task 7 bỏ).
  - `globals.css`: `.island` = `position: relative; isolation: isolate; overflow: hidden`, lề ngang và bo góc, viền `box-shadow` `--coast`/`--sea-foam` (spec §5.2); nền từng khu `[data-zone=…]` bằng gradient token; khu có card: padding dọc 5rem (desktop) / 3.75rem (mobile) để khe giữa card ≥ 10rem / 7.5rem; khu nhà padding dưới ≥ 10rem / 8rem.
  - **Thứ tự lớp** (spec §6.4): khu `position: relative`, không `z-index`; `HeroArt`, `HomeHouse` không `z-index`; card và khối chữ Hero `position: relative; z-index: 2`; overlay (Task 8) sẽ là con **cuối** của `main` với `z-index: 1`.
  - `IslandCard`: lớp `.island-card` (nền `--glass-bg`, `backdrop-filter: blur(var(--glass-blur))`, fallback `--glass-bg-fallback` qua `@supports`, viền, bo góc, bóng nhẹ, padding); rộng `min(44rem, 58%)` desktop; mobile `calc(100% − var(--road-gutter))`, lề `0.5rem` phía card; `label` là chip nhỏ đầu card.
  - Cột nội dung: phần tử bên trong khu, `max-w-content mx-auto`, card trái cách mép trái 3%, card phải cách mép phải 3%.
  - Hero (spec §5.5): khu `beach` gồm `HeroArt` rồi `HeroSection`. Desktop: khu `min-height: clamp(30rem, 100svh − var(--sea-top), 40rem)`, chữ rộng `min(35rem, 44%)`, `HeroArt` tuyệt đối bên phải rộng 58%, `mask-image` ngang (trong suốt → đục trong 26%). Mobile: `HeroArt` cao 13.75rem ở trên, mask dọc; khối chữ có `padding-right: var(--road-gutter)` và cách đáy tranh **5rem** (khe này để đường từ chỗ xe đậu kịp uốn sang dải bên phải mà không sát góc khối chữ; đã kiểm bằng toán, spec §5.5 không ghi con số). Khối chữ Hero mang `data-route="hero-text"`, không có nền card. `HeroArt` là SVG inline (góc biển + bọt sóng, vài hình tròn/elip làm dừa và dù), màu qua class token.
  - Khu nhà (spec §5.6): desktop flex hàng, căn đáy: vùng nhà (`flex: 1`, `padding-right: 6rem`, nhà `width: min(21rem, 100%)`) rồi card phải; mobile cột: card rồi nhà (`margin-top: 3rem`, `width: min(14.5rem, 100% − 5.5rem)`, `margin-left: 4rem`). `HomeHouse` vẽ theo spec §5.6 (cửa chính tâm `x = 166`, mặt đất `y = 234` trong viewBox 320×250; cửa sổ fill `--window-light`, ban đêm quầng `--lamp-glow` chỉ qua token).
  - `page.tsx`: `<Island>` gồm các `Zone` theo spec §5.1; `IslandCard` bọc `JourneySection` (trái, `zones.park`), mỗi `CompanySection` (phải/trái/phải, `zones.market/fun/city`), `ForewordSection` (trái, `zones.build`), `ContactSection` (phải, `zones.home`); sau `Island` là `SiteFooter`. Bỏ class `px-frame`, `gap-24`… cũ của `main`.
  - `company-section.tsx`: danh sách project 1 cột (bỏ `md:grid-cols-2 xl:grid-cols-3`).
- [ ] **Step 4: Chạy** toàn bộ: lint, typecheck, `npm test`, `npm run test:e2e` → PASS (gồm axe, 320px, deep link).
- [ ] **Step 5: Kiểm tra tương phản:** tính tay (hoặc script nhỏ trong scratch) tỉ lệ chữ `--foreground` / `--muted-foreground` trên `--glass-bg` chồng lên màu khu tệ nhất, chữ Hero trên `--zone-beach`, chữ footer trên `--sea`, ở ngày và đêm; tất cả ≥ 4.5. Ghi giá trị thấp nhất để dùng ở Task 10.
- [ ] **Step 6: Commit** `git commit -m "feat(island): zones, alternating glass cards, hero art and house placeholders"`

---

### Task 7: Bản đồ Hành trình kiểu game

**Files:**
- Create: `src/components/sections/journey-map.tsx`
- Modify: `src/components/sections/journey-section.tsx`, `src/app/globals.css`, `messages/vi.json`, `messages/en.json`
- Delete: `src/components/sections/map-slot.tsx`, CSS `.journey-map`, `.map-*`
- Test: `e2e/sections.spec.ts`

**Interfaces:**
- Consumes: `companies` (`src/content/companies.ts`), `formatPeriod`, `company.mapSlot`.
- Produces: `export function JourneyMap()` (server component, `useTranslations`/`useLocale` như `JourneySection`).

- [ ] **Step 0:** Gọi skill `hallmark`.
- [ ] **Step 1: Sửa e2e (thất bại)** trong `e2e/sections.spec.ts`:
  - "map slot navigates", `'slot "?" goes to contact'`, "map tab order is chronological": giữ nguyên ý, vẫn tìm link trong `#journey`. Riêng tab order: `page.locator('#journey a[data-map-node]').first().focus()`.
  - "map visual placement" (1440×900): `#geocomply` node có `x < saola.x` và `y > vietnam.y`; `saola.y ≈ geocomply.y` (±5); `vietnam.x ≈ saola.x` (±5); `next.y ≈ vietnam.y` (±5) và `next.x < vietnam.x`.
  - Thêm "map nodes on mobile keep full names" (390×844): mỗi link node có accessible name chứa tên công ty và khoảng thời gian (ví dụ `/Geocomply.*2022/`); danh sách chú thích `[data-map-legend]` có `aria-hidden="true"` và không chứa link.
  - Thêm "dashed route arrows": SVG bản đồ có `aria-hidden="true"` và đúng 3 phần tử `[data-map-arrow]`.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Viết code** theo spec §9.
  - Khung `aspect-ratio: 600/360`, bo góc, `position: relative`. SVG `viewBox 0 0 600 360` `aria-hidden`: biển, đảo (cát + cỏ), 4 elip vùng ở các góc tô `fill-zone-market` (dưới trái), `fill-zone-fun` (dưới phải), `fill-zone-city` (trên phải), `fill-zone-build` + lớp trắng mờ (trên trái); 3 path `data-map-arrow` nét đứt màu `--primary` có `marker-end` đầu mũi tên, theo thứ tự dưới trái → dưới phải → trên phải → trên trái.
  - Node: `<a data-map-node data-slot="bottom-left|bottom-right|top-right|next">` đặt bằng CSS theo `data-slot` (vị trí % ở spec §9), `transform: translate(−50%, −50%)`; hover/focus `scale(1.06)`, viền `--primary`, focus ring `--ring`. Nội dung: huy hiệu (1/2/3 theo thứ tự trong `companies`, "?"), tên, thời gian; dưới `md` tên và thời gian dùng `sr-only`. Node "?" → `#contact`, tên `journey.next.title`.
  - Dưới bản đồ: `<p>` `journey.next.body`; dưới `md` thêm danh sách `[data-map-legend]` `aria-hidden` dạng chữ "1 · Geocomply · 05/2022 – 06/2024".
  - `journey-section.tsx` dùng `JourneyMap`. Bỏ key `journey.next.cta` ở cả hai file messages.
- [ ] **Step 4: Chạy** lint, typecheck, `npm test` (test messages cùng key), `npm run test:e2e` → PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(journey): game-style map with dashed route"`

---

### Task 8: Overlay — đo DOM, vẽ đường, đèn, trang trí, cụm cảnh

**Files:**
- Create: `src/components/island/measure.ts`, `src/components/island/island-overlay.tsx`
- Modify: `src/components/island/island.tsx` (render `<IslandOverlay />` là con cuối), `src/app/globals.css`
- Test: `e2e/island.spec.ts` (phần đường)

**Interfaces:**
- Consumes: toàn bộ `src/lib/route/*`.
- Produces:

```ts
// measure.ts — chỉ gọi trong overlay, ngoài handler scroll/rAF
export type IslandMeasure = { input: RouteInput; zones: { name: ZoneName; rect: Rect }[]; roadWidth: number; height: number }
export function measureIsland(main: HTMLElement): IslandMeasure
// layout = matchMedia("(min-width: 48rem)").matches ? "desktop" : "mobile"
// roadWidth = parseFloat(getComputedStyle(main).getPropertyValue("--road-width"))
```

```tsx
// island-overlay.tsx
"use client"
export function IslandOverlay(): JSX.Element
// <div className="island-overlay" aria-hidden="true"> (absolute inset-0, z-index 1, pointer-events none)
//   [data-vignette]… <svg data-road>(edge, surface, line)</svg> [data-lamp]… [data-decor]…
//   (Task 9 thêm khói và xe)
```

- [ ] **Step 0:** Gọi skill `hallmark`.
- [ ] **Step 1: Viết e2e thất bại** (`test.describe("road")` trong `e2e/island.spec.ts`). Helper `roadViolations(page)` chạy trong `page.evaluate`: lấy `[data-road-surface]`, `L = getTotalLength()`, với `s = 0, 8, 16, … ≤ L` lấy `getPointAtLength(s)` (toạ độ SVG = toạ độ đảo vì `viewBox` = kích thước px), đổi sang viewport bằng `svg.getBoundingClientRect()`; obstacle = mọi `[data-route="card"]`, `[data-route="hero-text"]`, và thân nhà (`[data-route="house"]` cắt ở `top + 0.936*height`); `half = parseFloat(--road-width)/2`; trả các điểm có khoảng cách tới obstacle `< half + 4 − 1`.
  - `"road is drawn and decorative"`: `[data-road]` có `aria-hidden="true"`, 3 path cùng `d` khác rỗng; `svg` cao bằng `main.offsetHeight` (±1).
  - `"road keeps clear of content"`: `roadViolations` rỗng ở 1440×900 và 390×844, `/vi` và `/en`.
  - `"resize rebuilds the road"`: mở 1440×900, đổi sang 390×844, chờ `d` của path đổi (`waitForFunction`), `roadViolations` rỗng.
  - `"recomputes when a card grows"`: thêm 600px chiều cao vào `#geocomply` (`style.paddingBottom = "600px"` trên card bao), chờ `d` đổi, `roadViolations` rỗng.
  - `"lamps and decor avoid content"`: mọi `[data-lamp]`, `[data-decor]` có hình chữ nhật không giao card/khối chữ Hero/nhà (dùng `getBoundingClientRect`); có ít nhất 1 `[data-decor="tree"]` và 1 `[data-lamp]`.
  - `"vignette slots on desktop only"`: 1440×900 có ≥ 1 `[data-vignette]`, mỗi cái rộng ≥ 220; 390×844 có 0.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Viết `measure.ts`:** mọi rect tính bằng `getBoundingClientRect()` trừ rect của `main`; `cards` theo thứ tự `querySelectorAll('[data-route="card"]')`; `zones` từ `[data-zone]`.
- [ ] **Step 4: Viết `island-overlay.tsx` (phần tĩnh).**
  - `useEffect` khi mount: tìm `main[data-island]` (cha gần nhất), hàm `rebuild()` = `measureIsland` → `buildWaypoints` → `samplePath(…, SAMPLE_STEP)` → `toSvgPath` → `vignetteSlots` → `placeLamps(samples, { first, every: LAMPS.every[layout], offset: roadWidth/2 + LAMPS.sideGap, tailStop }, [...routeObstacles(input), house])` → `placeDecor` cho từng khu (`bounds` = rect khu, `obstacles` = card + chữ Hero + tranh Hero + nhà + slot, `treeRatio = ZONE_TREE_RATIO[name]`, `sizes = DECOR.sizes[layout]`, `seed = chỉ số khu + 1`). Lưu kết quả vào state (render SVG, đèn, trang trí) và vào ref `samplesRef` (cho Task 9).
  - Gọi `rebuild` khi mount, sau `document.fonts.ready`, và khi `ResizeObserver` trên `main` báo; gom bằng một `requestAnimationFrame` (hủy frame cũ nếu đã xin).
  - SVG: `width/height/viewBox` = `main.offsetWidth × main.offsetHeight` (**không** `scrollHeight`); path edge `stroke-width = roadWidth + 10`, surface `roadWidth`, line 3 (desktop) / 2 (mobile), `stroke-dasharray 14 14`, `stroke-linecap: round`; màu qua class token (`stroke-road-edge`…).
  - Đèn: chấm 9px tại điểm, lớp `.lamp` (`--lamp`, viền); `.dark .lamp` quầng `--lamp-glow` và loop `opacity 0.75 ↔ 1` 3s.
  - Trang trí: `<span data-decor={kind} style={{ left, top }}>` + phần tử con `.decor-shape` (cây: tán tròn trên thân; nhà nhỏ: khối có mái) cỡ `size`, `transform: translate(−50%, −100%)` ở phần tử ngoài; cây có `animation: sway 4s ease-in-out infinite alternate` (`rotate(−2deg) ↔ rotate(2deg)`, `transform-origin` gốc) với `animation-delay` âm ngẫu nhiên lấy từ `mulberry32` cùng seed.
  - Cụm cảnh: `<div data-vignette>` đặt theo rect, nền `--vignette-placeholder`, `mask-image: radial-gradient(...)` mép mờ.
  - CSS: `@media (prefers-reduced-motion: reduce)` tắt sway và flicker; `html[data-tab-hidden] .decor-shape, html[data-tab-hidden] .lamp { animation-play-state: paused }`.
- [ ] **Step 5: Chạy** lint, typecheck, `npm test`, `npm run test:e2e` → PASS.
- [ ] **Step 6: Commit** `git commit -m "feat(island): measured road, lamps, decor and vignette slots"`

---

### Task 9: Xe chạy theo cuộn, khói, cây rung, giảm chuyển động

**Files:**
- Create: `src/components/island/bike-sprite.tsx`
- Modify: `src/components/island/island-overlay.tsx`, `src/app/globals.css`
- Test: `e2e/island.spec.ts` (phần xe)

**Interfaces:**
- Consumes: `samplesRef` và kết quả `rebuild` của Task 8; `scrollProgress`, `arcAtProgress`, `smoothArc`, `bikePose`, `BIKE`, `SMOKE`, `SHAKE`.
- Produces: `export function BikeSprite()` (SVG 72×62, viewBox `0 −6 72 62`, nhìn sang phải, màu `fill-bike-body`/`fill-bike-tire`/`fill-bike-rider`…); trong overlay: `<div data-bike data-facing data-moving data-ready>` (0×0) chứa `<div class="bike-sprite">` chứa `BikeSprite`; `<div data-smoke>` với 12 `<span>`.

- [ ] **Step 0:** Gọi skill `hallmark`.
- [ ] **Step 1: Viết e2e thất bại** (`test.describe("bike")`). Helper: `bikeOrigin(page)` = `getBoundingClientRect()` của `[data-bike]` (left, top); `settleBike(page)` = chờ `[data-bike][data-moving="false"]`; `door(page, layout)` = từ rect nhà: `x = left + 0.52w`, `y = top + 0.936h + (desktop ? 96 : 72)`.
  - `"bike visible at load"`: ở 1440×900, 1280×650, 390×844, 360×640: chờ `[data-bike][data-ready="true"]`, hình chữ nhật của `[data-bike] svg` nằm trọn trong viewport. Desktop thêm: gốc xe nằm trong rect `[data-route="hero-art"]` và trong `[islandLeft + 0.50W, islandLeft + 0.66W]`.
  - `"bike parks at the door"`: 1440×900 và 390×844: cuộn tới cuối (`scrollTo(0, scrollHeight)`), `settleBike`; khoảng cách gốc xe tới `door` ≤ 40; xe hướng về cửa: `data-facing="-1"` trên desktop, `"1"` trên mobile (sửa 2026-12-13, chủ dự án duyệt: trên mobile lối vào sân đi từ trái sang phải).
  - `"bike turns around"` (1440×900): tính `p` để `yTarget` rơi vào giữa khe giữa card `#journey` và card `#geocomply` (dùng `getPointAtLength(0)` và `getPointAtLength(L)` của path cho `S.y`, `E.y`), cuộn tới đó, `settleBike` → `data-facing="-1"`; cuộn lên `0.02 × maxScroll`, `settleBike` → `data-facing="1"`.
  - `"deep link places the bike in view"`: mở `/vi#contact` và `/en#vietnam-silicon` ở 1440×900: sau `data-ready`, `[data-bike] svg` nằm trong viewport.
  - `"smoke while moving"`: cuộn 1500px bằng `mouse.wheel`, trong lúc chạy có ít nhất một `[data-smoke] span` với `opacity > 0` (đọc trong `waitForFunction`).
  - `"reduced motion"` (`page.emulateMedia({ reducedMotion: "reduce" })` trước `goto`): cuộn tới giữa trang; sau 2 frame ghi gốc xe; chờ 300ms, gốc xe không đổi (±0.5); `document.getAnimations().filter(a => a.playState === "running").length === 0`.
  - `"pauses when the tab is hidden"`: trong trang ghi đè `document.hidden`/`visibilityState` (`Object.defineProperty`) rồi phát `visibilitychange` → `<html>` có `data-tab-hidden`; đặt lại và phát lại → không còn thuộc tính.
  - `"no console errors"`: gom `console` loại `error` và `pageerror` trong lúc tải và cuộn hết trang → rỗng.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Viết code vòng cập nhật** (spec §7):
  - State giữ trong ref: `s`, `motion`, `facing`, `lastTime`, `lastPuff`, `lastShake`, `raf`. Handler `scroll` passive chỉ gọi `request()` (xin frame nếu chưa có và tab không ẩn).
  - Mỗi frame: `p = scrollProgress(scrollY, documentElement.scrollHeight, innerHeight)` (đọc số cuộn, không đọc layout phần tử), `sTarget = arcAtProgress(samples, p)`, `motion` = dấu của `sTarget − s` (giữ cũ khi bằng), `s = reduced ? sTarget : smoothArc(s, sTarget, dt, BIKE.tauMs)`, `pose = bikePose(samples, s, motion, facing)`. Ghi `bike.style.transform = translate(x, y)`, `sprite.style.transform = translate(−50%, −85%) scale(k) scaleX(facing) rotate(tilt)` (`k` theo `BIKE.scale[layout]`, `transform-origin: 50% 85%`), `data-facing`, `data-moving`.
  - Khói (không chạy khi reduced): tốc độ `|Δs|/dt > SMOKE.minSpeed` px/s và đủ `intervalMs` → lấy span kế tiếp trong pool, `span.animate([{ transform: translate(x0,y0) scale(.4), opacity: .85 }, { transform: translate(x0, y0−10) scale(1.8), opacity: 0 }], { duration: 800, easing: "ease-out", fill: "forwards" })` với `(x0, y0)` lùi `SMOKE.back` theo hướng đi, cao hơn `SMOKE.up`.
  - Cây rung (không chạy khi reduced): mỗi `SHAKE.checkEveryMs`, duyệt cây (mảng sắp theo y, tạo khi rebuild) trong `±SHAKE.yBand` quanh xe, cây trong `SHAKE.radius` mà chưa rung → `shape.animate` (`rotate 0 → −6 → 5 → −3 → 0deg`, 600ms).
  - Dừng xin frame khi `s === sTarget` và không còn khói đang chạy.
  - `visibilitychange`: ẩn → hủy frame, đặt `document.documentElement.dataset.tabHidden = ""`; hiện → xóa thuộc tính, `request()`.
  - Reduced motion: đọc `matchMedia("(prefers-reduced-motion: reduce)")`, nghe `change`.
  - Sau mỗi `rebuild`: giữ `p` hiện tại, gán `s = arcAtProgress(samples, p)` (nhảy, không tween), đặt `data-ready="true"`, vẽ một frame.
  - Lớp: `[data-bike]` và `[data-smoke]` nằm trong overlay (z 1), dưới card (z 2) theo spec §6.4.
- [ ] **Step 4: Chạy** lint, typecheck, `npm test`, `npm run test:e2e` → PASS.
- [ ] **Step 5: Kiểm tra bằng mắt** (spec §15): `npm run build && npm run start`, cuộn toàn trang ở 1440×900 và 390×844, ngày và đêm, `/vi` và `/en`; chụp ảnh đầu trang, giữa trang, cuối trang (lưu ngoài repo). Soát: đường mượt, không đè chữ; xe lật đúng; khói, cây rung hợp lý; đầu/cuối đúng spec §7.4.
- [ ] **Step 6: Commit** `git commit -m "feat(island): scroll-driven bike with smoke, tree shake and reduced motion"`

---

### Task 10: Đo hiệu năng và cập nhật tài liệu

**Files:**
- Create: `e2e/perf/scroll-fps.spec.ts`, `playwright.perf.config.ts`, `docs/performance-a11y.md`, `docs/assets.md`
- Modify: `playwright.config.ts` (thêm `testIgnore: ["perf/**"]`), `docs/design.md`, `CLAUDE.md`, `docs/content-guide.md`, `docs/decisions.md` (chỉ khi phải bỏ blur)

- [ ] **Step 1: Viết script đo FPS.** `playwright.perf.config.ts`: như config chính nhưng `testDir: "e2e/perf"`, `testIgnore` rỗng. `scroll-fps.spec.ts`, cho mỗi viewport (1440×900, 390×844) và mỗi chế độ (`blur`, `no-blur`):
  - `const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 })`.
  - `no-blur`: `page.addStyleTag({ content: ".island-card{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}" })`.
  - Đếm frame bằng `requestAnimationFrame` trong trang (ghi `performance.now()` mỗi frame), cuộn đều từ đầu tới cuối trong 5 giây bằng `page.mouse.wheel` theo từng bước; in `console.log` JSON `{ viewport, mode, avgFps, framesOver50ms }`. Script không assert gì.
- [ ] **Step 2: Chạy** `npx playwright test -c playwright.perf.config.ts` → in 4 dòng kết quả. Chạy `npm run test:e2e` để chắc perf không lọt vào bộ e2e chính.
- [ ] **Step 3: Áp ngưỡng blur** (spec §13): nếu ở mobile `avgFps(blur) < 45` **và** `avgFps(blur) ≤ 0.85 × avgFps(no-blur)` thì card bỏ blur (dùng `--glass-bg-fallback`, giữ blur ở header), thêm mục cập nhật cho D25 trong `docs/decisions.md`, chạy lại e2e (axe). Ngược lại giữ nguyên.
- [ ] **Step 4: Lighthouse.** `npm run build && npm run start` (nền), rồi `npx lighthouse@latest --help` để xác nhận cờ, rồi chạy theo spec §13 với output JSON ra thư mục scratch ngoài repo. Đọc LCP, CLS, TBT, tổng JS tải về; ước lượng JS của overlay bằng `responseBodySize` (Playwright `response.request().sizes()`) của các chunk JS chỉ trang chủ có. Nếu không chạy được Lighthouse: ghi "chủ dự án đo tay" kèm các bước.
- [ ] **Step 5: Đo vùng cụm cảnh** ở 1280, 1440, 1920 (cao 900, `/vi`): đọc kích thước mọi `[data-vignette]` bằng Playwright hoặc DevTools.
- [ ] **Step 6: Viết tài liệu.**
  - `docs/performance-a11y.md`: ngân sách (D5), cách đo (lệnh ở Step 2, 4), bảng kết quả (FPS 4 trường hợp, Lighthouse, JS overlay, phiên bản Lighthouse), quyết định blur, checklist a11y (spec §14) + kết quả axe, giá trị tương phản thấp nhất (Task 6 Step 5).
  - `docs/assets.md`: bảng asset từ brief mục 5 (trạng thái "chưa làm", cột nguồn/prompt/giấy phép để trống) + mục "Kích thước vùng cụm cảnh" với số đo Step 5.
  - `docs/design.md`: viết lại mục 4, 5, 7, 8 theo spec §10.3 (kính: header + card; token mới; "Bố cục đảo" với thứ tự lớp spec §6.4 và chỗ duy nhất đọc layout; điểm dừng bản đồ, `IslandCard`), cập nhật bảng màu mục 2 (thêm token khu/đường/biển) và giá trị tương phản thấp nhất; bỏ các ghi chú "Sẽ thay ở đợt 2".
  - `CLAUDE.md`: Bản đồ tài liệu (bỏ "chưa tạo" của `docs/assets.md`, `docs/performance-a11y.md`); Trạng thái hiện tại: "Đợt 2 (greybox đảo dọc) xong. Kế tiếp: đợt 3, thử art."
  - `docs/content-guide.md`: dòng nhắc "Map (gồm slot "?")" sửa thành "bản đồ Hành trình (gồm điểm dừng "?")"; mục `mapSlot` ghi thêm "vị trí điểm dừng trên bản đồ kiểu game".
- [ ] **Step 7: Kiểm tra cuối:** `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e` → tất cả PASS.
- [ ] **Step 8: Commit** `git commit -m "docs: performance and a11y results, asset list, design update for phase 2"`

---

## Không làm trong plan này

Theo spec §2 "Không làm": art thật, lớp phủ đêm cho art, crossfade A9, mây A1, biển A4, bánh xe/nhún A7, gõ chữ A10, hiện dần A11, balo A12, logo/ảnh minh họa/OG/favicon, chặn mock data, analytics, domain. Không sửa copy ngoài spec §11. Không thêm dependency. Không merge nhánh.
