# API Documentation - B2B Shop

## Cấu hình môi trường

Tạo file `.env` với nội dung:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=b2b_shop
DB_USER=root
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Server
PORT=5002
NODE_ENV=development

# Frontend URL (for OAuth redirects)
FRONTEND_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5002/api/users/auth/google/callback

# Facebook OAuth
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
FACEBOOK_CALLBACK_URL=http://localhost:5002/api/users/auth/facebook/callback
```

## API Endpoints

### 1. Đăng ký tài khoản

**POST** `/api/users/register`

```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "Nguyễn Văn A",
  "phone": "0123456789",
  "role": "customer" // optional: customer, supplier, admin
}
```

**Response:**

```json
{
  "message": "Đăng ký thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn A",
    "role": "customer"
  },
  "token": "jwt_token_here"
}
```

### 2. Đăng nhập

**POST** `/api/users/login`

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "message": "Đăng nhập thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn A",
    "role": "customer",
    "avatar_url": null
  },
  "token": "jwt_token_here"
}
```

### 3. OAuth - Google

**GET** `/api/users/auth/google`

Redirect đến Google OAuth, sau đó redirect về:
`/api/users/auth/google/callback`

### 4. OAuth - Facebook

**GET** `/api/users/auth/facebook`

Redirect đến Facebook OAuth, sau đó redirect về:
`/api/users/auth/facebook/callback`

### 5. Lấy thông tin profile

**GET** `/api/users/profile`

**Headers:**

```
Authorization: Bearer jwt_token_here
```

**Response:**

```json
{
  "message": "Lấy thông tin thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn A",
    "role": "customer",
    "phone": "0123456789",
    "avatar_url": null,
    "provider": "local"
  }
}
```

### 6. Cập nhật profile

**PUT** `/api/users/profile`

**Headers:**

```
Authorization: Bearer jwt_token_here
```

**Body:**

```json
{
  "full_name": "Nguyễn Văn B",
  "phone": "0987654321",
  "address": "123 Đường ABC, Quận 1, TP.HCM"
}
```

**Response:**

```json
{
  "message": "Cập nhật thông tin thành công",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Nguyễn Văn B",
    "role": "customer",
    "phone": "0987654321",
    "address": "123 Đường ABC, Quận 1, TP.HCM",
    "avatar_url": null
  }
}
```

## Cách sử dụng OAuth

### Frontend Integration

1. **Google OAuth:**

```javascript
// Redirect user to Google OAuth
window.location.href = "http://localhost:5002/api/users/auth/google";
```

2. **Facebook OAuth:**

```javascript
// Redirect user to Facebook OAuth
window.location.href = "http://localhost:5002/api/users/auth/facebook";
```

3. **Xử lý callback:**

```javascript
// Trong component callback của frontend
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get("token");
const error = urlParams.get("error");

if (token) {
  // Lưu token vào localStorage
  localStorage.setItem("token", token);
  // Redirect về trang chính
  window.location.href = "/dashboard";
} else if (error) {
  // Hiển thị lỗi
  console.error("OAuth Error:", error);
}
```

## Middleware

### Auth Middleware

```javascript
const {
  auth,
  requireAdmin,
  requireSupplier,
  requireCustomer,
} = require("./middleware/auth");

// Yêu cầu đăng nhập
app.get("/protected", auth, (req, res) => {
  res.json({ user: req.user });
});

// Yêu cầu role admin
app.get("/admin-only", auth, requireAdmin, (req, res) => {
  res.json({ message: "Admin only" });
});

// Yêu cầu role supplier hoặc admin
app.get("/supplier-only", auth, requireSupplier, (req, res) => {
  res.json({ message: "Supplier or Admin only" });
});
```

## Cài đặt OAuth Apps

### Google OAuth Setup

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project hiện có
3. Bật Google+ API
4. Tạo OAuth 2.0 credentials
5. Thêm authorized redirect URIs: `http://localhost:5002/api/users/auth/google/callback`
6. Copy Client ID và Client Secret vào file .env

### Facebook OAuth Setup

1. Truy cập [Facebook Developers](https://developers.facebook.com/)
2. Tạo app mới
3. Thêm Facebook Login product
4. Cấu hình Valid OAuth Redirect URIs: `http://localhost:5002/api/users/auth/facebook/callback`
5. Copy App ID và App Secret vào file .env

## Chạy ứng dụng

```bash
# Cài đặt dependencies
npm install

# Chạy development
npm run dev

# Chạy production
npm start
```

Server sẽ chạy tại `http://localhost:5002`
