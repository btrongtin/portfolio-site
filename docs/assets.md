# Asset

Danh sách theo [brief mục 5](portfolio-brief.md). Đợt 3 xong: đã có tranh chuẩn phong cách, Hero, art khu phố chợ và sprite xe (số đo và bảng chấm ở mục "Kết quả thử art đợt 3"); phần còn lại vẫn là placeholder vẽ bằng code.

| Asset | Biến thể | Trạng thái | Nguồn | Prompt | Giấy phép |
|---|---|---|---|---|---|
| Tranh "chuẩn phong cách" | 1 | xong (đợt 3), không lên trang | Gemini (Nano Banana), chủ dự án tạo ngày 2026-12-14, điều khoản Gemini Apps; có SynthID | spec đợt 3 §6.6 S0 | Theo điều khoản Gemini Apps |
| Tranh Hero bãi biển | ngày + đêm | xong (đợt 3) (`src/assets/art/hero/`); hậu kỳ: cắt watermark, Real-ESRGAN lên 2400px, `sharp` xuất WebP q90 | Gemini (Nano Banana), chủ dự án tạo ngày 2026-12-14, điều khoản Gemini Apps; có SynthID | spec đợt 3 §6.6 S1, S2 | Theo điều khoản Gemini Apps; Real-ESRGAN BSD-3-Clause, `sharp` Apache-2.0 |
| Ngôi nhà sáng đèn | ngày + đêm | chưa làm | | | |
| Tranh bản đồ Hành trình | ngày + đêm | chưa làm | | | |
| Cụm cảnh theo khu | ~2 cụm/khu × 6 khu, ngày + đêm | 1 cụm: phố mua sắm xong (đợt 3) (`src/assets/art/market/`, 1024×1161); hậu kỳ: cắt đáy bỏ watermark (D38), Real-ESRGAN, `sharp` tăng bão hòa 1,3, WebP q90 | Gemini (Nano Banana), chủ dự án tạo ngày 2026-12-14, điều khoản Gemini Apps; có SynthID | spec đợt 3 §6.6 S4, S5 | Theo điều khoản Gemini Apps; Real-ESRGAN BSD-3-Clause, `sharp` Apache-2.0 |
| Texture nền lặp | 5 | 1/5: gạch lát khu phố chợ xong (đợt 3) (`public/art/textures/market-tiles.webp`, 512×512, 29KB, T4 0,62); hậu kỳ: cắt watermark, cắt đúng chu kỳ hoa văn, WebP q85 | Gemini (Nano Banana), chủ dự án tạo ngày 2026-12-14, điều khoản Gemini Apps; có SynthID | spec đợt 3 §6.6 S3 | Theo điều khoản Gemini Apps; `sharp` Apache-2.0 |
| Cây tách lẻ | 3–4 loại | 2 loại xong (đợt 3): tán tròn và hoa hồng (`src/assets/art/decor/tree-*.webp`, 128×128, 9 đến 10KB), mới dùng ở khu phố chợ; hậu kỳ: BiRefNet xóa nền (xóa luôn watermark, D39), cắt sát vật, WebP alpha q85 | Gemini (Nano Banana), chủ dự án tạo ngày 2026-12-14, điều khoản Gemini Apps; có SynthID | spec đợt 3 §6.6 S7 | Theo điều khoản Gemini Apps; BiRefNet MIT, `sharp` Apache-2.0 |
| Tòa nhà cửa hàng nhỏ (tách lẻ) | 1 | xong (đợt 3) (`src/assets/art/decor/shop-building.webp`, 160×160, 11,4KB); hậu kỳ: như cây, thêm tăng bão hòa 1,3, WebP q90 | Gemini (Nano Banana), chủ dự án tạo ngày 2026-12-14, điều khoản Gemini Apps; có SynthID | spec đợt 3 §6.6 S8 | Theo điều khoản Gemini Apps; BiRefNet MIT, `sharp` Apache-2.0 |
| Mây | 3–5 | chưa làm | | | |
| Lớp ánh đèn đêm | theo tranh lớn | xong (đợt 3) cho Hero (`hero-night-lights.webp`) và cụm cảnh phố chợ (`vignette-a-night-lights.webp`) | tách từ tranh đêm bằng `art.mjs lights` | spec đợt 3 §7.2 | theo tranh đêm |
| Chibi Tín trên Z2 đỏ, nhìn ngang (tách lớp) | 1 | xong (đợt 3) (`src/assets/art/bike/`: 5 lớp WebP trong khung 288×248, tổng 32,7KB, và `bike.json`; T5 0,98); hậu kỳ: BiRefNet xóa nền, một bánh dùng cho cả hai, vá watermark trên lốp, `sharp` WebP q75 (D40) | `bike-full`: Gemini (Nano Banana); 4 lớp: chat Google Flow; chủ dự án tạo ngày 2026-12-14, điều khoản tương ứng của Google; có SynthID | spec đợt 3 §6.6 S9 (các lớp tạo lại trong Flow, không theo prompt S10) | Theo điều khoản Gemini Apps và Google Flow; BiRefNet MIT, `sharp` Apache-2.0 |
| Khói pô | 2–3 dạng, hoặc CSS | chưa làm (đang là CSS) | | | |
| Tư thế đậu xe | dùng chung ảnh | chưa làm | | | |
| Logo 3 công ty | | chưa làm | | | |
| Balo mở | 1 | chưa làm | | | |
| Ảnh minh họa project private | | giữ placeholder CSS, chờ ảnh chụp giao diện mock (D41) | | | |
| Icon mặt trời/mặt trăng, ảnh OG, favicon | | chưa làm | | | |

