# Hiệu năng và accessibility

## Ngân sách (D5)

| Chỉ số | Ngân sách |
|---|---|
| LCP (4G) | < 2,5s |
| CLS | < 0,1 |
| JS trang chính | ≤ ~190KB gzip tới hết đợt 4 (D31, sửa D5; trước đó ~100KB) |
| JS riêng của lớp đảo | ≤ ~12KB gzip (spec đợt 2 §13) |
| Ảnh nền ban đầu | ≤ ~400KB mỗi bố cục (đợt 2 chưa có ảnh) |

## Cách đo

Đo trên bản build production, trang `/vi`.

```bash
# FPS khi cuộn (chạy tay, không nằm trong test:e2e). Đặt PERF_PORT nếu npm run dev đang giữ cổng 3000.
npx playwright test -c playwright.perf.config.ts

# Lighthouse
npm run build && npm run start
npx lighthouse@13.8.0 http://localhost:3000/vi --preset=perf --form-factor=mobile --screenEmulation.mobile --output=json --output-path=<ngoài repo>/lh.json --chrome-flags="--headless=new"
```

Script FPS cuộn từ đầu tới cuối trong 5 giây với CPU chậm 4×. Nó dùng `channel: "chromium"` để vẽ bằng GPU; headless shell mặc định vẽ bằng CPU (SwiftShader) nên số đo blur bị méo.

## Kết quả đợt 2 (2026-12-13)

Máy đo: Windows 11, GPU AMD Radeon tích hợp. Trong lúc đo có một `npm run dev` chạy song song, nên số đo có thể thấp hơn máy rảnh.

### FPS khi cuộn, CPU chậm 4× (3 lượt)

Số hiện tại, sau khi chỉ còn 1 trong 8 cây đung đưa (D28). Lần đo này không chạy `npm run dev` song song.

| Màn hình | Có blur | Không blur | Khung > 50ms (có / không blur) |
|---|---|---|---|
| 390×844 | 77,9 · 79,5 · 80,3 | 88,2 · 90,1 · 88,7 | 0 / 0 |
| 1440×900 | 42,4 · 44,2 · 42,0 | 54,1 · 56,4 · 55,8 | 3 / 0–1 |

Trước đó, khi cả ~160 cây đều đung đưa: 390×844 được 39,5–40 FPS, 1440×900 được 13–13,5 FPS (có blur).

**Quyết định blur: giữ.** Ngưỡng bỏ blur cần cả hai điều kiện ở mobile: FPS có blur < 45 (sai) và thấp hơn bản không blur ≥ 15% (sai, khoảng 11%).

### Bao nhiêu cây đung đưa

CPU 4×, 2 lượt, đo cùng một phiên:

| Cây đung đưa | 1440×900 | 390×844 |
|---|---|---|
| Tất cả | 22–25 | 63–66 |
| 1 trong 3 | 37 | 70 |
| 1 trong 5 | 42–43 | 75 |
| 1 trong 8 (đang dùng) | 46 | 77 |
| 1 trong 12 | 47–49 | 79–80 |
| Không cây nào | 45 | 77–80 |

Đợt 4 thay cây placeholder bằng ảnh nên cần đo lại.

### Lighthouse 13.8.0 (mobile, 3 lượt, đo trước D28)

| Chỉ số | Đợt 2 (trung vị) | Trước đợt 2 (`main`, 1 lượt) | Đạt ngân sách |
|---|---|---|---|
| Điểm performance | 89 | 94 | |
| LCP | 2,41s | 2,20s | Đạt, sát ngưỡng |
| CLS | 0 | | Đạt |
| TBT | 270ms | 169ms | |
| JS tải về | 178,3KB | 172,5KB | **Không đạt** (≤ ~100KB) |
| Tổng tải về | 309,3KB | 296,3KB | |

- Lớp đảo thêm khoảng **5,8KB** JS: đạt mức ≤ ~12KB.
- JS vượt ngân sách từ **trước đợt 2** (172,5KB). Cần xử lý riêng ở đợt 5 hoặc sớm hơn.
- Lighthouse mô phỏng mạng trên localhost; cần đo lại trên bản deploy thật.

## Đợt 3

