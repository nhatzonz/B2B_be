const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Cấu hình transporter cho Gmail
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // App password cho Gmail
    },
  });
};

// Tạo OTP code 6 số
function generateOTP() {
  return crypto.randomInt(100000, 999999).toString();
}

// Tạo email template cho xác thực đăng ký
function createRegistrationEmailTemplate(otpCode, fullName = '') {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Xác thực đăng ký tài khoản</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #007bff; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
        .otp-code { 
          background: #007bff; 
          color: white; 
          font-size: 32px; 
          font-weight: bold; 
          text-align: center; 
          padding: 20px; 
          margin: 20px 0; 
          border-radius: 8px;
          letter-spacing: 5px;
        }
        .warning { 
          background: #fff3cd; 
          border: 1px solid #ffeaa7; 
          color: #856404; 
          padding: 15px; 
          border-radius: 5px; 
          margin: 20px 0; 
        }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Xác thực đăng ký tài khoản</h1>
        </div>
        <div class="content">
          <p>Xin chào ${fullName || 'Bạn'},</p>
          <p>Cảm ơn bạn đã đăng ký tài khoản tại B2B Shop. Để hoàn tất quá trình đăng ký, vui lòng sử dụng mã xác thực sau:</p>
          
          <div class="otp-code">${otpCode}</div>
          
          <div class="warning">
            <strong>Lưu ý quan trọng:</strong>
            <ul>
              <li>Mã xác thực có hiệu lực trong 10 phút</li>
              <li>Chỉ sử dụng được 1 lần</li>
              <li>Không chia sẻ mã này với bất kỳ ai</li>
            </ul>
          </div>
          
          <p>Nếu bạn không yêu cầu đăng ký tài khoản này, vui lòng bỏ qua email này.</p>
        </div>
        <div class="footer">
          <p>Trân trọng,<br>Đội ngũ B2B Shop</p>
          <p>Email này được gửi tự động, vui lòng không trả lời.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Gửi email xác thực đăng ký
async function sendRegistrationOTP(email, otpCode, fullName = '') {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"B2B Shop" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `xác thực đăng ký tài khoản - B2B Shop ${otpCode}`,
      html: createRegistrationEmailTemplate(otpCode, fullName),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Không thể gửi email xác thực');
  }
}

// Gửi email thông báo đăng ký thành công
async function sendRegistrationSuccessEmail(email, fullName = '') {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"B2B Shop" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Chào mừng đến với B2B Shop!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Đăng ký thành công</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #28a745; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .success-icon { font-size: 48px; text-align: center; margin: 20px 0; }
            .cta-button { 
              display: inline-block; 
              background: #007bff; 
              color: white; 
              padding: 12px 30px; 
              text-decoration: none; 
              border-radius: 5px; 
              margin: 20px 0; 
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Chào mừng đến với B2B Shop!</h1>
            </div>
            <div class="content">
              <div class="success-icon">✅</div>
              <p>Xin chào <strong>${fullName || 'Bạn'}</strong>,</p>
              <p>Tài khoản của bạn đã được tạo thành công! Bây giờ bạn có thể:</p>
              <ul>
                <li>Đăng nhập vào hệ thống</li>
                <li>Duyệt và mua sản phẩm</li>
                <li>Quản lý đơn hàng</li>
                <li>Tận hưởng các ưu đãi đặc biệt</li>
              </ul>
              <p>Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với chúng tôi.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Success email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending success email:', error);
    // Không throw error vì đây chỉ là email thông báo
    return { success: false, error: error.message };
  }
}

module.exports = {
  generateOTP,
  sendRegistrationOTP,
  sendRegistrationSuccessEmail,
  createTransporter
};
