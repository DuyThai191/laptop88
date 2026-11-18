# Kế hoạch tích hợp thanh toán SePay (Sandbox)

> Thay thế VNPay (FR-08) bằng cổng thanh toán SePay, môi trường **Sandbox**.
> Tài liệu này dành cho cả người làm và AI agent (Antigravity). Đọc cùng `CLAUDE.md`.
> Nguồn: https://developer.sepay.vn/vi/cong-thanh-toan/bat-dau , `/IPN` , `/sandbox` , `/sdk/nodejs`

## 0. Phạm vi và nguyên tắc

- Phạm vi: từ lúc khách chọn thanh toán SePay ở bước đặt hàng đến khi đơn chuyển `CONFIRMED` nhờ IPN.
- Chỉ sửa module `payment`, phần đặt hàng liên quan, và các trang thanh toán ở frontend. **Không refactor module khác.**
- **Không sửa `V1__init.sql` đã chạy.** Mọi thay đổi DB đi qua migration mới (Flyway).
- Số tiền luôn lấy từ DB (`orders.total_amount`), không tin dữ liệu từ client.
- Không ghi secret vào code, log hoặc commit. Chỉ dùng biến môi trường.
- Mỗi task: một cuộc hội thoại agent, chế độ **Planning**, duyệt danh sách file rồi mới viết code, xem diff trước khi chấp nhận, một commit nhỏ sau mỗi task.
- Nhánh: `feature/sepay-payment`. Mở PR sau Task 4 (backend) và sau Task 5 (frontend).

## 1. Khác biệt so với VNPay

1. **Không chuyển hướng bằng URL.** Backend tạo bộ trường form kèm chữ ký HMAC-SHA256. Frontend phải **POST form** sang trang checkout của SePay.
2. **Không có SDK Java.** SePay có SDK PHP, Node.js, Python. Backend Spring Boot phải tự cài đặt phần ký.
3. **Hai secret khác nhau, không dùng lẫn:**

| Secret | Lấy ở đâu | Dùng để |
|---|---|---|
| Secret Key của đơn vị bán hàng (`spsk_test_...` ở Test mode) | Cổng thanh toán → Cấu hình → Thông tin đơn vị. **Chỉ hiển thị một lần khi tạo** | Ký form gửi tới `checkout/init`; Basic Auth khi gọi REST API (`merchant_id:secret_key`) |
| Secret Key của IPN | Cổng thanh toán → Cấu hình → IPN. Do mình tự đặt | Xác thực IPN SePay gửi về, qua header `X-Secret-Key` |

4. **IPN phải là HTTPS công khai** (không dùng `localhost`). Khi chạy máy cục bộ dùng ngrok / cloudflared. Endpoint phải trả HTTP **200** để SePay coi là đã nhận.

## 2. URL môi trường Sandbox

| Vai trò | URL |
|---|---|
| Checkout (POST form) | `https://pay-sandbox.sepay.vn/v1/checkout/init` |
| REST API tra cứu đơn / giao dịch | `https://pgapi-sandbox.sepay.vn` (Basic Auth) |

Production (chưa dùng): `https://pay.sepay.vn/v1/checkout/init`, `https://pgapi.sepay.vn`.
Sandbox và Production có bộ `MERCHANT ID` / `SECRET KEY` riêng.

## 3. Luồng thanh toán

1. Khách đặt hàng chọn SePay: `POST /api/orders` → đơn `PENDING` + một `payment_transactions` `PENDING`.
2. Frontend gọi `POST /api/payments/sepay/create { orderCode }`. Backend trả `{ checkoutUrl, fields }` (đã có `signature`).
3. Frontend tạo form ẩn, POST `fields` tới `checkoutUrl`. Khách thanh toán trên SePay.
4. SePay gọi **IPN** `POST /api/payments/sepay/ipn`. **IPN là nguồn sự thật duy nhất** để đổi trạng thái đơn.
5. SePay chuyển khách về `success_url` / `error_url` / `cancel_url` (trang frontend). Các trang này **chỉ hiển thị**, không đổi trạng thái.
6. IPN có thể đến trễ hơn lúc khách quay về, nên trang kết quả **polling** `GET /api/orders/{code}` đến khi đơn `CONFIRMED`.

## 4. Hợp đồng dữ liệu

### 4.1 Các trường form checkout (theo SDK Node `sepay-pg-node`)

`merchant`, `operation` (`PURCHASE`), `payment_method` (`BANK_TRANSFER` | `CARD` | `NAPAS_BANK_TRANSFER`), `order_invoice_number` (duy nhất), `order_amount`, `currency` (`VND`), `order_description`, `customer_id`, `success_url`, `error_url`, `cancel_url`, `custom_data`, `signature`.