Không vẽ đường trong bất kỳ tranh nào (D1, D20). Chữ trong ảnh theo D30.

## Kích thước vùng cụm cảnh

Đo ngày 2026-12-14 (commit `48b1181`, sau khi đổi sang bảng thông báo) trên `/vi`, viewport cao 900, đơn vị px CSS (rộng × cao). Mobile không có vùng cụm cảnh. Khu nhà không có vùng vì đụng thân nhà.

| Khu | 1280 | 1440 | 1920 |
|---|---|---|---|
| Công viên | 324 × 555 | 398 × 555 | 631 × 555 |
| Phố chợ | 324 × 636 | 398 × 636 | 631 × 636 |
| Vui chơi | 324 × 660 | 398 × 660 | 631 × 660 |
| Thành phố | 324 × 660 | 398 × 660 | 631 × 660 |
| Công trường | 324 × 323 | 398 × 323 | 631 × 323 |

Chiều cao bằng chiều cao card hoặc bảng, đổi theo nội dung và ngôn ngữ (bản `en` lệch nhiều nhất 29px). Ba khu công ty (Phố chợ, Vui chơi, Thành phố) giờ cao 636 đến 660px, dưới mức dừng 1100px của spec đợt 3 §5.7; đợt 3 dùng một cụm cảnh cho mỗi vùng.

## Kết quả thử art đợt 3

Đo ngày 2026-12-14 (commit `b76e258`), tiêu chí ở spec đợt 3 §9. Chi tiết số đo hiệu năng và tương phản: [performance-a11y.md](performance-a11y.md), mục "Sau phần B". Ảnh duyệt ở `local/art/shots/` (gitignored), chụp lại bằng lệnh dưới đây (cần `local/art/work/bike/full.png`, file gitignored, tạo theo bước 8 ở mục "Quy trình"):

```bash
SHOTS_DIR=local/art/shots PERF_PORT=3100 npx playwright test -c playwright.perf.config.ts art-shots
```

### Đo tự động

