# Laptop88 - Hệ thống thương mại điện tử bán lẻ laptop

## 1. Giới thiệu dự án

Laptop88 là website thương mại điện tử bán lẻ laptop, PC và phụ kiện máy tính. Hệ thống gồm ba thành phần chạy độc lập và dùng chung một cơ sở dữ liệu MySQL:

- **Backend** (Spring Boot): cung cấp REST API cho toàn bộ nghiệp vụ: sản phẩm, giỏ hàng, đơn hàng, khuyến mãi, thanh toán, xác thực.
- **Frontend** (Next.js): giao diện cửa hàng cho khách hàng và trang quản trị cho admin.
- **Chatbot** (FastAPI): service tư vấn sản phẩm và giải đáp chính sách, hiển thị dưới dạng widget chat trên website.

### Tính năng chính

**Khách hàng**
- Xem danh sách sản phẩm, lọc theo danh mục, hãng, khoảng giá; tìm kiếm theo tên.
- Xem chi tiết sản phẩm: hình ảnh, màu sắc, thông số kỹ thuật, giá khuyến mãi, tồn kho.
- So sánh nhiều sản phẩm theo thông số (trang `/so-sanh`).
- Đăng ký, đăng nhập bằng email và mật khẩu (xác thực JWT).
- Giỏ hàng: thêm, sửa số lượng, xóa sản phẩm, kiểm tra tồn kho trước khi đặt.
- Đặt hàng với giá khuyến mãi tự động áp dụng theo từng sản phẩm đang có chương trình giảm giá.
- Thanh toán khi nhận hàng (COD) hoặc chuyển khoản quét mã QR qua SePay (môi trường sandbox).
- Tra cứu đơn hàng của mình theo trạng thái, xem chi tiết và hủy đơn (trang `/don-hang`).

**Quản trị viên** (trang `/admin`, yêu cầu tài khoản có quyền `ADMIN`)
- Quản lý danh mục cha/con.
- Quản lý sản phẩm: thêm, sửa, xóa, cập nhật tồn kho và trạng thái kinh doanh.
- Quản lý đơn hàng: xem chi tiết, cập nhật trạng thái, xóa đơn.
- Quản lý chương trình khuyến mãi.
- Quản lý người dùng: khóa / mở khóa tài khoản.
- Thống kê doanh thu, xuất báo cáo ra file CSV.

**Chatbot tư vấn**
- Sử dụng Google Gemini kết hợp **Function Calling (Tool Calling)** với 3 công cụ (`search_products`, `get_product_detail`, `get_policy`) để truy xuất dữ liệu thật từ Backend và tài liệu chính sách, không tự bịa sản phẩm hay thông số.
- Hỗ trợ ngữ cảnh hội thoại nhiều lượt (gửi kèm tối đa 5 tin nhắn gần nhất cho cả khách vãng lai lẫn khách đã đăng nhập), lọc cộng dồn theo hãng/tầm giá/nhu cầu/cấu hình và hiển thị thẻ sản phẩm kèm ảnh, giá và liên kết chi tiết.
- Trả lời câu hỏi về bảo hành, đổi trả, sửa chữa dựa trên 3 tài liệu Markdown trong `chatbot/app/knowledge/` (Tool-based RAG).
- Hiển thị thông báo thân thiện khi dịch vụ AI bận, quá thời gian chờ hoặc tạm đạt giới hạn lượt xử lý trong phút (kèm thời gian chờ ước tính).
- Lưu lịch sử hội thoại cho tài khoản đã đăng nhập vào MySQL (bảng `CuocHoiThoai`, `TinNhan`).
- Không xử lý các yêu cầu thao tác tài khoản hoặc tra cứu đơn hàng (điều hướng khách sang trang `/don-hang` hoặc hotline `024.7106.9999`).

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ | Phiên bản |
|---|---|---|
| Backend | Java | 21 |
| | Spring Boot (Web, Data JPA, Security, Validation) | 3.4.2 |
| | JJWT (tạo và xác thực JWT) | 0.12.6 |
| | MySQL Connector/J, Maven | theo Spring Boot |
| Frontend | Next.js (App Router) | 15.1 |
| | React | 19 |
| | TypeScript | 5.7 |
| | Tailwind CSS | 3.4 |
| | Zustand (quản lý state), lucide-react (icon) | 5.0 / 0.475 |
| Chatbot | Python, FastAPI, Uvicorn | FastAPI >= 0.115, Uvicorn >= 0.32 |
| | SQLAlchemy, mysql-connector-python | >= 2.0.36 / >= 9.1.0 |
| | httpx (gọi API backend), python-dotenv | >= 0.28 / >= 1.0.1 |
| | Google Gemini SDK (`google-generativeai`) | >= 0.8.3 |
| Cơ sở dữ liệu | MySQL (chạy bằng Docker, charset `utf8mb4`) | 8.0 |
| Cổng thanh toán | SePay Sandbox (thanh toán QR, nhận kết quả qua IPN) | - |

