# PhoneStore — Hệ Thống Website Thương Mại Điện Tử Bán Điện Thoại

PhoneStore là nền tảng thương mại điện tử chuyên nghiệp dành cho kinh doanh điện thoại thông minh, được tối ưu hóa toàn diện cho việc chạy local, triển khai Docker và đưa lên các nền tảng đám mây như **Render**, **Railway**, **Fly.io**, **Vercel**...

---

## 📁 Cấu Trúc Dự Án

```
d:/devops/
├── backend/                  # Django REST Framework + Gunicorn + WhiteNoise
│   ├── apps/
│   │   ├── accounts/         # Quản lý người dùng, JWT Authentication, phân quyền Admin
│   │   ├── products/         # Sản phẩm, hãng, danh mục, hình ảnh, đánh giá & nhận xét (Reviews)
│   │   ├── orders/           # Giỏ hàng biến thể, đơn hàng, mã giảm giá (Coupons), thống kê doanh thu
│   │   └── analytics/        # Theo dõi lượt xem (ProductView), từ khóa tìm kiếm (SearchLog), gợi ý & thống kê hành vi
│   ├── config/               # Cấu hình Django (base.py, dev.py, prod.py, urls.py)
│   ├── Dockerfile            # Multi-stage Dockerfile chạy production
│   └── requirements.txt      # Thư viện Python (Django, DRF, JWT, WhiteNoise, PostgreSQL...)
│
├── frontend/                 # React 18 + Vite + Tailwind CSS + Zustand
│   ├── src/
│   │   ├── components/       # Header, Footer, ProductCard, AdminLayout, CartDrawer...
│   │   ├── pages/            # Trang chủ, Chi tiết SP, Giỏ hàng, Thanh toán, Yêu thích, Đơn hàng, Profile, Admin Dashboard...
│   │   ├── store/            # Quản lý state toàn cục: authStore, cartStore, wishlistStore
│   │   └── services/         # Tầng gọi API axios, xử lý lỗi và auto-retry
│   ├── Dockerfile            # Multi-stage build Node -> Nginx reverse proxy
│   └── nginx.conf            # Cấu hình Nginx phục vụ SPA & reverse proxy API
│
├── render.yaml               # Render Blueprint (1-Click Deploy cả Backend & Frontend)
├── DEPLOY_RENDER.md          # Hướng dẫn chi tiết từng bước deploy lên Render
├── docker-compose.yml        # Chạy toàn bộ hệ thống bằng Docker
└── README.md
```

---

## 🌟 Các Tính Năng Nổi Bật & Mới Cập Nhật

### 1. Phía Khách Hàng (Customer UI/UX):
- **Trang chủ & Danh sách sản phẩm**: Hero banner, bộ lọc đa năng (hãng, danh mục, tầm giá, RAM, bộ nhớ trong), tìm kiếm theo từ khóa tức thì.
- **Biến thể sản phẩm**: Lựa chọn màu sắc và dung lượng bộ nhớ linh hoạt khi thêm vào giỏ hàng hoặc mua ngay.
- **Danh sách yêu thích (Wishlist)**: Lưu lại sản phẩm yêu thích chỉ với 1 click vào biểu tượng trái tim, hiển thị số lượng trực tiếp trên thanh Header.
- **Đánh giá & Nhận xét (Reviews)**: Chấm điểm 1-5 sao kèm nhận xét chi tiết, tính điểm trung bình (`avg_rating`) và hiển thị số lượt đánh giá.
- **Hệ thống Mã giảm giá (Coupons / Vouchers)**:
  - `PHONESTORE10`: Giảm 10% (tối đa 1.000.000 VNĐ).
  - `FREESHIP`: Miễn phí vận chuyển toàn quốc (30.000 VNĐ).
  - `CHAOBANMOI`: Giảm 200.000 VNĐ cho đơn từ 2 triệu VNĐ.
  - `VIP500`: Giảm 500.000 VNĐ cho đơn từ 10 triệu VNĐ.
- **Thanh toán đa kênh chuyên nghiệp**:
  - **COD**: Thanh toán tiền mặt khi nhận hàng.
  - **Chuyển khoản VietQR**: Sinh mã QR ngân hàng thật 100% tự động điền số tài khoản, số tiền và nội dung chuyển khoản theo mã đơn hàng.
  - **Cổng trực tuyến (Mô phỏng VNPay / MoMo)**: Cho phép quét mã QR và giả lập thanh toán thành công tức thì.
- **Theo dõi đơn hàng (Timeline Stepper)**: Tiến trình 4 bước trực quan: *Chờ xác nhận → Đã xác nhận → Đang giao → Đã giao*.
- **Mua lại (Re-order)**: Nút mua lại đơn hàng cũ nhanh chóng chỉ bằng 1 thao tác.