### Mốc ban đầu chạy pin (2026-12-14, commit `3e6847a`, chỉ để tham khảo)

Lần đo này chạy pin nên **không dùng để so sánh**; mốc dùng để so là bản đo lại cắm sạc bên dưới.

Máy đo: Windows 11, AMD Ryzen 5 5600H, 15,3GB RAM, Chromium vẽ bằng GPU AMD Radeon tích hợp. Trong lúc đo:

- Máy **chạy pin** (còn khoảng 67%), power plan "HP Recommended".
- Có một `npm run dev` (không có thao tác) giữ cổng 3000, nên bản production chạy ở cổng 3100 (`PERF_PORT=3100`).

#### FPS khi cuộn, CPU chậm 4× (3 lượt)

| Màn hình | Có blur | Không blur | Khung > 50ms (có / không blur) |
|---|---|---|---|
| 390×844 | 66,6; 70,2; 70,7 | 68,9; 69,8; 61,3 | 0 / 0 |
| 1440×900 | 32,0; 26,6; 27,7 | 42,5; 45,2; 42,6 | 8–15 / 1 |

Ở lần chạy pin, **mọi chế độ** đều thấp hơn đợt 2, không chỉ 1440×900 có blur (cả 1440 không blur và hai chế độ 390×844). Đo lại cắm sạc ở cùng commit cho số cao hơn hẳn, nên chênh lệch này đến từ điều kiện nguồn điện, không phải từ code.

#### Lighthouse 13.8.0 (mobile, 3 lượt)

| Chỉ số | Mốc (trung vị) | 3 lượt | Đạt ngân sách |
|---|---|---|---|
| Điểm performance | 90 | 86; 90; 91 | |
| LCP | 2,38s | 2,43; 2,30; 2,38s | Đạt, sát ngưỡng |
| CLS | 0 | 0; 0; 0 | Đạt |
| TBT | 259ms | 343; 259; 224ms | |
| JS tải về | 178,4KB | giống nhau | **Không đạt** (≤ ~100KB) |
| Tổng tải về | 316,9KB | giống nhau | |

(Cột "Đạt ngân sách" của JS ở bảng này so với mức ~100KB cũ; theo D31 thì 178,4KB đạt.)

### Cách đo hai mốc dưới đây

Cùng một phiên (2026-12-14, 13:21 đến 13:28), cùng máy như trên, **cắm sạc** (`Win32_Battery.BatteryStatus` = 2 trước và sau mỗi phần đo, pin 67% lên 73%), power plan "HP Recommended", không có `npm run dev` chạy song song. Server production ở cổng 3100; một script chạy lần lượt: Lighthouse 3 lượt, rồi FPS `--repeat-each=3`. Mốc ban đầu build trong một git worktree tạm ngoài repo (`npm ci` riêng). Bảng ghi trung vị, kèm 3 lượt.

### Mốc ban đầu (đo lại, cắm sạc), commit `3e6847a`

FPS khi cuộn, CPU chậm 4×:

| Màn hình | Có blur | Không blur | Khung > 50ms (có / không blur) |
|---|---|---|---|
| 390×844 | 101,8 (99,2; 101,8; 105,7) | 121,2 (121,8; 121,2; 116,8) | 0 / 0 |
| 1440×900 | 43,5 (44,1; 43,5; 42,5) | 59,1 (59,4; 59,1; 58,7) | 1–4 / 0 |

Lighthouse 13.8.0 (mobile):

| Chỉ số | Trung vị | 3 lượt |
|---|---|---|
| Điểm performance | 93 | 94; 92; 93 |
| LCP | 2,30s | 2,30; 2,37; 2,29s |
| CLS | 0 | 0; 0; 0 |
| TBT | 196ms | 150; 201; 196ms |
| JS tải về | 178,4KB | giống nhau |
| Tổng tải về | 316,9KB | giống nhau |

### Sau phần A (bảng thông báo và dialog), commit `48b1181`

FPS khi cuộn, CPU chậm 4×:

| Màn hình | Có blur | So mốc | Không blur | So mốc | Khung > 50ms (có / không blur) |
|---|---|---|---|---|---|
| 390×844 | 126,1 (126,1; 126,4; 106,6) | +24% | 128,0 (122,0; 132,5; 128,0) | +6% | 0 / 0 |
| 1440×900 | 58,8 (58,8; 59,5; 56,3) | +35% | 67,4 (66,7; 67,4; 68,1) | +14% | 3 / 0 |

Lighthouse 13.8.0 (mobile):

| Chỉ số | Trung vị | 3 lượt | Ngưỡng (spec đợt 3 §8) | Đạt |
|---|---|---|---|---|
| Điểm performance | 96 | 92; 96; 96 | | |
| LCP | 2,15s | 2,33; 2,15; 2,15s | < 2,5s | Đạt |
| CLS | 0 | 0; 0; 0 | < 0,1 | Đạt |
| TBT | 100ms | 195; 98; 100ms | | |
| JS tải về | 186,0KB | giống nhau | ≤ ~190KB | Đạt, còn khoảng 4KB |
| Tổng tải về | 323,4KB | giống nhau | | |

- FPS không chế độ nào thấp hơn mốc (ngưỡng: không thấp hơn quá 10%). Ba bảng công ty không còn `backdrop-filter`.
- Ảnh tải ban đầu ở cả hai bố cục: 0KB (project chưa có ảnh, dùng placeholder CSS).
- JS tăng 7,6KB so với mốc. Code của dialog tải riêng ở lần mở đầu tiên nên không nằm trong số này. Dư địa tới ngưỡng rất ít.
- LCP và TBT dao động nhiều giữa các lượt (lượt đầu 2,33s và 195ms), nên chưa kết luận được phần A làm trang tải nhanh hơn; chỉ kết luận là không chậm đi.
- Toàn bộ e2e: 137/137 đạt.

### Sau tranh Hero (2026-12-14)

Cùng máy và cách đo như trên, cắm sạc (`Win32_Battery.BatteryStatus` = 2, pin 94 đến 96%). Cổng 3000 không có server nào. Cache ảnh của `next/image` đã được làm nóng trước khi đo.

| Chỉ số (Lighthouse 13.8.0 mobile) | Trung vị | 3 lượt | So mốc | Đạt |
|---|---|---|---|---|
| Điểm performance | 93 | 93; 93; 93 | | |
| LCP (là tranh Hero) | 2,41s | 2,43; 2,41; 2,41s | +0,11s | Đạt (< 2,5s và ≤ mốc + 0,2s) |
| CLS | 0 | 0; 0; 0 | | Đạt |
| TBT | 160ms | 161; 160; 157ms | | |
| JS tải về | 186,3KB | giống nhau | +0,3KB so phần A | Đạt (≤ ~190KB) |
| Tổng tải về | 349,6KB | giống nhau | | |

- Đo lại sau khi chỉnh khung tranh trên mobile và cửa sổ thấp (D37): LCP 2,38; 2,44; 2,42s (trung vị 2,42s, mốc + 0,12s); dung lượng ảnh không đổi.
- LCP khi đổi cách tải (trung vị): không preload 3,87s; preload từ script chặn 2,50s; module `async` 2,41s (D36).
- JS tăng khoảng 0,3KB do Turbopack chia chunk khác đi (mã raw còn ít hơn).
- Ảnh tải ban đầu (ngày; đêm gồm cả lớp đèn): 390×844 DPR 3: 52,6KB; 63,5KB. 1440×900 DPR 1: 52,6KB; 63,5KB. 1440×900 DPR 2: 150,2KB; 170,3KB. Đạt ≤ 400KB; chưa có texture và sprite xe.
- FPS chưa đo lại ở bước này.

### Sau cây và tòa nhà nhỏ khu phố chợ (2026-12-14, 21:15 đến 21:40)

Cùng máy, cắm sạc (`Win32_Battery.BatteryStatus` = 2 trước và sau mỗi phần đo, pin 100%), power plan "HP Recommended", không có `npm run dev`. Có Chrome đang mở trên máy trong lúc đo. Server production ở cổng 3100.