> Backend vẫn còn mã nguồn tích hợp VNPay Sandbox (`VnPayService`, endpoint `/api/payments/vnpay/*`), nhưng trang thanh toán hiện chỉ cho chọn COD và SePay.

## 3. Cấu trúc thư mục

```
laptop88/
├── backend/                     # REST API - Spring Boot
│   ├── pom.xml
│   └── src/main/
│       ├── java/vn/laptop88/
│       │   ├── auth/            # Đăng ký, đăng nhập, khởi tạo tài khoản mẫu
│       │   ├── security/        # Cấu hình Spring Security, bộ lọc JWT
│       │   ├── user/            # Thông tin cá nhân, quản lý người dùng
│       │   ├── catalog/         # Danh mục, sản phẩm, so sánh sản phẩm
│       │   ├── cart/            # Giỏ hàng
│       │   ├── order/           # Đơn hàng, thống kê doanh thu
│       │   ├── promotion/       # Khuyến mãi
│       │   ├── payment/         # SePay, VNPay, giao dịch, job hết hạn thanh toán
│       │   └── common/          # Xử lý lỗi, định dạng response dùng chung
│       └── resources/
│           └── application.yml  # Cấu hình kết nối DB, JWT, SePay
├── frontend/                    # Giao diện - Next.js
│   ├── package.json
│   ├── next.config.ts           # Proxy /api/chat -> :8000, /api -> :8080
│   ├── public/                  # Ảnh tĩnh
│   └── src/
│       ├── app/                 # Các trang (App Router)
│       │   ├── laptop/          # Danh sách và chi tiết sản phẩm ([slug])
│       │   ├── so-sanh/         # So sánh sản phẩm
│       │   ├── gio-hang/        # Giỏ hàng
│       │   ├── thanh-toan/      # Đặt hàng, trang kết quả thanh toán
│       │   ├── don-hang/        # Đơn hàng của tôi
│       │   ├── dang-nhap/, dang-ky/
│       │   └── admin/           # Trang quản trị
│       ├── components/          # layout, home, product, payment, chat
│       ├── lib/                 # api-client, cấu hình, hàm tiện ích
│       └── types/
├── chatbot/                     # Service chatbot - FastAPI
│   ├── requirements.txt
│   └── app/
│       ├── main.py              # Khai báo các API /api/chat/*
│       ├── chat_service.py      # Xử lý hội thoại, gọi backend và Gemini
│       ├── db.py                # Kết nối MySQL, model lịch sử chat
│       ├── core/config.py       # Đọc biến môi trường
│       └── knowledge/           # Tài liệu chính sách (bảo hành, đổi trả, sửa chữa)
├── scripts/
│   └── generate_images.py       # Script hỗ trợ tạo ảnh sản phẩm
├── docker-compose.yml           # Khởi tạo container MySQL
├── .env.example                 # Mẫu biến môi trường
└── laptop88_database_erd_vietnamese.sql   # Schema + dữ liệu mẫu
```

### Cơ sở dữ liệu

File `laptop88_database_erd_vietnamese.sql` tạo database `laptop88_db` gồm 17 bảng và dữ liệu mẫu:

