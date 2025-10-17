# 🛍️ B2B Shop Backend

## 🎯 Tính năng chính

- **Đăng ký tài khoản** với OTP verification (3 bước)
- **Đăng nhập** bằng email/password
- **JWT Authentication**
- **Email OTP** gửi qua Gmail

## 🚀 Cách chạy

```bash
npm install
npm start
```

## 📡 API Endpoints

### Đăng ký (3 bước)

1. `POST /api/users/send-otp` - Gửi OTP
   Input: { email, password }
   Chức năng: Gửi OTP về email, lưu password hash tạm thời
2. `POST /api/users/verify-otp` - Xác thực OTP
   Input: { email, otp_code }
   Chức năng: Xác thực OTP, trả về session_token
3. `POST /api/users/complete-registration` - Hoàn tất đăng ký
   Input: { session_token, full_name, phone, role, banking_info }
   Chức năng: Tạo user, gửi email chào mừng

### Khác

- `POST /api/users/login` - Đăng nhập

- `GET /api/users/profile` - Lấy thông tin user
- `PUT /api/users/profile` - Cập nhật thông tin
- `POST /api/users/resend-otp` - Gửi lại OTP

## 🔧 Cấu hình

Tạo file `.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=b2b_shop
JWT_SECRET=your-secret-key
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
PORT=5002
```

## 📖 Chi tiết API

Xem file `API_DOCS.md` để biết chi tiết request/response.

## 🌐 Test

Truy cập: `http://localhost:5002`
