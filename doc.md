CHI TIẾT TÍNH NĂNG CHO DỰ ÁN B2B

1. Demo site (Landing Page)
   Mục tiêu:
   Giới thiệu hệ thống B2B demo và hướng người dùng đến việc đăng ký / đăng nhập.
   Tính năng chi tiết:
   Trang chủ (Landing page)
   Mô tả ngắn gọn về hệ thống (B2B Marketplace).
   Nút “Đăng ký nhà cung cấp” và “Truy cập cửa hàng demo”.
   Giới thiệu lợi ích của nền tảng.
   Trang đăng ký / đăng nhập
   Đăng ký tài khoản nhà cung cấp.
   Trang liên hệ / hỗ trợ
   Gửi yêu cầu hoặc phản hồi về nền tảng. (Email)
2. Admin side (Trang quản trị)
   🎯 Mục tiêu
   Quản lý toàn bộ hoạt động hệ thống: tài khoản supplier, sản phẩm, khách hàng, và cấu hình.
   🧩 Tính năng chi tiết
   A. Quản lý nhà cung cấp (Supplier Management)
   Danh sách nhà cung cấp đã đăng ký.
   Xem thông tin chi tiết từng supplier.
   Phê duyệt / từ chối đăng ký.
   Khóa / mở lại tài khoản supplier.
   Gửi mail thông báo đăng ký thành công
   B. Quản lý sản phẩm
   Xem toàn bộ sản phẩm được đăng bởi suppliers.
   Ẩn / xóa sản phẩm vi phạm.
   Duyệt sản phẩm mới (nếu bật chế độ kiểm duyệt trước khi public).
   C. Quản lý người dùng / khách hàng
   Danh sách tài khoản khách hàng.
   Xem đơn hàng, hành vi mua hàng.
   D. Báo cáo & Thống kê
   Số lượng supplier đang hoạt động.
   Tổng số sản phẩm, đơn hàng, giao dịch demo.
   Biểu đồ doanh thu tổng (nếu có tích hợp thanh toán).
3. Supplier side (Trang của nhà cung cấp)
   🎯 Mục tiêu
   Cho phép mỗi nhà cung cấp có cửa hàng riêng, quản lý sản phẩm, đơn hàng, và phản hồi khách hàng.
   🧩 Tính năng chi tiết
   A. Cửa hàng riêng (Storefront)
   Hiển thị sản phẩm, banner, thông tin nhà cung cấp.
   B. Quản lý sản phẩm
   Thêm / sửa / xóa sản phẩm.
   Upload hình ảnh (xem nhu cầu như nào để thêm chi phí), mô tả, giá, tồn kho.(Giai đoạn demo up ảnh lên server – đã trao đổi vào 9/10/2025 )
   Bật/tắt hiển thị sản phẩm.
   C. Quản lý đơn hàng
   Xem danh sách đơn hàng từ khách hàng.
   Cập nhật trạng thái đơn hàng (đang xử lý / giao hàng / hoàn tất).
   D. Tin nhắn
   Nhận tin nhắn từ khách hàng (gửi từ Customer side - giai đoạn đầu làm lưu DB chưa cần socket).
   E. Báo cáo
   Thống kê sản phẩm bán chạy.
   Doanh thu, lượt truy cập cửa hàng.
4. Customer side (Trang khách hàng)
   🎯 Mục tiêu
   Giúp người mua dễ dàng tìm, chọn, và đặt hàng sản phẩm từ nhiều supplier khác nhau.
   🧩 Tính năng chi tiết
   A. Xem sản phẩm
   Tìm kiếm sản phẩm theo tên, danh mục.
   Xem chi tiết sản phẩm.
   B. Giỏ hàng
   Thêm sản phẩm vào giỏ.
   Cập nhật số lượng, xóa sản phẩm.
   Tính tổng giá trị đơn hàng.
   C. Ước tính vận chuyển ( cần trao đổi xem bên vận chuyển nào )
   Nhập địa chỉ → tính phí vận chuyển và thời gian giao.
   Tích hợp API vận chuyển. (Giai đoạn đâù sẽ ươc tính thủ công để nghiên cứu tích hợp với bên vận chuyển, xem có mất thêm chi phí hay cách đăng ký như nào – trao đổi ngày 9/10/2025)
   D. Thanh toán
   Thanh toán qua cổng demo (Stripe/PayPal sandbox, Digital Wallets).
   Gửi email xác nhận đơn hàng.
   E. Liên hệ & Báo giá
   Form gửi yêu cầu báo giá đến supplier.(FB, gmail)
   Hộp thư / lịch sử trao đổi với supplier.