| Nhóm | Bảng |
|---|---|
| Người dùng | `NguoiDung` |
| Sản phẩm | `DanhMucCha`, `DanhMucCon`, `SanPham`, `ThongSoKyThuat`, `Anh`, `MauSac` |
| Giỏ hàng | `GioHang`, `ChiTietGH` |
| Đơn hàng | `DonHang`, `ChiTietDH` |
| Khuyến mãi | `KhuyenMai`, `ChiTietKM` |
| Thanh toán | `PhuongThucTT`, `GiaoDichThanhToan` |
| Chatbot | `CuocHoiThoai`, `TinNhan` |

## 4. Yêu cầu môi trường

Cần cài sẵn trên máy:

| Phần mềm | Phiên bản | Ghi chú |
|---|---|---|
| Docker Desktop | bản mới | Dùng để chạy MySQL 8.0 |
| JDK | 21 | Kiểm tra: `java -version` |
| Maven | 3.9 trở lên | Kiểm tra: `mvn -v`. Có thể bỏ qua nếu chạy backend bằng IntelliJ IDEA |
| Node.js | 18.18 trở lên (khuyến nghị 20 LTS) | Kiểm tra: `node -v` |
| Python | 3.10 trở lên | Kiểm tra: `python --version` |

Các lệnh trong tài liệu viết cho PowerShell trên Windows, chạy từ thư mục gốc của dự án.

## 5. Hướng dẫn cài đặt và khởi chạy

Thứ tự khởi chạy: MySQL → Backend → Chatbot → Frontend. Mỗi service chạy trong một cửa sổ terminal riêng.

### Bước 1: Cấu hình biến môi trường

```powershell
copy .env.example .env
```

Mở file `.env` và điền các biến sau:

| Biến | Bắt buộc | Mô tả |
|---|---|---|
| `GEMINI_API_KEY` | Không | API key Google Gemini, lấy tại Google AI Studio. Thiếu key thì chatbot chỉ trả lời ở mức cơ bản |
| `SEPAY_MERCHANT_ID` | Có (nếu dùng SePay) | Mã merchant trên SePay Sandbox |
| `SEPAY_SECRET_KEY` | Có | Khóa bí mật dùng để ký yêu cầu tạo thanh toán. Backend không khởi động được nếu thiếu biến này |
| `SEPAY_IPN_SECRET` | Có | Khóa xác thực IPN SePay gửi về. Backend không khởi động được nếu thiếu biến này |
| `SEPAY_CHECKOUT_URL` | Không | Mặc định là `https://pay-sandbox.sepay.vn/v1/checkout/init` |
| `FRONTEND_BASE_URL` | Không | Địa chỉ frontend để SePay chuyển hướng về, mặc định `http://localhost:3000` |
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | Không | Đã khớp với `docker-compose.yml` (`localhost:3307`, `laptop88_db`, `laptop88_user` / `laptop88_db_pass`) |
| `JWT_SECRET`, `JWT_EXPIRATION_MS` | Không | Khóa ký JWT và thời gian hết hạn token (mặc định 24 giờ) |

Nếu chưa có tài khoản SePay mà chỉ muốn chạy thử với COD, có thể đặt giá trị tạm bất kỳ cho `SEPAY_SECRET_KEY` và `SEPAY_IPN_SECRET` để backend khởi động được.

### Bước 2: Khởi chạy MySQL và import dữ liệu

```powershell
docker compose up -d mysql
```

Container `laptop88_mysql` chạy MySQL 8.0, mở cổng `3307` trên máy (ánh xạ vào cổng 3306 trong container).

**Import tự động:** file `laptop88_database_erd_vietnamese.sql` được mount vào `/docker-entrypoint-initdb.d/`, nên ở lần khởi tạo container đầu tiên MySQL sẽ tự tạo database và nạp dữ liệu. Đợi khoảng 20-30 giây rồi kiểm tra:

```powershell
docker ps                       # cột STATUS hiển thị (healthy)
docker exec laptop88_mysql mysql -ulaptop88_user -plaptop88_db_pass -e "USE laptop88_db; SHOW TABLES;"
```

**Import thủ công:** script khởi tạo chỉ chạy khi volume dữ liệu còn trống. Nếu trước đó đã từng chạy container (volume `mysql_data` đã tồn tại) hoặc muốn nạp lại dữ liệu mẫu, dùng một trong hai cách:

```powershell
# Cách 1: nạp lại file SQL vào container đang chạy
Get-Content laptop88_database_erd_vietnamese.sql -Encoding UTF8 | docker exec -i laptop88_mysql mysql -uroot -prootpassword --default-character-set=utf8mb4

# Cách 2: xóa volume và khởi tạo lại từ đầu (mất toàn bộ dữ liệu cũ)
docker compose down -v
docker compose up -d mysql
```

Có thể dùng MySQL Workbench hoặc DBeaver để xem dữ liệu: host `localhost`, port `3307`, user `laptop88_user`, mật khẩu `laptop88_db_pass` (hoặc `root` / `rootpassword`).

### Bước 3: Chạy Backend (Spring Boot, cổng 8080)

Backend đọc cấu hình từ biến môi trường của hệ thống (Spring Boot không tự đọc file `.env`). Các biến DB và JWT đều có giá trị mặc định trong `application.yml`, nhưng `SEPAY_SECRET_KEY` và `SEPAY_IPN_SECRET` thì bắt buộc phải khai báo.

**Cách 1 - IntelliJ IDEA:** mở thư mục `backend/`, vào *Run > Edit Configurations* của class `Laptop88Application`, thêm các biến môi trường từ file `.env` (hoặc cài plugin EnvFile và trỏ tới file `.env`), sau đó chạy.

**Cách 2 - Terminal:** nạp biến từ `.env` vào phiên PowerShell hiện tại rồi chạy Maven:

```powershell
Get-Content .env | Where-Object { $_ -match '^\s*[^#].*=' } | ForEach-Object {
    $name, $value = $_ -split '=', 2
    Set-Item -Path "Env:$($name.Trim())" -Value $value.Trim()
}
cd backend
mvn spring-boot:run
```

Khi khởi động, backend tự đảm bảo các tài khoản mẫu có mật khẩu `12345678` (class `AdminInitializer`) và bật job kiểm tra giao dịch hết hạn. Backend chạy tại http://localhost:8080; thử truy cập http://localhost:8080/api/products để kiểm tra.

### Bước 4: Chạy Chatbot (FastAPI, cổng 8000)

Chatbot ưu tiên đọc file `chatbot/.env`, nếu không có sẽ đọc file `.env` ở thư mục gốc dự án.

```powershell
cd chatbot
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

Kiểm tra: http://localhost:8000/api/chat/health

Các API của chatbot:

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/chat/messages` | Gửi tin nhắn và nhận câu trả lời |
| POST | `/api/chat/new` | Tạo cuộc hội thoại mới |
| GET | `/api/chat/history` | Lấy lịch sử tin nhắn của một cuộc hội thoại |
| GET | `/api/chat/conversations` | Danh sách cuộc hội thoại |
| GET | `/api/chat/health` | Kiểm tra trạng thái service |

### Bước 5: Chạy Frontend (Next.js, cổng 3000)

```powershell
cd frontend
npm install
npm run dev
```

Truy cập http://localhost:3000. Frontend không gọi trực tiếp backend mà đi qua proxy cấu hình trong `next.config.ts`: các request `/api/chat/*` được chuyển tới chatbot (cổng 8000), các request `/api/*` còn lại chuyển tới backend (cổng 8080). Vì vậy cần chạy backend và chatbot trước.

### Thanh toán SePay và cấu hình ngrok

Luồng thanh toán SePay:

1. Khách chọn SePay ở trang thanh toán và đặt hàng; frontend gọi `POST /api/payments/sepay/create`.
2. Backend tạo bản ghi `GiaoDichThanhToan`, ký dữ liệu bằng `SEPAY_SECRET_KEY` và trả về thông tin để chuyển hướng sang trang thanh toán QR của SePay.
3. Sau khi khách thanh toán, SePay gửi IPN về `POST /api/payments/sepay/ipn`; backend xác thực bằng `SEPAY_IPN_SECRET` và cập nhật trạng thái giao dịch, đơn hàng.
4. SePay chuyển khách về `/thanh-toan/ket-qua`, trang này gọi `POST /api/payments/sepay/status` để hiển thị kết quả.

