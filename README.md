# Laptop88 - Hệ Thống Bán Lẻ Laptop & Chatbot AI

<<<<<<< HEAD
Dự án website thương mại điện tử **Laptop88** theo kiến trúc **Hướng  (Modular Monolith)**, thiết kế giao diện bán lẻ chuẩn 100% theo bản vẽ wireframe thực tế của Laptop88 và quy ước trong `CLAUDE.md`.
=======
Dự án website thương mại điện tử **Laptop88** theo kiến trúc **Hướng 1.5 (Modular Monolith)**, thiết kế giao diện bán lẻ chuẩn 100% theo bản vẽ wireframe thực tế của Laptop88 `.
>>>>>>> 25d74c7845ec5bf9cd8d6ce90b717842fb68752e

---

## 1. Cấu trúc dự án

```
laptop88/
├── backend/            # Spring Boot 3.4+ Modular Monolith (Java 21, MySQL, Flyway, JWT, VNPay)
├── frontend/           # Next.js 15 (App Router, TypeScript, Tailwind CSS, Lucide icons, Zustand)
├── chatbot/            # FastAPI (Python 3.12, Gemini SDK, Tool-calling, RAG chính sách bán lẻ)
├── docker-compose.yml  # MySQL 8 (:3307), PostgreSQL 16 + pgvector (:5432), Redis 7 (:6379)
├── .env / .env.example # Biến môi trường hệ thống
└── CLAUDE.md           # Đặc tả kiến trúc và quy ước code
```

---

## 2. Các quy chuẩn giao diện 
- **Bố cục:** Bám sát chính xác từng phần của 2 bản vẽ wireframe:
  - **Topbar:** Khẩu hiệu hệ thống & các liên kết dịch vụ (Tin tức, Tra cứu bảo hành, Đặt lịch sửa chữa, Hệ thống cửa hàng).
  - **Header:** Logo Laptop88, thanh tìm kiếm thông minh, Hotline `024.7106.9999`, Giỏ hàng, nút Đăng nhập / Đăng ký.
  - **Subnav:** Dropdown danh mục sản phẩm + các liên kết nhanh (Laptop mới, Gaming, Build PC, Phụ kiện, Tin tức công nghệ, Hỗ trợ mua hàng).
  - **Hero Grid (3 cột):** Menu cây danh mục dọc (trái) + Banner khuyến mãi "Back to school" (giữa) + 2 thẻ ưu đãi Lenovo LOQ & Build PC (phải).
  - **Khối nhu cầu:** "Bạn cần laptop cho việc gì?" với 4 thẻ pill (Sinh viên - văn phòng, Gaming, Đồ họa, Mỏng nhẹ).
  - **Sản phẩm hot:** Bộ lọc tab (Tất cả, Laptop văn phòng, Laptop Gaming, Laptop AI) + 4 thẻ sản phẩm bán chạy với cấu hình 3 dòng chi tiết, giá gạch ngang, giá bán thực tế, nút "Xem chi tiết →" và "+ So sánh".
  - **Laptop sinh viên - văn phòng:** Lọc theo mức giá (Dưới 15tr, 15-20tr, Trên 20tr).
  - **Thêm lựa chọn theo nhu cầu:** 2 thẻ lớn (Laptop đồ họa & Laptop mỏng nhẹ).
  - **PC & phụ kiện máy tính:** 4 sản phẩm đại diện (PC88, Chuột S88, Honeywell, Camera Ezviz).
  - **Laptop88 đồng hành cùng bạn:** 3 thẻ dịch vụ (Tra cứu bảo hành, Đặt lịch sửa chữa, Tư vấn qua hotline).
  - **Tin tức & góc tư vấn:** 3 bài viết cẩm nang công nghệ.
  - **Ghé Laptop88 tại Hà Nội:** 4 cơ sở (125 Trần Đại Nghĩa, 87 Nguyễn Văn Lộc, 34 Hồ Tùng Mậu, 63 Thái Hà).
  - **Footer:** 4 cột nội dung chi tiết + thanh bản quyền.
  - **Chatbot Widget:** Nút tròn nổi góc phải, mở hộp thoại tư vấn viên AI trực tiếp.
- **Phong cách trực quan:** Không dùng gradient tím-xanh, không bóng mờ glassmorphism, không icon emoji (toàn bộ dùng `lucide-react` đồng nhất), bo góc nhất quán `rounded-md` (6px), hiệu ứng hover nhanh 150ms.

---

## 3. Hướng dẫn khởi chạy

### Bước 1: Khởi động cơ sở dữ liệu (Docker)
Đảm bảo Docker Desktop đang chạy, sau đó mở terminal tại thư mục gốc `e:\laptop88`:
```powershell
docker compose up -d
```
> **Lưu ý Port:** 
> - MySQL được map ra cổng host `3307` (tránh xung đột nếu máy bạn đã cài MySQL ở cổng 3306).
> - PostgreSQL + pgvector chạy cổng `5432`.
> - Redis chạy cổng `6379`.

### Bước 2: Khởi động Frontend (Next.js)
```powershell
cd frontend
npm run dev
```
Truy cập giao diện tại: **http://localhost:3000**

### Bước 3: Khởi động Chatbot AI (FastAPI)
```powershell
cd chatbot
pip install -r requirements.txt
uvicorn app.main:app --port 8000 --reload
```
API docs tại: **http://localhost:8000/docs**

### Bước 4: Khởi động Backend (Spring Boot)
Mở thư mục `backend/` bằng IntelliJ IDEA, Eclipse hoặc VS Code và chạy `Laptop88Application.java`, hoặc qua terminal:
```powershell
cd backend
mvn spring-boot:run
```
Flyway sẽ tự động chạy migration `V1__init.sql` và seed dữ liệu catalog từ `V2__seed.sql`.
Swagger OpenAPI: **http://localhost:8080/swagger-ui/index.html**

---

## 4. Chatbot AI
Theo yêu cầu thiết kế của đồ án:
- Chatbot đóng vai trò là **Tư vấn viên bán lẻ Laptop88**.
- Bỏ các chức năng phụ thuộc đăng nhập (không tra đơn, không giỏ hàng trong chat).
- Năng lực chính:
  1. Tư vấn chọn máy theo ngân sách, mục đích học tập, đồ họa, gaming (`search_products`).
  2. Kiểm tra thông số, giá bán và tồn kho thực tế (`get_product`).
  3. Giải đáp chính sách bảo hành, đổi trả 15 ngày, dịch vụ bảo dưỡng vệ sinh máy trọn đời (`search_policy`).
- Toàn bộ hội thoại và vector tri thức được lưu trữ độc lập tại **PostgreSQL (pgvector)**, không ảnh hưởng đến schema 15 bảng chuẩn của MySQL.