| # | Tiêu chí | Số đo | Kết quả |
|---|---|---|---|
| T1 | Ngân sách spec đợt 3 §8 | LCP ngày 1,81s, đêm 2,12s; CLS 0; ảnh ban đầu nhiều nhất 369,4KB; JS 186,3KB; FPS 390×844 -7% (blur) và -4% (không blur), 1440×900 +17% và -3% so mốc. Mốc cuộn quãng dài hơn 1,5 đến 2,3 lần trong cùng 5 giây, nên số FPS không cho thấy chi phí cuộn trên mỗi điểm ảnh không tăng | Đạt. FPS chỉ đạt theo cách đo của spec đợt 3 §8; chủ dự án quyết không đo lại (2026-12-14) |
| T2 | Dung lượng từng ảnh (gửi về, kể cả header) | Hero ngày 150,6KB desktop DPR 2, 53,0KB mobile; Hero đêm 154,5 / 55,3KB (≤ 180 / 70); đèn Hero 16,7KB (≤ 40); texture 29,3KB (≤ 50); cụm cảnh ngày 85,2KB, đêm 76,8KB (≤ 90), đèn 27,1KB (≤ 30); cây 9,4 và 9,8KB (≤ 10); tòa nhà 11,7KB (≤ 12); 5 lớp xe 34,2KB (≤ 35). Ảnh project: không áp dụng (D41) | Đạt |
| T3 | ΔE mép cụm cảnh và nền (≤ 0,08) | Ngày 0,013. Đêm (nền đã chồng `--night-overlay`) 0,044. Mép tranh Hero không thuộc T3: ngày 0,212, đêm 0,103, chủ dự án đã chấp nhận | Đạt |
| T4 | Texture liền mạch (tỉ lệ ≤ 1,5) | Cột 0,62, hàng 0,31 | Đạt |
| T5 | Xe ghép đúng (≥ 97%) | 97,95% | Đạt |
| T6 | Bản đêm không lệch bố cục (≤ 8px) | Soát bằng mắt `hero-overlay.png` và `market-vignette-overlay.png`: cạnh mái, nhà, xe đỗ không bị nhân đôi | Đạt |
| T7 | Tương phản ≥ 4,5:1 | Giấy và card đạt ở cả hai theme (thấp nhất 5,75). Hero, đo trên điểm ảnh thật sau khi sửa (D42), 390 và 768 đến 2560px, VI và EN: ngày thấp nhất 4,81 (2560px), đêm 4,64 ở mọi bề rộng (`e2e/hero-contrast.spec.ts`) | Đạt |
| T8 | Đường không đè bảng, test sẵn có | `test:e2e` 164/164 đạt | Đạt |

### Soát bằng mắt

Chủ dự án chấm bộ ảnh ngày 2026-12-14, nguyên văn: "tạm được hết". "Tạm đạt" là chấp nhận ở thời điểm này; không cần vòng sửa nào.

| # | Tiêu chí (đạt khi) | Ảnh để xem | Chủ dự án chấm |
|---|---|---|---|
| M1 | Mọi ảnh và bóng CSS sáng từ trên-trái, bóng đổ về phải-dưới | `*-hero.png`, `*-market-full.png` | tạm đạt (2026-12-14) |
| M2 | Cảnh chéo ~45°, texture từ trên xuống, xe nhìn ngang | `*-market-full.png`, `tiles-3x3.png` | tạm đạt (2026-12-14) |
| M3 | Cùng tông với `style-ref`, không ảnh nào xỉn hoặc rực hơn rõ rệt | `*-hero.png`, `*-market.png` | tạm đạt (2026-12-14) |
| M4 | Không lòng đường, làn xe, vạch kẻ, đường ray hay xe đang chạy trong ảnh | `*-hero.png`, `*-market-full.png`, `*-overlay.png` | tạm đạt (2026-12-14) |
| M5 | Chỉ tiếng Anh, đọc được, đúng chính tả, không thương hiệu; không chữ ở ảnh project, texture, cây, xe | `*-hero.png`, `*-market-full.png` | tạm đạt (2026-12-14) |
| M6 | Không có watermark | tất cả | tạm đạt (2026-12-14) |
| M7 | Cây, tòa nhà nhỏ, bảng, xe đỗ, cửa nhà trong cụm cảnh cùng thước đo (cửa nhà cao hơn xe tay ga, ô tô không to hơn mặt tiền một cửa hàng, cây không nhỏ hơn bảng) | `*-market-full.png` | tạm đạt (2026-12-14) |
| M8 | Xe đọc được ở 72px và 45px | `1440-*-hero.png`, `390-*-hero.png` | tạm đạt (2026-12-14) |
| M9 | Z2 đúng: bình giọt nước, đèn tròn, yên phẳng, pô crôm; không chi tiết sai | `bike-composite-vs-full.png` | tạm đạt (2026-12-14) |
| M10 | Ảnh project (không áp dụng trong đợt 3: giữ placeholder, D41) | | không áp dụng (D41) |
| M11 | Không thấy đường cắt cứng ở mép trái và mép dưới tranh Hero | `*-hero.png` | tạm đạt (2026-12-14) |

