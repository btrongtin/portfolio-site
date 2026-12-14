# Asset

Danh sách theo [brief mục 5](portfolio-brief.md). Chưa asset nào được làm; đợt 2 chỉ có placeholder vẽ bằng code.

| Asset | Biến thể | Trạng thái | Nguồn | Prompt | Giấy phép |
|---|---|---|---|---|---|
| Tranh "chuẩn phong cách" | 1 | chưa làm | | | |
| Tranh Hero bãi biển | ngày + đêm | chưa làm | | | |
| Ngôi nhà sáng đèn | ngày + đêm | chưa làm | | | |
| Tranh bản đồ Hành trình | ngày + đêm | chưa làm | | | |
| Cụm cảnh theo khu | ~2 cụm/khu × 6 khu, ngày + đêm | chưa làm | | | |
| Texture nền lặp | 5 | chưa làm | | | |
| Cây tách lẻ | 3–4 loại | chưa làm | | | |
| Mây | 3–5 | chưa làm | | | |
| Lớp ánh đèn đêm | theo tranh lớn | chưa làm | | | |
| Chibi Tín trên Z2 đỏ, nhìn ngang (tách lớp) | 1 | chưa làm | | | |
| Khói pô | 2–3 dạng, hoặc CSS | chưa làm (đang là CSS) | | | |
| Tư thế đậu xe | dùng chung ảnh | chưa làm | | | |
| Logo 3 công ty | | chưa làm | | | |
| Balo mở | 1 | chưa làm | | | |
| Ảnh minh họa project private | | chưa làm (đang là placeholder CSS) | | | |
| Icon mặt trời/mặt trăng, ảnh OG, favicon | | chưa làm | | | |

Không vẽ đường trong bất kỳ tranh nào (D1, D20). Không có chữ trong ảnh.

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
