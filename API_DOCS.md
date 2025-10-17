# 📚 API Documentation - B2B Shop Backend

## 🔐 Đăng ký tài khoản (3 bước với OTP)

### Bước 1: Gửi OTP đăng ký

**POST** `/api/users/send-otp`

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**

```json
{
  "message": "Mã xác thực đã được gửi đến email của bạn",
  "email": "user@example.com",
  "expires_in": 600
}
```

**Response (409) - Email đã tồn tại:**

```json
{
  "message": "Email đã được sử dụng"
}
```

---

### Bước 2: Xác thực OTP

**POST** `/api/users/verify-otp`

**Request Body:**

```json
{
  "email": "user@example.com",
  "otp_code": "123456"
}
```

**Response (200):**

```json
{
  "message": "Mã OTP hợp lệ. Vui lòng nhập thông tin để hoàn tất đăng ký",
  "email": "user@example.com",
  "session_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (400) - OTP sai:**

```json
{
  "message": "Mã OTP không đúng"
}
```

---

### Bước 3: Hoàn tất đăng ký

**POST** `/api/users/complete-registration`

**Request Body:**

```json
{
  "session_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "full_name": "Nguyễn Văn A",
  "phone": "0123456789",
  "address": "123 Đường ABC, Quận 1, TP.HCM",
  "role": "customer",
  "banking_info": "Vietcombank - 1234567890 - Nguyễn Văn A"
}
```

**Response (201):**

```json
{
  "message": "Đăng ký thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn A",
    "role": "customer",
    "phone": "0123456789",
    "address": "123 Đường ABC, Quận 1, TP.HCM",
    "banking_info": "Vietcombank - 1234567890 - Nguyễn Văn A"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 🔄 Gửi lại OTP

**POST** `/api/users/resend-otp`

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response (200):**

```json
{
  "message": "Mã xác thực mới đã được gửi đến email của bạn",
  "email": "user@example.com",
  "expires_in": 600
}
```

---

## 🔑 Đăng nhập

**POST** `/api/users/login`

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**

```json
{
  "message": "Đăng nhập thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn A",
    "role": "customer",
    "phone": "0123456789",
    "address": "123 Đường ABC, Quận 1, TP.HCM",
    "banking_info": "Vietcombank - 1234567890 - Nguyễn Văn A",
    "avatar_url": null
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 👤 Lấy thông tin profile

**GET** `/api/users/profile`

**Headers:**

```
Authorization: Bearer <token>
```

**Response (200):**

```json
{
  "message": "Lấy thông tin thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn A",
    "role": "customer",
    "phone": "0123456789",
    "address": "123 Đường ABC, Quận 1, TP.HCM",
    "banking_info": "Vietcombank - 1234567890 - Nguyễn Văn A",
    "avatar_url": null,
    "provider": "local"
  }
}
```

---

## ✏️ Cập nhật thông tin profile

**PUT** `/api/users/profile`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "full_name": "Nguyễn Văn B",
  "phone": "0987654321",
  "address": "456 Đường XYZ, Quận 2, TP.HCM",
  "banking_info": "Techcombank - 0987654321 - Nguyễn Văn B"
}
```

**Response (200):**

```json
{
  "message": "Cập nhật thông tin thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn B",
    "role": "customer",
    "phone": "0987654321",
    "address": "456 Đường XYZ, Quận 2, TP.HCM",
    "banking_info": "Techcombank - 0987654321 - Nguyễn Văn B"
  }
}
```

---

## 🐛 Debug API (Development only)

**GET** `/api/users/debug/otp/:email`

**Response (200):**

```json
{
  "email": "user@example.com",
  "code": "123456",
  "expires_at": "2024-01-01T12:00:00.000Z",
  "attempts": 0,
  "is_used": false,
  "metadata": "{\"password_hash\":\"$2a$10$...\",\"step\":\"otp_verification\"}"
}
```

---

## 📋 Quy trình đăng ký hoàn chỉnh

### Frontend Flow:

1. **Bước 1**: User nhập email + password → Call `POST /api/users/send-otp`
2. **Bước 2**: User nhập OTP từ email → Call `POST /api/users/verify-otp`
3. **Bước 3**: User nhập thông tin bổ sung → Call `POST /api/users/complete-registration`

### Backend Flow:

1. **send-otp**: Kiểm tra email tồn tại → Tạo OTP → Lưu password hash → Gửi email
2. **verify-otp**: Kiểm tra OTP → Tạo session token
3. **complete-registration**: Xác thực session → Tạo user → Gửi email chào mừng

---

## 🔧 Cấu hình Email

Để gửi email OTP, cần cấu hình trong file `.env`:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

**Lưu ý**: Sử dụng App Password của Gmail, không phải mật khẩu thường.

---

## 🚀 Test API

1. **Khởi động server**: `npm start`
2. **Truy cập**: `http://localhost:5002`
3. **Test đăng ký**: Sử dụng form trên trang web
4. **Debug OTP**: `GET /api/users/debug/otp/your-email@example.com`

---

## 📝 Lưu ý quan trọng

- **OTP hết hạn**: 10 phút
- **Session token hết hạn**: 15 phút
- **JWT token hết hạn**: 30 ngày
- **Số lần thử OTP**: Tối đa 3 lần
- **Role mặc định**: `customer`
- **Provider mặc định**: `local`