Lúc đo là buổi tối nên trang tự chọn **theme đêm**, còn mốc đo ban ngày. Với FPS, đổi múi giờ của trình duyệt đo sang UTC (khoảng 14:00, `timezoneId`) để trang dùng theme ngày. Lighthouse CLI không đổi được múi giờ (đã thử biến `TZ` và `--time-zone-for-testing`), nên **LCP dưới đây là theme đêm**.

#### FPS khi cuộn, CPU chậm 4×, theme ngày (trung vị 3 lượt)

| Màn hình | Có blur | So mốc | Không blur | So mốc | Khung > 50ms (có / không blur) |
|---|---|---|---|---|---|
| 390×844 | 86,4 (81,1; 86,4; 98,8) | **-15%** | 93,0 (93,0; 82,5; 96,1) | **-23%** | 0 / 0–1 |
| 1440×900 | 44,9 (45,5; 44,9; 43,6) | +3% | 53,7 (53,7; 56,3; 51,2) | -9% | 3–6 / 0 |

Hai chế độ 390×844 thấp hơn mốc quá 10%. Đo đối chứng và thử theo spec §8, cùng phiên, theme ngày:

| Lần thử | 390 có blur | 390 không blur | 1440 có blur | 1440 không blur |
|---|---|---|---|---|
| Đối chứng `4ea1190` (chưa có cây ảnh) | 73,3 (72,3; 80,7; 73,3) | 78,6 (90,6; 77,7; 78,6) | 37,1 (33,1; 37,1; 37,8) | 47,5 (50,2; 47,5; 42,5) |
| `SWAY_EVERY` 8 (đang dùng) | 86,4 | 93,0 | 44,9 | 53,7 |
| `SWAY_EVERY` 12 | 79,7 (80,4; 79,7; 74,9) | 92,4 (84,8; 92,4; 93,6) | 39,3 (39,3; 42,5; 37,1) | 52,9 (52,9; 53,3; 51,2) |
| `SWAY_EVERY` 16 | 90,7 (89,3; 90,7; 95,1) | 100,3 (100,3; 86,5; 104,8) | 45,9 (45,9; 48,3; 45,5) | 53,4 (53,4; 53,0; 56,8) |

- Bản chưa có cây ảnh không nhanh hơn bản này, nên phần tụt so với mốc **không đến từ cây và tòa nhà nhỏ**. Nguyên nhân chưa tách: FPS chưa đo lại từ sau phần A (tranh Hero, texture, cụm cảnh, lớp phủ đêm đến sau đó), và điều kiện máy có thể khác phiên đo mốc.
- `SWAY_EVERY` lớn hơn không đưa 390×844 về trong ngưỡng (16 còn -11% và -17%), chênh lệch giữa các lần thử nằm trong dao động giữa các lượt. Giữ 8, chờ chủ dự án quyết.
- Theme đêm ở cùng build (đèn đường nhấp nháy, quầng sáng), trung vị 3 lượt: 390×844 được 70,3 (có blur) và 70,7 (không blur); 1440×900 được 41,1 và 46,0. Chưa có mốc đêm để so.

#### Lighthouse 13.8.0 (mobile, theme đêm)

| Chỉ số | Trung vị | 3 lượt | So mốc (đo ban ngày) | Đạt |
|---|---|---|---|---|
| Điểm performance | 94 | 94; 94; 94 | | |
| LCP | 2,50s (2.498ms) | 2,60; 2,37; 2,50s | +0,20s | Đạt, **đúng ngưỡng** (< 2,5s và ≤ mốc + 0,2s) |
| CLS | 0 | 0; 0; 0 | | Đạt |
| TBT | 113ms | 118; 113; 105ms | | |
| JS tải về | 186,6KB | giống nhau | +0,1KB so bước trước (186,5KB) | Đạt (≤ ~190KB) |
| Ảnh tải ban đầu | 80,3KB | giống nhau | | Đạt (≤ 400KB) |
| Tổng tải về | 399,7KB | giống nhau | | |

- Sáu lượt đêm chạy thêm cùng cách: 2,47; 2,44; 2,44; 2,51; 2,60; 2,36s. Trung vị cả chín lượt là 2,47s, ba lượt vượt 2,5s. LCP nằm sát ngưỡng, cần đo lại ban ngày và trên bản deploy.
- Cây tán tròn (9,4KB) và tòa nhà nhỏ (11,7KB) được tải ngay lần đầu dù `loading="lazy"`: Chrome tải trước ảnh lazy ở khá xa màn hình khi mạng chậm.

