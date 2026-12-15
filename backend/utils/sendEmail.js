const nodemailer = require('nodemailer');

function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

const sendOtpMail = async (email, otp) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `IMD-Jaipur <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify your email',
      html: `<p>Your OTP is <b>${otp}</b>. It is valid for 5 minutes.</p>`,
    });
    return true;
  } catch (err) {
    console.error('Email sending error:', err.message);
    return false;
  }
};

const sendApprovalMail = async (toEmail) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `IMD-Jaipur <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Your Account is Approved ✅',
    html: `<p>Your account has been approved by admin. You can now login and start using the system.</p>`,
  });
};

module.exports = { sendOtpMail, sendApprovalMail };
