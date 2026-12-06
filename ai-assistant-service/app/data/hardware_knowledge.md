# Cẩm nang Kiến thức Phần cứng & Tư vấn Build PC - Tech Ecommerce

## Cấu hình chơi game Black Myth: Wukong & Game AAA (Cyberpunk 2077, Elden Ring)
Game AAA thế hệ mới như Black Myth: Wukong đòi hỏi rất cao ở card đồ họa (GPU) và dung lượng RAM tối thiểu 16GB (khuyến nghị 32GB).
- Phân khúc Full HD 1080p High (ngân sách 18 - 25 triệu): GPU NVIDIA RTX 4060 8GB kết hợp CPU Intel Core i5-13400F hoặc AMD Ryzen 5 7600X đạt trung bình 60-75 FPS với công nghệ DLSS 3 Frame Generation.
- Phân khúc 2K 1440p Ultra / Ray Tracing (ngân sách từ 35 triệu trở lên): GPU NVIDIA RTX 4070 SUPER 12GB VRAM kết hợp Ryzen 5 7600X và RAM 32GB DDR5 giúp chiến mượt Black Myth: Wukong và Cyberpunk 2077 ở độ phân giải 2K.
- Phân khúc tiết kiệm Full HD Medium (ngân sách 12 - 15 triệu): AMD Radeon RX 6600 8GB kết hợp Intel Core i3-12100F chơi tốt các tựa game AAA ở mức thiết lập Medium-High.

## Cấu hình chơi game eSports (Valorant, CS2, Liên Minh Huyền Thoại, PUBG)
Các tựa game eSports ưu tiên tốc độ xung nhịp đơn nhân của CPU để đạt FPS cao (144 FPS - 240 FPS+).
- CPU Intel Core i3-12100F hoặc Core i5-13400F đi kèm RX 6600 8GB hoặc RTX 4060 8GB đều dễ dàng đạt trên 200 FPS ở Valorant và Liên Minh Huyền Thoại.
- Nên trang bị SSD chuẩn NVMe PCIe Gen 4.0 để giảm thời gian vào trận và tải bản đồ nhanh chóng.

## Cấu hình Đồ họa, Dựng phim 4K & Lập trình AI / Deep Learning
Tác vụ dựng phim (Premiere Pro, DaVinci Resolve), thiết kế 3D (Blender) và huấn luyện AI cục bộ cần:
- CPU nhiều nhân nhiều luồng như Intel Core i7-14700K (20 nhân 28 luồng) hoặc Core i5-13400F (10 nhân 16 luồng).
- Card đồ họa NVIDIA có nhân CUDA và VRAM lớn (RTX 4070 SUPER 12GB với 7168 nhân CUDA rất phù hợp cho AI/ML và render GPU; RTX 4060 8GB phù hợp mức nhập môn).
- RAM tối thiểu 32GB DDR5 bus 6000MHz để tránh tràn bộ nhớ khi mở nhiều layer hoặc chạy Docker/mô hình lớn.
- Ổ cứng SSD tốc độ đọc ghi cao như Samsung 990 Pro 1TB (đọc 7450 MB/s) giúp truy xuất dữ liệu dự án cực nhanh.

## Cấu hình Văn phòng, Học tập & Lập trình Web / Microservices
Với nhu cầu học tập, lập trình backend, chạy IDE và văn phòng:
- CPU Intel Core i3-12100F hoặc i5-13400F cùng RAM tối thiểu 16GB đủ mượt cho VS Code, IntelliJ IDEA và trình duyệt nhiều tab.
- Nếu cần chạy Docker nhiều container hoặc máy ảo, nên nâng lên 32GB RAM và CPU từ 6 nhân trở lên.

## Quy tắc tương thích Socket CPU và Mainboard (LGA1700 vs AM5)
Nguyên tắc vật lý bắt buộc khi lắp ráp PC là chân Socket của CPU phải trùng khớp hoàn toàn với Socket trên Mainboard:
- Socket LGA1700 (Intel thế hệ 12, 13, 14 như i3-12100F, i5-13400F, i7-14700K) chỉ lắp được trên các bo mạch chủ chipset H610, B760, Z790 hỗ trợ LGA1700.
- Socket AM5 (AMD Ryzen 7000 series như Ryzen 5 7600X) chỉ lắp được trên bo mạch chủ AM5 như MSI PRO B650M-P. Tuyệt đối không thể lắp CPU AMD AM5 vào Mainboard Intel LGA1700.

## Quy tắc tương thích RAM DDR4 và DDR5
Các thanh RAM DDR4 và DDR5 có rãnh cắm (notch) và điện áp khác nhau, không thể cắm lẫn:
- Mainboard ASUS PRIME H610M-K D4 hỗ trợ RAM DDR4 (như Kingston Fury Beast 16GB DDR4 3200MHz).
- Mainboard ASUS TUF GAMING B760M-PLUS WIFI II và nền tảng AMD AM5 (MSI PRO B650M-P) sử dụng chuẩn RAM DDR5 (như Corsair Vengeance 32GB DDR5 6000MHz).

## Quy tắc chọn công suất nguồn (PSU) an toàn cho VGA
Nguồn máy tính (PSU) phải có công suất thực lớn hơn hoặc bằng mức khuyến nghị của nhà sản xuất VGA để tránh sụt áp hoặc sập nguồn khi tải nặng:
- RTX 4070 SUPER 12GB khuyến nghị nguồn tối thiểu 750W chuẩn 80 Plus Gold (ví dụ Corsair RM750e 750W).
- RTX 4060 8GB khuyến nghị nguồn tối thiểu 550W (dùng nguồn DeepCool PK650D 650W sẽ rất dư dả và an toàn).
- Radeon RX 6600 8GB khuyến nghị nguồn tối thiểu 500W (tương thích tốt với nguồn 650W).

## Chính sách bảo hành và Đặt hàng tại Tech Ecommerce
- Tất cả linh kiện bán ra tại hệ thống Tech Ecommerce đều là hàng chính hãng mới 100%, bảo hành theo tiêu chuẩn nhà sản xuất (36 tháng cho CPU, Mainboard, VGA, RAM, PSU; 36-60 tháng cho SSD).
- Hỗ trợ kiểm tra tương thích miễn phí qua trợ lý AI trước khi đặt hàng và giao hàng chống sốc toàn quốc thông qua dịch vụ đơn hàng bảo mật JWT.
