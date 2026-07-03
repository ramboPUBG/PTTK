# 📚 Fashion shop - Nền Tảng Mua Bán Fashion Shop

Chào mừng bạn đến với **Fashion shop**, một nền tảng thương mại điện tử chuyên biệt dành cho việc mua bán và trao đổi fashion shop. Hệ thống kết nối những người yêu sách, giúp họ dễ dàng tìm kiếm những cuốn sách hiếm, thanh lý sách không còn nhu cầu sử dụng và chia sẻ tri thức với cộng đồng.

---

## 🛠 Cấu Trúc Dự Án

Dự án được chia làm 2 phần độc lập (Monorepo):
- **`backend`**: Xây dựng bằng NestJS, sử dụng MongoDB làm cơ sở dữ liệu.
- **`frontend`**: Xây dựng bằng Next.js (App Router), Tailwind CSS cho giao diện.

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### 1. Yêu cầu hệ thống
- Node.js (phiên bản 18+).
- Cơ sở dữ liệu MongoDB (có thể dùng MongoDB Atlas hoặc Local).

### 2. Khởi chạy Backend (NestJS)
Mở terminal và thực hiện các lệnh sau:
```bash
cd backend
npm install
```

**Cấu hình biến môi trường (`.env`):**
Mở thư mục `backend`, tạo hoặc chỉnh sửa file `.env` với các cấu hình tương tự như sau:
```env
PORT=3001
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/sachcu
JWT_ACCESS_SECRET=your-secret-key
CLIENT_URL=http://localhost:3000
```
*(Nếu bạn muốn test tính năng upload ảnh thì hãy cấu hình thêm `CLOUDINARY_API_KEY`, nếu không hệ thống sẽ tự lưu trữ ảnh tại thư mục `uploads/` trên máy).*

**Khởi chạy Server:**
```bash
npm run start:dev
```
Backend sẽ chạy tại: `http://localhost:3001`

### 3. Khởi chạy Frontend (Next.js)
Mở một terminal mới và thực hiện:
```bash
cd frontend
npm install
```

**Cấu hình biến môi trường (`.env`):**
Tạo hoặc chỉnh sửa file `.env` hoặc `.env.local` ở thư mục `frontend`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

**Khởi chạy Giao diện:**
```bash
npm run dev
```
Frontend sẽ chạy tại: `http://localhost:3000`

---

## 📖 Hướng Dẫn Sử Dụng Theo Vai Trò

Hệ thống được thiết kế với 3 vai trò chính: **Người Mua**, **Người Bán**, và **Quản Trị Viên (Admin)**.

### 👤 1. Dành cho Khách Hàng / Người Mua
- **Đăng ký & Đăng nhập**: Tạo tài khoản mới bằng Email/Mật khẩu hoặc Đăng nhập với Google.
- **Tìm kiếm sách**: Sử dụng thanh tìm kiếm để tìm sách theo tên, tác giả, hoặc lọc theo danh mục, giá tiền.
- **Mua hàng**: 
  - Xem thông tin chi tiết sách, tình trạng sách (mới/cũ) và thông tin về chủ shop.
  - Thêm sách vào giỏ hàng hoặc nhấn **Mua ngay**.
  - Thanh toán đơn hàng qua các cổng thanh toán (ví dụ: VNPay) hoặc COD.
- **Quản lý đơn hàng**: Theo dõi trạng thái vận chuyển của đơn hàng. Nhận hàng thành công có thể để lại **Đánh giá (Review)** cho sách và shop.
- **Tương tác**: Sử dụng tính năng **Chat ngay** để nhắn tin trực tiếp với người bán để hỏi thêm về tình trạng sách.

### 🏪 2. Dành cho Người Bán (Seller)
- **Trở thành Người Bán**: Người dùng thông thường vào mục Tài khoản cá nhân và chọn **"Nâng cấp lên tài khoản người bán"**.
- **Đăng bán sách**: 
  - Truy cập bảng điều khiển Người bán (Kênh người bán).
  - Chọn **Đăng bán sách mới**. Điền đầy đủ thông tin: Tên sách, danh mục, tình trạng, giá tiền và **Upload ảnh** chụp thực tế của sách.
  - Sách sau khi đăng sẽ ở trạng thái **Chờ duyệt** và đợi Admin kiểm duyệt.
- **Quản lý Cửa Hàng**: 
  - Xem danh sách và chỉnh sửa các sách đang bán. Hệ thống tự động phân loại: Đã duyệt, Chờ duyệt, Từ chối.
  - Xem thống kê doanh thu và quản lý các đơn hàng mà khách hàng đã đặt.
  - Quản lý ví doanh thu và yêu cầu **Rút tiền** về tài khoản ngân hàng.

### 🛡️ 3. Dành cho Quản Trị Viên (Admin)
- **Đăng nhập Admin**: Cần được cấp quyền `admin` trong cơ sở dữ liệu. URL truy cập thường nằm ở trang Dashboard Admin.
- **Kiểm duyệt nội dung**:
  - Xem danh sách các sách do người bán mới đăng tải lên (Trạng thái *Chờ duyệt*).
  - Quyết định **Phê duyệt (Approve)** cho sách lên kệ hoặc **Từ chối (Reject)** nếu sách vi phạm hoặc thông tin không rõ ràng.
- **Quản lý Người dùng & Giao dịch**: Theo dõi dòng tiền, xử lý các yêu cầu rút tiền của người bán, khóa/mở khóa tài khoản khi có vi phạm.

---

## 💡 Lưu ý về tính năng Ảnh

Nếu hệ thống thiếu cấu hình API kết nối với **Cloudinary**, tính năng upload sẽ được thực hiện bằng cơ chế fallback cục bộ:
- Ảnh được lưu vào file tĩnh trong thư mục `backend/uploads`.
- Backend sẽ sử dụng tính năng **Serve Static** để hiển thị ảnh trên trang web với đường dẫn dạng `http://localhost:3001/uploads/tên-ảnh.jpg`.

Chúc bạn có những trải nghiệm tuyệt vời và mua bán sách thành công trên nền tảng **Fashion shop**!
