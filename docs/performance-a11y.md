# Hiệu năng và accessibility

## Ngân sách (D5)

| Chỉ số | Ngân sách |
|---|---|
| LCP (4G) | < 2,5s |
| CLS | < 0,1 |
| JS trang chính | ≤ ~100KB gzip |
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

### Mốc ban đầu (2026-12-14, commit `3e6847a`)

Máy đo: Windows 11, AMD Ryzen 5 5600H, 15,3GB RAM, Chromium vẽ bằng GPU AMD Radeon tích hợp. Trong lúc đo:

- Máy **chạy pin** (còn khoảng 67%), power plan "HP Recommended".
- Có một `npm run dev` (không có thao tác) giữ cổng 3000, nên bản production chạy ở cổng 3100 (`PERF_PORT=3100`).

Số đo sau đợt 3 chỉ so trực tiếp được với mốc này khi đo cùng điều kiện nguồn điện.

#### FPS khi cuộn, CPU chậm 4× (3 lượt)

| Màn hình | Có blur | Không blur | Khung > 50ms (có / không blur) |
|---|---|---|---|
| 390×844 | 66,6; 70,2; 70,7 | 68,9; 69,8; 61,3 | 0 / 0 |
| 1440×900 | 32,0; 26,6; 27,7 | 42,5; 45,2; 42,6 | 8–15 / 1 |

Số ở 1440×900 có blur thấp hơn rõ so với đợt 2 (42,0–44,2). Chưa xác định nguyên nhân; hai lần đo khác điều kiện máy nên không so thẳng được. Ngưỡng bỏ blur ở mobile vẫn chưa chạm.

#### Lighthouse 13.8.0 (mobile, 3 lượt)

| Chỉ số | Mốc (trung vị) | 3 lượt | Đạt ngân sách |
|---|---|---|---|
| Điểm performance | 90 | 86; 90; 91 | |
| LCP | 2,38s | 2,43; 2,30; 2,38s | Đạt, sát ngưỡng |
| CLS | 0 | 0; 0; 0 | Đạt |
| TBT | 259ms | 343; 259; 224ms | |
| JS tải về | 178,4KB | giống nhau | **Không đạt** (≤ ~100KB) |
| Tổng tải về | 316,9KB | giống nhau | |

## Checklist accessibility

| Mục | Kết quả |
|---|---|
| Lớp đường, xe, đèn, cây, cụm cảnh, tranh Hero, nhà, SVG bản đồ: `aria-hidden`, không nhận chuột/focus | Đạt (e2e) |
| Một `h1`; `main` chứa mọi section kể cả Liên hệ; `footer` chỉ còn copyright | Đạt (e2e) |
| Điểm dừng bản đồ có tên đầy đủ, Tab theo thứ tự thời gian | Đạt (e2e) |
| Giảm chuyển động: xe nhảy thẳng, không khói, không rung, không đung đưa, đèn sáng cố định | Đạt (e2e) |
| Tab ẩn thì dừng rAF và loop CSS | rAF và cờ `data-tab-hidden`: đạt (e2e). Loop CSS tạm dừng theo cờ: reviewer đã kiểm, chưa có test |
| axe (wcag2a, wcag2aa), VI/EN, ngày/đêm | 0 vi phạm (e2e) |

Tương phản tính tay (axe không tính được lớp kính), chồng kính lên màu khu xấu nhất:

| | Ngày | Đêm |
|---|---|---|
| Chữ thấp nhất (chữ phụ ở Hero trên `--zone-park`) | 5,01:1 | 4,81:1 |
| Vòng focus thấp nhất trên nền khu/biển | 3,73:1 | 5,06:1 |
