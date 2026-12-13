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

| Màn hình | Có blur | Không blur | Khung > 50ms (có / không blur) |
|---|---|---|---|
| 390×844 | 39,5 · 39,5 · 40,0 | 45,0 · 44,5 · 45,3 | 0 / 0 |
| 1440×900 | 13,0 · 13,4 · 13,5 | 18,1 · 19,3 · 19,5 | ~64 / ~35 |

**Quyết định blur: giữ.** Ngưỡng bỏ blur cần cả hai điều kiện ở mobile: FPS có blur < 45 (đúng) và thấp hơn bản không blur ≥ 15% (sai, chỉ 11–12%).

### Desktop chậm vì cây đung đưa (chưa sửa)

Tắt từng lớp ở 1440×900, CPU 4× (một lượt, dao động giữa các lượt khá lớn):

| Thử nghiệm | FPS |
|---|---|
| Nguyên trạng | 12,8 |
| Tắt đung đưa và nhấp nháy đèn | 37,7 |
| Bỏ hết cây và nhà nhỏ | 52,4 |
| Tắt blur | 17,7 |
| Tắt blur và đung đưa | 53,1 |
| Nguyên trạng, CPU 1× | 56,2 |

Trang desktop có khoảng 160 cây đung đưa liên tục. Lượt đo khác: nguyên trạng 16,3; chỉ cho cây trong khung nhìn đung đưa 25,9; tắt đung đưa 49,6. Cách xử lý (giảm mật độ, chỉ đung đưa một phần cây, hoặc bỏ A2 trên desktop) chờ chủ dự án chọn. Đợt 4 thay cây placeholder bằng ảnh nên cần đo lại.

### Lighthouse 13.8.0 (mobile, 3 lượt)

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