### Sau sprite xe tách lớp (2026-12-14, 22:15 đến 22:30)

Cùng máy, cắm sạc (`Win32_Battery.BatteryStatus` = 2, pin 100%), một phiên, trước (`88e75d9`) và sau, server production ở cổng 3100. **Theme ngày:** Lighthouse chạy qua Node API, múi giờ trang đặt UTC (khoảng 15:00) để trang tự chọn ngày. Chrome đang mở trên máy.

| Chỉ số (Lighthouse 13.8.0 mobile, trung vị 3 lượt) | Trước | Sau | 3 lượt trước | 3 lượt sau |
|---|---|---|---|---|
| Điểm performance | 100 | 100 | 100; 100; 99 | 100; 100; 98 |
| LCP | 1,81s | 1,81s | 1,82; 1,81; 1,81s | 1,81; 1,81; 2,06s |
| CLS | 0 | 0 | 0; 0; 0 | 0; 0; 0 |
| TBT | 62ms | 63ms | 62; 62; 67ms | 63; 63; 33ms |
| JS tải về | 186,6KB | 186,3KB | giống nhau | giống nhau |
| Ảnh tải ban đầu | 74,9KB | 109,0KB | giống nhau | giống nhau |
| Tổng tải về | 401,6KB | 436,7KB | giống nhau | giống nhau |

- 5 lớp xe tải về 34,2KB (kể cả header), ưu tiên Low; file là 32,7KB.
- LCP không đổi ở trung vị. Số ngày này thấp hơn hẳn các lượt đo đêm ở mục trên (khoảng 2,50s), nên không so chéo hai theme.
- JS giảm 0,3KB vì SVG placeholder không còn trong bundle client.
- FPS không đo lại ở bước này.

### Sau phần B (2026-12-14, 22:30 đến 23:00, commit `b76e258`)

Số FPS dưới đây đo trước D42 và D43 (thêm cây ở khu phố chợ). Chủ dự án quyết không đo lại (2026-12-14).

Cùng máy, cắm sạc (`Win32_Battery.BatteryStatus` = 2 trước và sau mỗi phần đo, pin 100%), power plan "HP Recommended". Cổng 3000 không có server nào, server production ở cổng 3100. Phần mềm nặng đang mở (không tắt): Chrome (khoảng 3,1GB), VS Code, Claude, Microsoft Defender, Zalo, Edge, OmenCommandCenter.

#### FPS khi cuộn, CPU chậm 4×, theme ngày, so lưng kề lưng với mốc

Mốc `3e6847a` (build trong git worktree tạm ngoài repo, `npm ci` riêng, đã xóa sau khi đo, cổng 3101) và bản hiện tại chạy **xen kẽ từng lượt** trong một phiên. Theme ép bằng `localStorage.theme = "day"` cho cả hai bản. Chạy hai đợt, mỗi đợt 3 lượt; bảng ghi trung vị của cả 6 lượt.

| Màn hình, chế độ | Mốc | Bản hiện tại | So mốc | So mốc từng đợt | Khung > 50ms (mốc / hiện tại) |
|---|---|---|---|---|---|
| 390×844, có blur | 130,6 (102,9; 129,1; 133,9; 132; 133,1; 123,9) | 121,3 (117,2; 125,2; 117,4; 127,4; 126,4; 91) | -7% | -9%; -4% | 0 / 0 |
| 390×844, không blur | 135,2 (134,9; 136,3; 135,3; 135,1; 136,4; 125,5) | 129,7 (126; 130,9; 124,3; 132,7; 129,3; 130,1) | -4% | -7%; -4% | 0 / 0 |
| 1440×900, có blur | 56,3 (41,8; 55,5; 54,8; 57; 64; 63,7) | 65,6 (42,3; 65,7; 66,2; 61,7; 65,5; 66,6) | +17% | +20%; +3% | 0–2 / 0–3 |
| 1440×900, không blur | 69,0 (51,7; 69; 69,1; 68,9; 67,5; 69,7) | 67,2 (53,8; 67,6; 63,5; 68,7; 66,8; 67,5) | -3% | -8%; -2% | 0 / 0–1 |