Job `PaymentExpirationScheduler` chạy mỗi phút: giao dịch trực tuyến chờ quá 15 phút chuyển sang `EXPIRED`; đơn thanh toán trực tuyến quá 24 giờ chưa có giao dịch thành công sẽ bị hủy và hoàn lại tồn kho.

**Nhận IPN khi chạy trên localhost:** SePay không thể gọi vào `localhost`, nên cần mở tunnel công khai cho backend bằng ngrok:

```powershell
ngrok config add-authtoken <token_cua_ban>   # chỉ cần làm một lần
ngrok http 8080
```

Lấy địa chỉ HTTPS ngrok cấp (ví dụ `https://abcd-1234.ngrok-free.app`) và khai báo URL IPN trong trang quản lý SePay Sandbox:

```
https://abcd-1234.ngrok-free.app/api/payments/sepay/ipn
```

Với tài khoản ngrok miễn phí, địa chỉ thay đổi sau mỗi lần chạy lại nên phải cập nhật lại URL IPN trên SePay.

## 6. Tài khoản dùng thử

Dữ liệu mẫu trong file SQL có sẵn các tài khoản sau. Mật khẩu được đặt về `12345678` mỗi khi backend khởi động:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Quản trị viên | `admin@laptop88.vn` | `12345678` |
| Khách hàng | `khachhang@gmail.com` | `12345678` |

Trang đăng nhập có sẵn nút điền nhanh cho hai tài khoản này. Sau khi đăng nhập bằng tài khoản admin, truy cập http://localhost:3000/admin để vào trang quản trị.

## 7. Các cổng dịch vụ và xử lý lỗi thường gặp

### Cổng dịch vụ

| Service | URL | Cổng |
|---|---|---|
| Frontend (Next.js) | http://localhost:3000 | 3000 |
| Backend (Spring Boot) | http://localhost:8080 | 8080 |
| Chatbot (FastAPI) | http://localhost:8000/api/chat/health | 8000 |
| MySQL (Docker) | `localhost:3307` | 3307 |

### Xử lý lỗi thường gặp

**Trùng cổng MySQL 3307 hoặc container không khởi động được**
- Kiểm tra tiến trình đang dùng cổng: `netstat -ano | findstr :3307`.
- Nếu máy đã có MySQL khác chiếm cổng, tắt service đó hoặc đổi ánh xạ cổng trong `docker-compose.yml` (ví dụ `"3308:3306"`) và sửa `MYSQL_PORT` trong `.env` cho khớp.
- Xem log container: `docker logs laptop88_mysql`.

**Backend báo lỗi kết nối database hoặc không thấy bảng**
- Đảm bảo container MySQL đã ở trạng thái `healthy` trước khi chạy backend.
- Nếu database trống (do volume cũ), import thủ công theo hướng dẫn ở Bước 2.

**Backend báo `Could not resolve placeholder 'SEPAY_SECRET_KEY'`**
- Chưa khai báo biến môi trường cho backend. Xem lại Bước 3; có thể đặt giá trị tạm nếu chưa dùng SePay.

**Chatbot báo `ModuleNotFoundError`**
- Kiểm tra đã kích hoạt môi trường ảo (`.venv\Scripts\activate`) trước khi chạy.
- Cài lại thư viện: `pip install -r requirements.txt`.
- Nên chạy bằng `python -m uvicorn` thay vì `uvicorn` để chắc chắn dùng đúng Python của môi trường ảo.

**Chatbot chỉ trả lời ngắn, không giống AI**
- Chưa điền `GEMINI_API_KEY` trong `.env`, key không hợp lệ hoặc chưa cài `google-generativeai`. Chatbot vẫn hoạt động nhưng chỉ trả lời dựa trên dữ liệu sản phẩm và tài liệu chính sách. Sau khi sửa `.env` cần khởi động lại chatbot.

**Frontend báo lỗi 500 hoặc không tải được sản phẩm**
- Backend (8080) hoặc chatbot (8000) chưa chạy. Proxy của Next.js chỉ chuyển tiếp request, không tự khởi động các service này.