### 2. Cá nhân hóa & Phân tích hành vi (Analytics-driven):
- **Gợi ý tìm kiếm thông minh (Search Suggestions)**: Dropdown gợi ý sản phẩm kèm ảnh & giá ngay khi gõ trên Header (debounce 250ms), kèm các từ khóa đang hot.
- **Sản phẩm đang hot (Trending Products)**: Xếp hạng theo lượt xem thực tế, hiển thị thanh mức độ phổ biến trên trang chủ.
- **Từ khóa thịnh hành (Trending Searches)**: Dải chip từ khóa được tìm nhiều nhất trong 7 ngày, click để tìm nhanh.
- **Khách hàng cũng xem (Co-view Recommendations)**: Gợi ý sản phẩm dựa trên lịch sử xem chung của phiên truy cập.
- **Đã xem gần đây (Recently Viewed)**: Lưu lịch sử xem theo phiên (session key) và hiển thị lại ở trang chi tiết sản phẩm.
- **Ghi nhận hành vi**: Mỗi lượt xem sản phẩm và mỗi lần tìm kiếm được ghi log (nguồn truy cập, thiết bị, tham chiếu) để phục vụ phân tích.

### 3. Phía Quản Trị Viên (Admin Dashboard):
- **Bảng Phân tích (Analytics) chuyên sâu**: KPI tổng lượt xem, số phiên, số tìm kiếm, đơn hàng, doanh thu, tỷ lệ chuyển đổi; biểu đồ lượt xem theo ngày; top sản phẩm được xem nhiều; top từ khóa; phân bố thiết bị & nguồn truy cập; thống kê dung lượng database. Chọn khoảng thời gian 7/14/30/90 ngày.
- **Thống kê doanh thu**: Biểu đồ doanh thu 7 ngày, tổng số đơn, tỷ lệ đơn hàng theo trạng thái, cảnh báo sản phẩm sắp hết hàng.
- **Quản lý sản phẩm**: Thêm mới, chỉnh sửa thông số kỹ thuật JSON, tải lên nhiều ảnh sản phẩm, chuyển đổi trạng thái hiển thị.
- **Quản lý đơn hàng**: Xem chi tiết đơn hàng, cập nhật trạng thái đơn (duyệt đơn, giao hàng, hủy đơn).
- **Quản lý tài khoản**: Danh sách người dùng, kích hoạt / khóa tài khoản.

---

## 🚀 Hướng Dẫn Chạy Dự Án

### Cách 1: Chạy Bằng Docker Compose (Nhanh nhất & Đầy đủ nhất)
Yêu cầu: Đã cài đặt Docker Desktop.
```bash
# Khởi động PostgreSQL, Django Backend và React Nginx Frontend
docker-compose up -d --build

# Chạy migrations & nạp dữ liệu mẫu
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py seed_data

# Truy cập website:
# Frontend: http://localhost:80
# Backend API: http://localhost:8000/api/v1/
# API Swagger Docs: http://localhost:8000/api/docs/
# Django Admin: http://localhost:8000/admin/
```

### Cách 2: Chạy Môi Trường Development (Local)

**Khởi chạy Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Trên Windows
pip install -r requirements.txt

# Chạy migration & nạp dữ liệu mẫu (mặc định hỗ trợ SQLite hoặc PostgreSQL)
python manage.py migrate
python manage.py seed_data
python manage.py runserver
# → http://localhost:8000
```

**Khởi chạy Frontend:**
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Nạp dữ liệu mẫu & mở rộng Database (tùy chọn)

```bash
cd backend

# 1) Dữ liệu cơ bản: tài khoản demo, hãng, danh mục, sản phẩm, mã giảm giá
python manage.py seed_data

# 2) Mở rộng danh mục lên ~40 sản phẩm thực tế (idempotent, chạy lại không trùng)
python manage.py seed_catalog

# 3) Sinh dữ liệu hành vi/đơn hàng lớn (dùng cho demo Analytics & tăng dung lượng DB)
#    — target-gb: dung lượng DB mong muốn; days: khoảng thời gian trải dữ liệu
#    — orders: số đơn hàng; customers: số khách hàng; batch: số bản ghi mỗi lần bulk insert
USE_SQLITE=1 python manage.py seed_bulk --target-gb 3 --days 180 --orders 30000 --customers 500 --batch 12000
# → Sinh hàng triệu ProductView + SearchLog để DB đạt ~3 GB, phục vụ biểu đồ phân tích có ý nghĩa
```

> Trên Windows, nên đặt `PYTHONUTF8=1 PYTHONIOENCODING=utf-8` trước lệnh để tránh lỗi mã hóa tiếng Việt trên console.

---

## ☁️ Hướng Dẫn Deploy Lên Render (Render.com)

Dự án đã được cấu hình sẵn file `render.yaml` chuẩn Blueprint:

1. Đăng ký tài khoản database PostgreSQL miễn phí tại [Neon.tech](https://neon.tech) và copy chuỗi kết nối (`DATABASE_URL`).
2. Truy cập [Dashboard Render](https://dashboard.render.com) → **New +** → **Blueprint**.
3. Chọn Git repository của bạn, Render sẽ tự động phát hiện cả 2 dịch vụ:
   - `phonestore-backend`: Chạy Docker Gunicorn với WhiteNoise phục vụ static file.
   - `phonestore-frontend`: Chạy Docker Nginx tự động kết nối qua Backend URL.
4. Dán chuỗi `DATABASE_URL` từ Neon vào biến môi trường được yêu cầu và nhấn **Apply**.
5. Xem thêm hướng dẫn chi tiết tại file [DEPLOY_RENDER.md](DEPLOY_RENDER.md).

---

## 🔑 Tài Khoản Demo Hệ Thống

| Vai trò | Email đăng nhập | Mật khẩu |
| :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@phonestore.com` | `admin123456` |
| **Khách hàng (User)** | `user@phonestore.com` | `user123456` |