- **Hai bản cuộn quãng đường rất khác nhau trong cùng 5 giây.** Quãng cuộn (`scrollHeight` trừ chiều cao cửa sổ) của mốc là 9494px ở 1440×900 và 10237px ở 390×844, của bản hiện tại là 4206px và 6846px. Mốc phải đi nhiều điểm ảnh mỗi giây hơn khoảng 2,3 lần (desktop) và 1,5 lần (mobile), nên phép so có lợi cho bản hiện tại. Điều này có thể giải thích mức +17% ở 1440×900 có blur, và có thể che một mức tụt lớn hơn 10%.
- "Đạt ngưỡng" (không thấp hơn mốc quá 10%) đúng theo cách đo của spec đợt 3 §8, nhưng **không cho thấy chi phí cuộn trên mỗi điểm ảnh không tăng**. Ngưỡng không bị chạm nên chưa tách nguyên nhân bằng cách ẩn từng lớp.
- Mức tụt -15% và -23% ở 390×844 trong mục "Sau cây và tòa nhà nhỏ" **không lặp lại** khi đo lưng kề lưng: lần đó so với số của một phiên khác. Cùng commit mốc, 390×844 đo được 101,8 ở phiên trưa và 130,6 ở phiên này.

#### Lighthouse 13.8.0 (mobile, `/vi`, hai theme)

Theme ép bằng múi giờ của trang (Node API, `page.emulateTimezone`): ngày là `UTC` (khoảng 15:40), đêm là `Asia/Tokyo` (khoảng 00:40). Mỗi lượt kiểm ảnh Hero tải về đúng theme. Ngày và đêm chạy xen kẽ, sau một lượt làm nóng cache ảnh của `next/image` (không tính; lượt nóng ban ngày là 2,67s).

| Chỉ số (trung vị) | Ngày | 3 lượt ngày | Đêm | 3 lượt đêm | Ngưỡng | Đạt |
|---|---|---|---|---|---|---|
| Điểm performance | 99 | 99; 98; 99 | 98 | 98; 99; 98 | | |
| LCP | 1,81s | 1,81; 2,07; 1,81s | 2,12s | 2,12; 1,81; 2,12s | < 2,5s | Đạt |
| CLS | 0 | 0; 0; 0 | 0 | 0; 0; 0 | < 0,1 | Đạt |
| TBT | 66ms | 66; 31; 70ms | 47ms | 47; 69; 28ms | | |
| JS tải về | 186,3KB | giống nhau | 186,3KB | giống nhau | ≤ ~190KB | Đạt |
| Ảnh tải về | 109,0KB | giống nhau | 114,5KB | giống nhau | | |
| Tổng tải về | 436,7KB | giống nhau | 434,9KB | giống nhau | | |

Số LCP đêm thấp hơn khoảng 2,50s ghi ở mục "Sau cây và tòa nhà nhỏ khu phố chợ"; hai lần đo khác phiên nên chưa kết luận là trang nhanh hơn. Vẫn cần đo lại trên bản deploy.

#### Ảnh tải ban đầu (`/vi`, không cuộn)

Byte nhận qua mạng (kể cả header, 1KB = 1024 byte), gồm cả texture CSS. Theme ép bằng `localStorage`.

| Viewport, DPR | Ngày | Đêm | Ngưỡng |
|---|---|---|---|
| 390×844, 3 | 137,6KB | 149,0KB | ≤ 400KB |
| 1440×900, 1 | 184,8KB | 208,2KB | ≤ 400KB |
| 1440×900, 2 | 330,1KB | 369,4KB | ≤ 400KB, còn khoảng 30KB |
| 1920×900, 1 | 202,4KB | 228,7KB | ≤ 400KB |
| 1920×900, 2 | 330,1KB | 369,4KB | ≤ 400KB, còn khoảng 30KB |

Cuộn hết trang không tải thêm ảnh nào: Chrome đã tải cả ảnh `lazy` của khu phố chợ ngay từ đầu.

#### Tương phản (T7)