- Số tiền gửi theo VND, **không nhân 100** như VNPay.
- **Thứ tự trường khi ký phải đúng như SePay.** Chuỗi ký chính xác và cách mã hóa `signature` phải lấy từ mã nguồn SDK (https://github.com/sepayvn/sepay-pg-node), không đoán.

### 4.2 Body IPN (rút gọn)

```json
{
  "timestamp": 1759134682,
  "notification_type": "ORDER_PAID",
  "order": {
    "order_id": "NQD-68DA43D73C1A5",
    "order_status": "CAPTURED",
    "order_currency": "VND",
    "order_amount": "100000.00",
    "order_invoice_number": "INV-1759134677"
  },
  "transaction": {
    "payment_method": "BANK_TRANSFER",
    "transaction_id": "68da43da2d9de",
    "transaction_status": "APPROVED",
    "transaction_amount": "100000",
    "transaction_date": "2025-09-29 15:31:22"
  }
}
```

`notification_type`: `ORDER_PAID` (thành công) hoặc `TRANSACTION_VOID` (hủy giao dịch). Header: `X-Secret-Key` (khi Auth Type = SECRET_KEY).

### 4.3 API nội bộ

| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/payments/sepay/create` | Đăng nhập | Body `{ orderCode }` → `{ checkoutUrl, fields }` |
| POST | `/api/payments/sepay/ipn` | Public (xác thực bằng `X-Secret-Key`) | Nhận IPN từ SePay |
| GET | `/api/orders/{code}` | Đăng nhập, chủ đơn | Dùng cho polling ở trang kết quả |

### 4.4 Biến môi trường (không commit)

```
SEPAY_ENV=sandbox
SEPAY_MERCHANT_ID=
SEPAY_SECRET_KEY=
SEPAY_IPN_SECRET=
SEPAY_CHECKOUT_URL=https://pay-sandbox.sepay.vn/v1/checkout/init
FRONTEND_BASE_URL=http://localhost:3000
```

## 5. Các task

### Task 0. Cập nhật tài liệu (làm tay, không cần agent)

- [ ] Sửa `CLAUDE.md`: FR-08 → SePay; mục 7.8 và 8.2: thay endpoint VNPay bằng `create` và `ipn` ở mục 4.3; ghi chú cột `invoice_number` ở mục 6.
- [ ] Thêm các biến môi trường mục 4.4 vào `.env.example` (không có giá trị thật).
- [ ] Báo người còn lại trong nhóm: bạn đang sửa module `payment` và trang thanh toán.

### Task 1. Migration DB

```text
Tuân theo CLAUDE.md mục 6 và 14, và PAYMENT_SEPAY_PLAN.md.
Tạo migration mới (kiểm tra số V tiếp theo, vd V3__sepay_payment.sql):
1. INSERT dòng SEPAY vào bảng payment_methods.
2. Thêm cột payment_transactions.invoice_number VARCHAR(50) UNIQUE: mã order_invoice_number
   gửi sang SePay, mỗi lần thanh toán một mã (vd "<orderCode>-<id giao dịch>") để thanh toán lại không trùng.
Cập nhật entity PaymentTransaction. Không sửa V1. Lập kế hoạch trước, chưa viết code.
```

**Nghiệm thu:** app khởi động, Flyway chạy sạch trên DB trống.

### Task 2. Cấu hình và tiện ích ký

```text
Tạo SepayProperties đọc các biến SEPAY_* và FRONTEND_BASE_URL từ môi trường (không hardcode).
Tạo SepaySigner tính chữ ký HMAC-SHA256 cho các trường form theo ĐÚNG thứ tự và cách mã hóa của SePay.
Đọc tài liệu developer.sepay.vn/vi/cong-thanh-toan/bat-dau và mã nguồn SDK sepay-pg-node
để lấy chính xác chuỗi cần ký. Chưa viết controller.
```

**Nghiệm thu bắt buộc:** chạy SDK Node với bộ dữ liệu cố định để lấy `signature` mẫu. Viết unit test Java: cùng dữ liệu phải ra **đúng chữ ký đó**. Chưa khớp thì chưa làm Task 3.

### Task 3. Tạo form thanh toán (`create`)

```text
Thêm PaymentController.createSepay: POST /api/payments/sepay/create, cần đăng nhập, body { orderCode }.
- Chỉ chủ đơn được thanh toán; đơn phải PENDING.
- Lấy số tiền từ orders.total_amount trong DB, không nhận từ client.
- Tạo payment_transactions PENDING mới với invoice_number duy nhất.
- Ký bằng SepaySigner; trả { checkoutUrl, fields }.
- success_url / error_url / cancel_url trỏ về frontend:
  ${FRONTEND_BASE_URL}/thanh-toan/ket-qua?code=<orderCode>&status=success|error|cancel
Response theo CLAUDE.md mục 8.1. Test: đơn người khác → 403; đơn đã CONFIRMED → 409.
```

### Task 4. Nhận IPN

```text
Thêm POST /api/payments/sepay/ipn, public (permitAll, miễn CSRF riêng cho path này).
1. So sánh header X-Secret-Key với SEPAY_IPN_SECRET bằng so sánh thời gian hằng; sai → 401.
2. notification_type = ORDER_PAID và transaction_status = APPROVED:
   - tìm payment_transactions theo order.order_invoice_number;
   - đối chiếu order.order_amount (chuỗi như "100000.00", parse BigDecimal) với orders.total_amount;
   - IDEMPOTENT: giao dịch đã SUCCESS thì chỉ trả 200, không xử lý lại;
   - ngược lại: giao dịch → SUCCESS, lưu transaction.transaction_id vào external_txn_id và paid_at, đơn → CONFIRMED.
3. TRANSACTION_VOID: ghi log; đánh dấu FAILED nếu giao dịch chưa SUCCESS.
4. Trả HTTP 200 khi đã tiếp nhận hợp lệ (kể cả bỏ qua do trùng). Không lộ lỗi nội bộ trong response.
Sai số tiền: KHÔNG đổi trạng thái đơn, chỉ log cảnh báo.
Test: sai secret, sai số tiền, gọi lặp 2 lần, không tìm thấy invoice.
```

**Mở PR backend sau task này.**

### Task 5. Frontend

```text
Làm phần thanh toán SePay ở frontend/ (Next.js, TanStack Query, theo CLAUDE.md mục 4.2 và 10).
1. Trang /thanh-toan: thêm lựa chọn SePay cạnh COD.
2. Sau POST /api/orders, nếu chọn SePay: gọi POST /api/payments/sepay/create, rồi tạo
   <form method="POST" action={checkoutUrl}> với input ẩn từ fields và tự submit.
3. Trang /thanh-toan/ket-qua?code=&status=:
   - status=success: polling GET /api/orders/{code} mỗi 2 giây, tối đa ~30 giây, đến khi CONFIRMED;
     quá hạn thì báo "đang xác nhận, vui lòng xem lại ở trang đơn hàng".
   - status=error hoặc cancel: có nút "Thanh toán lại".
   - KHÔNG dùng tham số status trên URL để kết luận đã thanh toán.
```

**Mở PR frontend sau task này.**

### Task 6. Kiểm thử trọn vẹn trên Sandbox

1. Đăng ký my.sepay.vn → Cổng thanh toán → Bắt đầu ngay → chọn **Sandbox** → Bắt đầu hướng dẫn tích hợp. **Lưu ngay `MERCHANT ID` và `SECRET KEY`** vào `.env` (key chỉ hiện một lần).
2. Chạy backend, mở tunnel (`ngrok http 8080` hoặc cloudflared).
3. Cổng thanh toán → Cấu hình → IPN: dán `https://<tunnel>/api/payments/sepay/ipn`, Auth Type = SECRET_KEY, đặt giá trị trùng `SEPAY_IPN_SECRET`. Lưu.
4. Chạy kịch bản: đăng nhập → thêm giỏ → đặt hàng SePay → thanh toán trên trang sandbox → xem log nhận IPN → đơn `CONFIRMED`, `payment_transactions` `SUCCESS`.
5. Thử thêm:
   - [ ] Hủy giữa chừng (`cancel_url`)
   - [ ] Thanh toán lỗi (`error_url`)
   - [ ] Mở lại trang kết quả nhiều lần
   - [ ] Thanh toán lại cùng một đơn (invoice mới, không trùng)
   - [ ] `curl` gọi IPN với secret sai → 401
   - [ ] `curl` gọi IPN hợp lệ hai lần → lần hai vẫn 200, không đổi dữ liệu

## 6. Lỗi thường gặp

| Triệu chứng | Nguyên nhân hay gặp |
|---|---|
| SePay báo chữ ký không hợp lệ | Sai thứ tự trường khi ký, thiếu/thừa trường, dùng nhầm Secret của IPN thay vì Secret của đơn vị bán hàng |
| Form bị từ chối sau một thời gian | Secret Key đơn vị bán hàng đã bị tạo lại; key cũ hết hiệu lực ngay |
| IPN không về | URL không phải HTTPS công khai, tunnel đã tắt/đổi URL, endpoint không trả 200 |
| IPN về nhưng 401 | `X-Secret-Key` khác `SEPAY_IPN_SECRET`; chưa chọn Auth Type = SECRET_KEY |
| Khách quay về nhưng đơn chưa `CONFIRMED` | IPN đến trễ; trang kết quả cần polling |
| Thanh toán lại bị trùng mã | Dùng lại `order_invoice_number` cũ |

## 7. Việc để sau (không làm trong đợt này)

- Tự hủy đơn SePay chưa thanh toán sau một khoảng thời gian và hoàn tồn kho (`@Scheduled`, FR-14).
- Đối soát bằng REST API `pgapi-sandbox.sepay.vn` khi IPN thất lạc (Basic Auth `merchant_id:secret_key`).
- Chuyển Production: đổi checkout URL, `MERCHANT ID` / `SECRET KEY`, IPN URL, các callback URL.

## 8. Điểm chưa xác nhận

- Chuỗi ký và mã hóa `signature` chính xác: xác nhận bằng mã nguồn SDK ở Task 2.
- Hành vi chi tiết của `TRANSACTION_VOID` với thanh toán QR: kiểm tra khi test sandbox.