S-test (spec đợt 3 §9.3), trên `1440-day-market-full.png`, `1440-night-market-full.png`, `390-day-market-full.png`: tạm được (2026-12-14).

Điểm người làm thấy khi soát ảnh, còn mở cho đợt 4:

- Tòa nhà nhỏ giống hệt nhau lặp nhiều và đè lên nhau, rõ nhất ở mép phải khu phố chợ trên desktop (S-test, M7). D43 tăng tỉ lệ cây nhưng vẫn chỉ có một tranh tiệm nên còn lặp, và trên mobile khu chợ vẫn chủ yếu là tiệm.
- Biển "BAKERY" bị mask cắt còn "KERY" ở 1440 (M5). Tranh Hero có một biển dọc nhỏ với ký hiệu không đọc được (M5).
- Ảnh nguồn Hero và cụm cảnh còn một dải lòng đường ở đáy; trên các ảnh chụp 1440 và 390 đã bị mask hoặc khung cắt che (M4).

## Quy trình

Hậu kỳ cho ảnh tạo bằng Gemini (spec đợt 3 §6.4, §7). Chạy mọi lệnh từ thư mục gốc của repo, trong Git Bash.

### Công cụ và giấy phép

| Công cụ | Giấy phép | Cài ở |
|---|---|---|
| BiRefNet (model ONNX fp32) | MIT | `D:/models/birefnet/` |
| Real-ESRGAN, model `realesrgan-x4plus-anime` | BSD-3-Clause | `D:/tools/realesrgan/models/` |
| Chương trình `realesrgan-ncnn-vulkan` | MIT | `D:/tools/realesrgan/` |
| `sharp` | Apache-2.0 | devDependency của repo |

Không dùng RMBG-2.0 (phi thương mại).

### Cài đặt (một lần)

Venv Python (đã chạy với Python 3.12.10, `onnxruntime` 1.32.0, `numpy` 2.5.5, `pillow` 13.0.0; chỉ dùng CPU):

```bash
python -m venv local/art/.venv
local/art/.venv/Scripts/python -m pip install --no-cache-dir pillow numpy onnxruntime
```

File đã tải ngày 2026-12-14:

| File | Nguồn | Dung lượng (byte) | SHA256 |
|---|---|---|---|
| `BiRefNet-general-epoch_244.onnx` | [GitHub `ZhengPeng7/BiRefNet`, bản phát hành v1](https://github.com/ZhengPeng7/BiRefNet/releases/tag/v1) | 972666916 | `58f621f00f5d756097615970a88a791584600dcf7c45b18a0a6267535a1ebd3c` |
| `realesrgan-ncnn-vulkan-20220424-windows.zip` | [GitHub `xinntao/Real-ESRGAN`, bản phát hành v0.2.5.0](https://github.com/xinntao/Real-ESRGAN/releases/tag/v0.2.5.0) | 45474481 | `abc02804e17982a3be33675e4d471e91ea374e65b70167abc09e31acb412802d` |

Đặt file `.onnx` vào `D:/models/birefnet/`, giải nén file zip vào `D:/tools/realesrgan/`.

### Biến môi trường

Đặt ngay trước lệnh cần dùng, không lưu vào máy:

| Biến | Giá trị |
|---|---|
| `BIREFNET_MODEL` | `D:/models/birefnet/BiRefNet-general-epoch_244.onnx` |
| `REALESRGAN_BIN` | `D:/tools/realesrgan/realesrgan-ncnn-vulkan.exe` |

### Các bước

Thứ tự: cắt watermark → upscale → xóa nền (nếu vật cần tách nền) → export. Vật tạo trên nền phẳng mà watermark nằm trên nền thì không cắt, bước xóa nền loại luôn dấu (mục 7 dưới đây, D39). `local/art/raw/` chỉ đọc, ảnh trung gian nằm ở `local/art/work/`. Các script từ chối ghi vào `local/art/raw/` hoặc ghi đè ảnh đầu vào.

1. Cắt watermark (D34): giữ 85% từ góc trên trái, làm trước mọi bước khác. `style-ref` không cần cắt. Cặp ngày/đêm và các lớp xe cắt giống hệt nhau.

   ```bash
   node scripts/art/art.mjs crop-mark local/art/raw/tree-round.png local/art/work/tree-round-crop.png
   ```

2. Upscale: `--target-width` là bề rộng cột "Nguồn trong repo" ở bảng spec §7.3. Ảnh đã đủ rộng thì chỉ được copy. Đầu ra luôn là PNG. Cặp ngày/đêm upscale cùng cách.

   ```bash
   REALESRGAN_BIN="D:/tools/realesrgan/realesrgan-ncnn-vulkan.exe" \
     node scripts/art/upscale.mjs local/art/work/hero-day-crop.png local/art/work/hero-day-up.png --target-width 2400
   ```

3. Xóa nền: chỉ cho vật tạo trên nền phẳng (cây, tòa nhà, xe). Khoảng 30 giây mỗi ảnh trên CPU. Script tắt arena và memory pattern của `onnxruntime`, vì để mặc định thì máy 16GB hết bộ nhớ. Lệnh in tên và shape đầu vào/ra của model, đầu vào phải là `[1, 3, 1024, 1024]`.

   ```bash
   BIREFNET_MODEL="D:/models/birefnet/BiRefNet-general-epoch_244.onnx" \
     local/art/.venv/Scripts/python scripts/art/remove_bg.py local/art/work/tree-round-crop.png local/art/work/tree-round-cut.png
   ```

4. Export WebP. Ảnh đã xóa nền phải thêm `--alpha`. `--trim` (đi cùng `--alpha`) cắt sát vật rồi đặt chân vật ở đáy giữa một khung vuông cạnh `--width`.

   ```bash
   node scripts/art/art.mjs export local/art/work/hero-day-up.png <đích>.webp --width 2400
   node scripts/art/art.mjs export local/art/work/tree-round-cut.png <đích>.webp --width 128 --alpha
   ```

5. Texture lặp: kiểm T4 trên file WebP cuối và luôn xem ảnh ghép 3×3 bằng mắt. `tile` mặc định (dịch nửa ô, trộn mép) hợp với hoa văn ngẫu nhiên. Với gạch hoặc ô lưới, cách đó làm mạch vữa nhòe thành hai đường dù T4 vẫn đạt, nên dùng `--cut`: cắt một ô vuông đúng bằng số nguyên chu kỳ hoa văn (pixel của ảnh nguồn) từ (`--left`, `--top`), rồi trộn `--fade` pixel của chu kỳ kế tiếp vào mép trái và mép trên.

   Texture gạch khu phố chợ (ô 819px là 8 chu kỳ gạch):

   ```bash
   node scripts/art/art.mjs crop-mark local/art/raw/market-tiles.png local/art/work/market-tiles-crop.png
   node scripts/art/art.mjs tile local/art/work/market-tiles-crop.png local/art/work/market-tiles-tile.png --cut 819 --left 25 --top 25 --fade 26
   node scripts/art/art.mjs export local/art/work/market-tiles-tile.png public/art/textures/market-tiles.webp --width 512 --quality 85
   node scripts/art/art.mjs check-seam public/art/textures/market-tiles.webp local/art/work/tiles-3x3.png
   node scripts/art/art.mjs sizes public/art/textures/market-tiles.webp --max 50
   ```

6. Cụm cảnh khu phố chợ (chạy cho cả `day` và `night`; lớp đèn tách từ file đêm đã tăng bão hòa để màu khớp nhau):

   ```bash
   node scripts/art/art.mjs crop-mark local/art/raw/market-vignette-a-day.png local/art/work/market-vignette-a-day-crop.png --keep-width 1
   REALESRGAN_BIN="D:/tools/realesrgan/realesrgan-ncnn-vulkan.exe" \
     node scripts/art/upscale.mjs local/art/work/market-vignette-a-day-crop.png local/art/work/market-vignette-a-day-up.png --target-width 1050
   node scripts/art/art.mjs export local/art/work/market-vignette-a-day-up.png src/assets/art/market/vignette-a-day.webp --width 1024 --saturation 1.3
   node scripts/art/art.mjs lights src/assets/art/market/vignette-a-night.webp src/assets/art/market/vignette-a-night-lights.webp --threshold 0.8
   node scripts/art/art.mjs check-edge src/assets/art/market/vignette-a-day.webp public/art/textures/market-tiles.webp
   node scripts/art/art.mjs overlay src/assets/art/market/vignette-a-day.webp src/assets/art/market/vignette-a-night.webp local/art/work/market-vignette-a-overlay.png
   ```

   Dung lượng gửi về (AVIF), DPR 1 / DPR 2: ngày 37 đến 55KB / 85KB; đêm 34 đến 50KB / 76KB; lớp đèn 15 đến 19KB / 27KB.

7. Cây và tòa nhà nhỏ khu phố chợ. Ảnh gốc 1024×1024 dùng thẳng, không `crop-mark` (cắt 15% mép phải sẽ cụt cây hoa) và không upscale. Sau khi xóa nền, kiểm vùng watermark (x, y từ 860 đến 950) phải trong suốt hoàn toàn.

   ```bash
   for n in tree-round tree-blossom shop-building; do
     BIREFNET_MODEL="D:/models/birefnet/BiRefNet-general-epoch_244.onnx" \
       local/art/.venv/Scripts/python scripts/art/remove_bg.py local/art/raw/$n.png local/art/work/$n-cut.png
   done
   for n in tree-round tree-blossom; do
     node scripts/art/art.mjs export local/art/work/$n-cut.png src/assets/art/decor/$n.webp --width 128 --alpha --trim --quality 85
   done
   node scripts/art/art.mjs export local/art/work/shop-building-cut.png src/assets/art/decor/shop-building.webp --width 160 --alpha --trim --saturation 1.3
   node scripts/art/art.mjs sizes src/assets/art/decor/tree-round.webp src/assets/art/decor/tree-blossom.webp --max 10
   node scripts/art/art.mjs sizes src/assets/art/decor/shop-building.webp --max 12
   ```

   Ảnh này đi qua `next/image` với `unoptimized`, nên file nguồn chính là file trình duyệt nhận.

8. Sprite xe (D40). Nguồn là `bike-full` (ảnh chuẩn để căn và kiểm) và 4 lớp `bike-flow-*`, đều 1152×864, đã thẳng hàng với nhau (kiểm bằng so màu: lệch 0px). Không cắt watermark: dấu nằm trên nền phẳng nên bước xóa nền loại luôn, trừ ảnh bánh xe (dấu đè lên lốp, `wheels --mark` vá lại).

   ```bash
   W=local/art/work/bike
   for n in full flow-body flow-rider flow-hair flow-wheel; do
     BIREFNET_MODEL="D:/models/birefnet/BiRefNet-general-epoch_244.onnx" \
       local/art/.venv/Scripts/python scripts/art/remove_bg.py local/art/raw/bike-$n.png $W/$n.png
   done
   cp $W/flow-body.png $W/body.png
   cp $W/flow-rider.png $W/rider.png
   cp $W/flow-hair.png $W/hair.png
   node scripts/art/art.mjs wheels $W/flow-wheel.png $W --src 889,661.5,147.2 --rear 263.5,661,140 --front 889,661.5,147.2 --mark 1008,719,34 --hub 890,665 --rotate 26 --min-radius 105
   node scripts/art/art.mjs build $W src/assets/art/bike --frame 288x248 --ground 240 --quality 75
   node scripts/art/art.mjs check src/assets/art/bike/bike.json $W/full.png
   ```

   - `--src`, `--rear`, `--front` là tâm và bán kính lốp (px ảnh nguồn), đo trên `bike-full`. `--mark` là hình thoi phủ watermark; `--hub` là tâm vành (lệch vài px so với tâm mép lốp); `--rotate` là góc lấy điểm ảnh bù.
   - `--ground 240`: lốp chạm đường ở 60px trong khung 72×62, như placeholder cũ.
   - `align <ref> <layer> <out>` chỉ dùng khi một lớp bị lệch. Nó tối đa phần chồng alpha nên **sai với lớp nhỏ nằm lọt trong dáng** (tóc bị dời 16px), phải soát bằng mắt hoặc so màu.
   - Sau khi đổi lớp: xem lốp phóng to và chạy `e2e/art.spec.ts` (tổng dung lượng lớp ≤ 35KB).

Các việc khác (lớp ánh đèn đêm, kiểm mép và dung lượng): xem `node scripts/art/art.mjs --help`. Lớp ánh đèn tách từ bản đêm đã upscale.

Ngân sách dung lượng của spec §7.3 tính trên file trình duyệt nhận được sau `next/image` (AVIF, D35), không phải file nguồn trong repo. Ví dụ `hero-night-lights.webp` nặng 104KB ở nguồn nhưng gửi đi nhiều nhất 16KB.

### Tên file trong `local/art/raw/`

| ID | File | Ghi chú |
|---|---|---|
| S0 | `style-ref.png` | Tranh chuẩn phong cách, không lên trang |
| S1 | `hero-day.png` | |
| S2 | `hero-night.png` | Chuyển đêm từ S1 |
| S3 | `market-tiles.png` | Texture |
| S4 | `market-vignette-a-day.png` | Cụm cảnh A |
| S5 | `market-vignette-a-night.png` | Chuyển đêm từ S4 |
| S6 | (không làm ở đợt 3) | Cụm cảnh B, để đợt 4 |
| S7 | `tree-round.png`, `tree-blossom.png` | |
| S8 | `shop-building.png` | |
| S9 | `bike-full.png` | Sprite gốc |
| S10 | `bike-flow-body.png`, `bike-flow-rider.png`, `bike-flow-hair.png`, `bike-flow-wheel.png` | Tách lớp từ S9, tạo trong chat Google Flow (D40). Bộ `bike-no-rider`, `bike-rider`, `bike-no-wheels`, `bike-rider-no-hair` cũ không dùng |
| S11 | `project-transaction-map.png`, `project-onboarding-sdk.png`, `project-anti-fraud-detections.png` | Ảnh minh họa project |

Tỉ lệ, ảnh đính kèm và prompt của từng ảnh: spec đợt 3 §6.6.

## Việc để lại sau đợt 3

**Dialog project**
- Tải chunk lỗi thì không có thông báo; sau khi redeploy, bấm tờ giấy không mở được cho tới khi tải lại trang.
- `project-sheet.tsx` đặt `h3` trong `button` (HTML không hợp lệ, tên project mất khỏi điều hướng theo heading).
- Soát focus ban đầu (rơi vào link hoặc nút chuyển ở cuối, không phải đầu dialog) và hover nút đóng (`.dialog-close` đè nền hover).
- Key `project.open` và `src/components/ui/card.tsx` không còn dùng.

**Hero**
- Trang 404 và styleguide cũng preload tranh Hero (preload nằm ở layout).
- `sizes` (72rem) nhỏ hơn bề rộng vẽ thật khi màn hình rộng hơn khoảng 2000px.
- Chưa kiểm tương phản chữ Hero trên 2560px (cả ngày lẫn đêm; lưu ý ban ngày).

**Test**
- `hero-contrast.spec.ts` nên assert theme đã áp dụng và có lấy được điểm ảnh.
- Chưa có test: mở trang ban đêm thì không tải tranh cụm cảnh ban ngày.

**Công cụ art (sửa trước đợt art của đợt 4)**
- `art.mjs align` sai với lớp chỉ phủ một phần dáng (xem mục Quy trình).
- `art.mjs tile` không có `--quality`; `--size` dưới 128 mà không truyền `--overlap` thì báo lỗi khó hiểu.
- `remove_bg.py` bỏ kênh alpha của ảnh vào.

**Ngân sách đợt 4**
- Texture khu tải cùng trang (CSS `background-image`, không lazy): xem lại trước khi thêm texture.

**Hiệu năng và hình**
- So sánh FPS chỉ đạt theo cách đo của spec đợt 3 (mục T1).
- Tiệm lặp một tranh; trên mobile khu chợ chủ yếu là tiệm.
- Biển "BAKERY" bị cắt ở 1440.
- Bánh sau của sprite xe dùng ảnh có đĩa phanh của bánh trước (D40).