Tính từ token như đợt 2 (chồng `--glass-bg` lên màu khu xấu nhất):

| Chữ chính / chữ phụ thấp nhất | Ngày | Đêm |
|---|---|---|
| Hero (trên `--zone-beach`, `--zone-park`) | 9,20 / 5,02 | 7,61 / 4,71 |
| Card kính | 13,14 / 7,16 | 13,46 / 8,33 |
| Giấy | 13,92 / 7,09 | 10,19 / 5,75 |

Đo thêm trên điểm ảnh thật phía sau từng dòng chữ (390 và 1440): ngày thấp nhất 5,63 (Hero), 6,41 (card), 7,09 (giấy, dialog); đêm 8,40 (card), 5,75 (giấy, dialog).

**Đã sửa (D42).** Lần đo đầu (commit `b76e258`), đoạn giới thiệu đêm từ 768px lấn lên mép mờ của tranh Hero, chỗ cách tính từ token và axe không thấy được. Số đo lại bằng `e2e/hero-contrast.spec.ts` (mọi dòng chữ Hero, VI và EN, lấy giá trị thấp nhất):

| Bề rộng | 390 | 768 | 1024 | 1280 | 1440 | 1920 | 2560 |
|---|---|---|---|---|---|---|---|
| Đêm, trước | 4,65 | 3,54 | 3,40 | 3,26 | 2,82 | 2,25 | 2,38 |
| Đêm, sau | 4,64 | 4,64 | 4,64 | 4,64 | 4,64 | 4,64 | 4,64 |
| Ngày, sau | 5,64 | 5,67 | 5,80 | 5,75 | 5,65 | 5,21 | 4,81 |

Cửa sổ thấp (844×390, 1024×500) sau khi sửa: đêm 4,64, ngày thấp nhất 5,60. Ở cửa sổ thấp và ở 768px, dòng chào đêm trước đó còn chạm viền cát ở góc bo của đảo (3,33 đến 3,59).

## Checklist accessibility

| Mục | Kết quả |
|---|---|
| Lớp đường, xe, đèn, cây, cụm cảnh, tranh Hero, nhà, SVG bản đồ: `aria-hidden`, không nhận chuột/focus | Đạt (e2e) |
| Một `h1`; `main` chứa mọi section kể cả Liên hệ; `footer` chỉ còn copyright | Đạt (e2e) |
| Điểm dừng bản đồ có tên đầy đủ, Tab theo thứ tự thời gian | Đạt (e2e) |
| Giảm chuyển động: xe nhảy thẳng, không khói, không rung, không đung đưa, đèn sáng cố định | Đạt (e2e) |
| Tab ẩn thì dừng rAF và loop CSS | Đạt (e2e) |
| axe (wcag2a, wcag2aa), VI/EN, ngày/đêm | 0 vi phạm (e2e) |
| Tờ giấy project là nút; bàn phím đi theo thứ tự project, có vòng focus, không lắc | Đạt (e2e) |
| Giảm chuyển động: tờ giấy không lắc, dialog mở không hiệu ứng | Đạt (e2e) |
| Dialog: mở bằng chuột và bàn phím, đóng bằng Esc hoặc nút, focus về tờ giấy của project đang xem | Đạt (e2e) |
| axe khi dialog mở, VI/EN, ngày/đêm | 0 vi phạm (e2e) |

Tương phản tính tay (axe không tính được lớp kính), chồng kính lên màu khu xấu nhất:

| | Ngày | Đêm |
|---|---|---|
| Chữ thấp nhất (chữ phụ ở Hero trên `--zone-park`) | 5,01:1 | 4,81:1 |
| Vòng focus thấp nhất trên nền khu/biển | 3,73:1 | 4,96:1 |

Từ tranh Hero (D37), đo trên điểm ảnh thật (D42): chữ phụ đêm thấp nhất là 4,64:1 (trên `--zone-beach` mới; tính từ token là 4,71), chữ phụ ngày thấp nhất 4,81:1 (đoạn giới thiệu ở 2560px).

Chữ và vòng focus trên bảng gỗ, giấy (nền đục): xem [design.md](design.md) mục "Bảng gỗ và giấy".
