const nodemailer = require("nodemailer");
const { escapeHtml } = require("../utils/sanitize");

// Create reusable transporter object using Gmail SMTP with pooling & optimized settings
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 465,
  secure: process.env.SMTP_SECURE === "false" ? false : true,
  auth: {
    user: process.env.SMTP_USER || "torbitinsights@gmail.com",
    pass: process.env.SMTP_PASS || "svntwuvhadctqnzc"
  },
  tls: {
    rejectUnauthorized: false
  }
});

const DEFAULT_FROM = process.env.EMAIL_FROM || '"Torbit Realty" <torbitinsights@gmail.com>';

/**
 * Send 6-Digit Email Verification OTP
 * @param {string} toEmail 
 * @param {string} otp 
 * @param {string} candidateName 
 */
async function sendOtpEmail(toEmail, otp, candidateName = "Job Seeker") {
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `Verification Code: ${otp} - Torbit Realty`,
    text: `Hello ${candidateName || 'Job Seeker'},\n\nThank you for registering on Torbit Realty.\n\nYour One-Time Password (OTP) is: ${otp}\n\nThis verification code is valid for 10 minutes. Do not share this code with anyone.\n\nBest regards,\nTorbit Realty Team\nsupport: torbitinsights@gmail.com`,
    headers: {
      'X-Entity-Ref-ID': `OTP-${Date.now()}`,
      'Importance': 'high',
      'X-Priority': '1'
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification Code</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 520px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Dedicated Real Estate Job Portal Platform
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <h1 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                      Verify Your Email Address
                    </h1>
                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Hello <strong>${escapeHtml(candidateName || 'Job Seeker')}</strong>,
                    </p>
                    <p style="margin: 0 0 24px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Thank you for registering on Torbit Realty. Please use the following One-Time Password (OTP) to verify your email address and complete your registration:
                    </p>

                    <!-- OTP Display Box -->
                    <div style="background-color: #f8fafc; border: 2px dashed #b2c359; border-radius: 12px; padding: 18px 24px; text-align: center; margin: 0 0 24px 0;">
                      <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #080809; display: inline-block;">
                        ${otp}
                      </span>
                    </div>

                    <!-- Security Alert -->
                    <div style="background-color: #fefce8; border-left: 4px solid #eab308; padding: 12px 16px; border-radius: 6px; margin: 0 0 20px 0;">
                      <p style="margin: 0; font-size: 11px; color: #854d0e; font-weight: 600; line-height: 1.5;">
                        This verification code is valid for <strong>10 minutes</strong>. Do not share this code with anyone.
                      </p>
                    </div>

                    <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5;">
                      If you did not request this registration, please safely ignore this email.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                    <p style="margin: 0; font-size: 10px; color: #94a3b8;">
                      Official communication from Torbit Realty (<a href="mailto:torbitinsights@gmail.com" style="color: #b2c359; text-decoration: none;">torbitinsights@gmail.com</a>)
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send 6-Digit Password Reset OTP Email
 * @param {string} toEmail 
 * @param {string} otp 
 * @param {string} userName 
 * @param {string} roleName
 */
async function sendPasswordResetOtpEmail(toEmail, otp, userName = "User", roleName = "Account") {
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `Password Reset Code: ${otp} - Torbit Realty`,
    text: `Hello ${userName || 'User'},\n\nWe received a request to reset the password for your ${roleName} account on Torbit Realty.\n\nYour One-Time Password (OTP) is: ${otp}\n\nThis verification code is valid for 10 minutes. If you did not request this password reset, please ignore this email or contact support immediately.\n\nBest regards,\nTorbit Realty Security Team\nsupport: torbitinsights@gmail.com`,
    headers: {
      'X-Entity-Ref-ID': `RESET-OTP-${Date.now()}`,
      'Importance': 'high',
      'X-Priority': '1'
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset OTP</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 520px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Account Security &amp; Password Recovery
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <h1 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                      Password Reset Request
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Hello <strong>${escapeHtml(userName || 'User')}</strong> (${roleName}),
                    </p>
                    <p style="margin: 0 0 24px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      We received a request to reset the password for your Torbit Realty account. Please use the following One-Time Password (OTP) to securely create a new password:
                    </p>

                    <!-- OTP Display Box -->
                    <div style="background-color: #f8fafc; border: 2px dashed #b2c359; border-radius: 12px; padding: 18px 24px; text-align: center; margin: 0 0 24px 0;">
                      <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #080809; display: inline-block;">
                        ${otp}
                      </span>
                    </div>

                    <!-- Security Alert -->
                    <div style="background-color: #fefce8; border-left: 4px solid #eab308; padding: 12px 16px; border-radius: 6px; margin: 0 0 20px 0;">
                      <p style="margin: 0; font-size: 11px; color: #854d0e; font-weight: 600; line-height: 1.5;">
                        This verification code is valid for <strong>10 minutes</strong>. Do not share this OTP with anyone, including Torbit support.
                      </p>
                    </div>

                    <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5;">
                      If you did not request this password reset, please safely ignore this email. Your current password remains active and secure.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                    <p style="margin: 0; font-size: 10px; color: #94a3b8;">
                      Official security communication (<a href="mailto:torbitinsights@gmail.com" style="color: #b2c359; text-decoration: none;">torbitinsights@gmail.com</a>)
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send Official Recruiter / Company Approval Email with Temporary Password
 * @param {string} toEmail 
 * @param {string} companyName 
 * @param {string} temporaryPassword 
 * @param {string} loginUrl 
 */
async function sendCompanyApprovalEmail(toEmail, companyName, temporaryPassword, loginUrl = "http://localhost:3000") {
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `Account Approved: Recruiter Login Credentials - Torbit Realty`,
    text: `Dear ${companyName || "Employer"} Team,\n\nWe are pleased to inform you that your company credentials and GSTIN have been reviewed and APPROVED by the Torbit Realty Administration Team. Your corporate account is now active.\n\nYour Login Credentials:\n- Work Email: ${toEmail}\n- Temporary Password: ${temporaryPassword}\n- Portal URL: ${loginUrl}\n\nMandatory Security Note: Upon first login, you will be prompted to set your permanent password.\n\nBest regards,\nTorbit Realty Administration Desk`,
    headers: {
      'X-Entity-Ref-ID': `APP-${Date.now()}`,
      'Importance': 'high',
      'X-Priority': '1'
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Approved</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> RECRUITER</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Employer & Builder Hiring Portal • Torbit Realty
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <div style="display: inline-block; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 20px; padding: 4px 12px; margin-bottom: 16px;">
                      <span style="color: #047857; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                        ✓ Account Verified & Approved
                      </span>
                    </div>

                    <h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                      Welcome to Torbit Realty Hiring Portal!
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Dear <strong>${escapeHtml(companyName || "Employer")}</strong> Team,
                    </p>
                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      We are pleased to inform you that your company credentials and GSTIN have been reviewed and <strong>APPROVED</strong> by the Torbit Realty Administration Team. Your corporate account is now active.
                    </p>

                    <!-- Credentials Card -->
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 0 0 24px 0;">
                      <h3 style="margin: 0 0 12px 0; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
                        Your Initial Login Credentials
                      </h3>
                      
                      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;">Work Email:</td>
                          <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">${escapeHtml(toEmail)}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Temporary Password:</td>
                          <td style="padding: 6px 0;">
                            <span style="font-family: 'Courier New', monospace; font-size: 15px; font-weight: 900; background-color: #fef08a; color: #854d0e; padding: 2px 8px; border-radius: 6px; border: 1px solid #fde047; letter-spacing: 1px;">
                              ${temporaryPassword}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Portal URL:</td>
                          <td style="padding: 6px 0;">
                            <a href="${loginUrl}" style="color: #0284c7; font-weight: 700; text-decoration: underline;">
                              ${loginUrl}
                            </a>
                          </td>
                        </tr>
                      </table>
                    </div>

                    <!-- Security Alert -->
                    <div style="background-color: #f0fdf4; border-left: 4px solid #b2c359; padding: 14px 16px; border-radius: 6px; margin: 0 0 24px 0;">
                      <p style="margin: 0; font-size: 12px; color: #166534; font-weight: 600; line-height: 1.5;">
                        <strong>Mandatory First-Time Security Step:</strong> When you log in with this temporary password, the system will prompt you to set your own secure, permanent password immediately before entering your dashboard.
                      </p>
                    </div>

                    <!-- Login CTA Button -->
                    <div style="text-align: center; margin: 28px 0 16px 0;">
                      <a href="${loginUrl}" style="display: inline-block; background-color: #b2c359; color: #080809; font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; padding: 14px 32px; border-radius: 10px; text-decoration: none; box-shadow: 0 2px 8px rgba(148, 195, 34, 0.4);">
                        Log In to Recruiter Portal →
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                    <p style="margin: 0; font-size: 10px; color: #94a3b8;">
                      Official communication from Torbit Realty Admin Team (<a href="mailto:torbitinsights@gmail.com" style="color: #b2c359; text-decoration: none;">torbitinsights@gmail.com</a>)
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send Recruiter / Company Rejection Email
 * @param {string} toEmail 
 * @param {string} companyName 
 * @param {string} reason 
 */
async function sendCompanyRejectionEmail(toEmail, companyName, reason = "Information verification mismatch.") {
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `Update Regarding Your Company Registration - Torbit Realty`,
    text: `Dear ${companyName || "Applicant"} Team,\n\nThank you for your interest in hiring on Torbit Realty. Following our admin verification process, we regret to inform you that your company registration could not be approved at this time.\n\nReason: ${reason}\n\nIf you believe this was in error, please contact us at torbitinsights@gmail.com.\n\nBest regards,\nTorbit Realty Compliance Team`,
    headers: {
      'X-Entity-Ref-ID': `REJ-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Status Update</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <h1 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 800; color: #991b1b; line-height: 1.3;">
                      Company Registration Status Update
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Dear <strong>${escapeHtml(companyName || "Applicant")}</strong> Team,
                    </p>
                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Thank you for your interest in hiring on Torbit Realty. Following our admin verification process, we regret to inform you that your company registration could not be approved at this time.
                    </p>

                    <!-- Reason Box -->
                    <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 14px 16px; border-radius: 6px; margin: 0 0 24px 0;">
                      <p style="margin: 0 0 4px 0; font-size: 11px; color: #991b1b; font-weight: 700; text-transform: uppercase;">
                        Reason Provided by Admin:
                      </p>
                      <p style="margin: 0; font-size: 13px; color: #7f1d1d; font-weight: 500;">
                        ${escapeHtml(reason)}
                      </p>
                    </div>

                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      If you believe this was in error or wish to provide updated GSTIN / registration details, please feel free to reach out to our team at <a href="mailto:torbitinsights@gmail.com" style="color: #0284c7; font-weight: 600;">torbitinsights@gmail.com</a>.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send Company Registration Acknowledgment Email with Reference / Registration ID
 * @param {string} toEmail 
 * @param {string} companyName 
 * @param {string} gstNumber 
 * @param {string} referenceId 
 */
async function sendCompanyRegistrationAckEmail(toEmail, companyName, gstNumber, referenceId) {
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `Registration Received: Application Ref #${referenceId} - Torbit Realty`,
    text: `Dear ${companyName || "Employer"} Team,\n\nWe have successfully received your company registration request along with your GST certificate and verification documents.\n\nApplication Summary:\n- Reference ID: ${referenceId}\n- Company Name: ${companyName}\n- Registered Email: ${toEmail}\n- GSTIN: ${gstNumber}\n- Status: PENDING ADMIN APPROVAL\n\nWhat happens next?\nOur compliance team is currently reviewing your GST certificate. This typically takes 24–48 business hours. Once approved, you will receive your temporary login password.\n\nBest regards,\nTorbit Realty Compliance Desk`,
    headers: {
      'X-Entity-Ref-ID': `REF-${referenceId}`,
      'X-Priority': '3'
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Registration Received</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Corporate Recruiter & Employer Onboarding
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <div style="display: inline-block; background-color: #fefce8; border: 1px solid #fef08a; border-radius: 20px; padding: 4px 12px; margin-bottom: 16px;">
                      <span style="color: #854d0e; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                        Application Under Verification
                      </span>
                    </div>

                    <h1 style="margin: 0 0 12px 0; font-size: 21px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                      Thank You for Registering with Torbit Realty!
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Dear <strong>${escapeHtml(companyName || "Employer")}</strong> Team,
                    </p>
                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      We have successfully received your company registration request along with your GST certificate and verification documents.
                    </p>

                    <!-- Reference / Details Card -->
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 0 0 24px 0;">
                      <h3 style="margin: 0 0 12px 0; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
                        Application Summary
                      </h3>
                      
                      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;">Reference ID:</td>
                          <td style="padding: 6px 0; color: #080809; font-weight: 800; font-family: 'Courier New', monospace; font-size: 14px;">
                            ${referenceId}
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Company Name:</td>
                          <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">${escapeHtml(companyName)}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Registered Email:</td>
                          <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(toEmail)}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">GSTIN Number:</td>
                          <td style="padding: 6px 0; color: #0f172a; font-weight: 700; font-family: monospace;">${escapeHtml(gstNumber)}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Current Status:</td>
                          <td style="padding: 6px 0;">
                            <span style="background-color: #fef08a; color: #854d0e; font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 6px; border: 1px solid #fde047;">
                              PENDING ADMIN APPROVAL
                            </span>
                          </td>
                        </tr>
                      </table>
                    </div>

                    <!-- Next Steps -->
                    <div style="background-color: #f0fdf4; border-left: 4px solid #b2c359; padding: 14px 16px; border-radius: 6px; margin: 0 0 20px 0;">
                      <h4 style="margin: 0 0 4px 0; font-size: 12px; font-weight: 800; color: #166534; text-transform: uppercase;">
                        What happens next?
                      </h4>
                      <p style="margin: 0; font-size: 12px; color: #166534; line-height: 1.5;">
                        Our compliance team is currently reviewing your GST certificate and details. This typically takes <strong>24–48 business hours</strong>. Once approved, you will receive an official email containing your <strong>Temporary Login Password</strong> and direct access to the recruiter dashboard.
                      </p>
                    </div>

                    <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5;">
                      Please save your Reference ID (<strong>${referenceId}</strong>) for any future correspondence with our support desk at <a href="mailto:torbitinsights@gmail.com" style="color: #0284c7; text-decoration: none;">torbitinsights@gmail.com</a>.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                    <p style="margin: 0; font-size: 10px; color: #94a3b8;">
                      Automatic acknowledgement sent from <a href="mailto:torbitinsights@gmail.com" style="color: #b2c359; text-decoration: none;">torbitinsights@gmail.com</a>
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send Job Alert Subscription Confirmation Email
 */
async function sendJobAlertConfirmationEmail(toEmail, seekerName, alertData, matchedJobsCount = 0) {
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `Job Alert Active: "${alertData.title}" - Torbit Realty`,
    text: `Hello ${seekerName || "Candidate"},\n\nYour job alert for "${alertData.title}" in "${alertData.location}" is now active.\nWe will notify you whenever new matching positions are posted.\n\nBest regards,\nTorbit Realty Team`,
    headers: {
      'X-Entity-Ref-ID': `ALERT-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Job Alert Activated</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Enterprise Real Estate Job Matching Network
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <div style="display: inline-block; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 20px; padding: 4px 12px; margin-bottom: 12px;">
                      <span style="color: #059669; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                        ✓ Alert Subscription Active
                      </span>
                    </div>

                    <h1 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                      Your Job Alert is Now Live!
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Hello <strong>${escapeHtml(seekerName || "Candidate")}</strong>,
                    </p>
                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      We have configured your personalized career alert. As soon as leading real estate developers &amp; consultancies post relevant openings, you'll receive notification instantly.
                    </p>

                    <!-- Alert Details Card -->
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 0 0 24px 0;">
                      <h3 style="margin: 0 0 14px 0; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
                        Alert Parameters
                      </h3>
                      
                      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; width: 130px; font-weight: 600;">Role / Keyword:</td>
                          <td style="padding: 6px 0; color: #080809; font-weight: 800;">${escapeHtml(alertData.title)}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Location:</td>
                          <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(alertData.location)}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Department:</td>
                          <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(alertData.category || "All Departments")}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Frequency:</td>
                          <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(alertData.frequency || "Daily Instant Alert")}</td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Matching Openings:</td>
                          <td style="padding: 6px 0;">
                            <span style="background-color: #b2c359; color: #080809; font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 6px;">
                              ${matchedJobsCount} Active Matching Jobs
                            </span>
                          </td>
                        </tr>
                      </table>
                    </div>

                    <!-- CTA Button -->
                    <div style="text-align: center; margin: 28px 0 20px 0;">
                      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/seeker/dashboard" 
                         style="background-color: #b2c359; color: #080809; font-size: 13px; font-weight: 800; padding: 12px 28px; text-decoration: none; border-radius: 10px; display: inline-block; box-shadow: 0 2px 8px rgba(148, 195, 34, 0.3);">
                        View Matching Jobs &amp; Apply →
                      </a>
                    </div>

                    <p style="margin: 0; font-size: 11px; color: #64748b; line-height: 1.5; text-align: center;">
                      You can modify or pause this alert anytime in your <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/seeker/dashboard" style="color: #b2c359; text-decoration: underline;">Job Seeker Dashboard</a>.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                    <p style="margin: 0; font-size: 10px; color: #94a3b8;">
                      Sent automatically from <a href="mailto:torbitinsights@gmail.com" style="color: #b2c359; text-decoration: none;">torbitinsights@gmail.com</a>
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send Matching Jobs Digest Email
 */
async function sendMatchedJobsAlertEmail(toEmail, seekerName, alertTitle, matchingJobs = []) {
  const jobsListHtml = matchingJobs.map((j) => `
    <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 12px;">
      <div style="font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 4px;">
        ${escapeHtml(j.title)}
      </div>
      <div style="font-size: 12px; color: #64748b; margin-bottom: 8px;">
        🏢 ${escapeHtml(j.company?.companyName || "Torbit Partner")} • 📍 ${escapeHtml(j.location)} • 💼 ${escapeHtml(j.jobType || "Full-Time")}
      </div>
      <div style="font-size: 12px; color: #059669; font-weight: 700;">
        💰 ${j.hideSalary ? "Salary: Best in Industry" : (j.salaryMin ? `₹${j.salaryMin} - ₹${j.salaryMax || j.salaryMin} LPA` : "Competitive")}
      </div>
    </div>
  `).join('');

  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `New Matching Jobs for "${alertTitle}" - Torbit Realty`,
    text: `Hello ${seekerName || "Candidate"},\n\nWe found ${matchingJobs.length} new openings matching your alert "${alertTitle}".\nLog in to your dashboard to view details and apply.\n\nBest regards,\nTorbit Realty Team`,
    headers: {
      'X-Entity-Ref-ID': `DIGEST-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Matching Jobs Alert</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Real-time Job Alert Notification
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <h1 style="margin: 0 0 12px 0; font-size: 18px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                      New Openings Matching "${escapeHtml(alertTitle)}"
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Hello <strong>${escapeHtml(seekerName || "Candidate")}</strong>, here are latest openings posted by top real estate firms:
                    </p>

                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                      ${jobsListHtml || "<p style='color:#64748b; font-size:13px; margin:0;'>No active openings found at the moment.</p>"}
                    </div>

                    <!-- CTA Button -->
                    <div style="text-align: center; margin: 24px 0 16px 0;">
                      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/seeker/dashboard" 
                         style="background-color: #b2c359; color: #080809; font-size: 13px; font-weight: 800; padding: 12px 28px; text-decoration: none; border-radius: 10px; display: inline-block; box-shadow: 0 2px 8px rgba(148, 195, 34, 0.3);">
                        View &amp; Quick Apply Now →
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * 8. Send notification email to Admin when a new company registers for verification & approval
 */
async function sendAdminCompanyApprovalAlertEmail({ companyName, workEmail, phone, gstNumber, hqLocation, referenceId }) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "torbitinsights@gmail.com";
  const mailOptions = {
    from: DEFAULT_FROM,
    to: adminEmail,
    replyTo: workEmail || "torbitinsights@gmail.com",
    subject: `Action Required: New Company Approval Request - ${companyName}`,
    headers: {
      'X-Entity-Ref-ID': `ADMIN-ALERT-${Date.now()}`,
      'Importance': 'high',
      'X-Priority': '1'
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 15px;">
          <tr>
            <td align="center">
              <table width="100%" style="max-width:540px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #e2e8f0;">
                <tr>
                  <td style="background-color:#080809;padding:24px 32px;text-align:center;">
                    <span style="color:#b2c359;font-weight:900;font-size:20px;letter-spacing:1px;">TORBIT</span>
                    <span style="color:#ffffff;font-weight:700;font-size:20px;letter-spacing:1px;"> REALTY</span>
                    <p style="margin:4px 0 0 0;color:#94a3b8;font-size:11px;font-weight:500;">Admin Governance Notification</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:32px;">
                    <div style="display:inline-block;padding:4px 12px;background:#fef3c7;color:#92400e;border-radius:20px;font-size:11px;font-weight:700;margin-bottom:12px;">
                      NEW COMPANY PENDING VERIFICATION
                    </div>
                    <h2 style="margin:0 0 16px 0;font-size:18px;color:#0f172a;font-weight:800;">
                      New Company Registration Request
                    </h2>
                    <p style="margin:0 0 20px 0;font-size:13px;color:#475569;line-height:1.6;">
                      A new employer enterprise has submitted their company profile and GST documentation for approval on Torbit Realty:
                    </p>
                    <table width="100%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:24px;font-size:13px;">
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;width:130px;">Company Name:</td><td style="padding:6px 0;color:#0f172a;font-weight:700;">${escapeHtml(companyName)}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Work Email:</td><td style="padding:6px 0;color:#0f172a;"><a href="mailto:${escapeHtml(workEmail)}" style="color:#658A0D;">${escapeHtml(workEmail)}</a></td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Phone:</td><td style="padding:6px 0;color:#0f172a;">${escapeHtml(phone || 'N/A')}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">GST Number:</td><td style="padding:6px 0;color:#0f172a;font-family:monospace;font-weight:700;">${escapeHtml(gstNumber || 'N/A')}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">HQ Location:</td><td style="padding:6px 0;color:#0f172a;">${escapeHtml(hqLocation || 'India')}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Ref ID:</td><td style="padding:6px 0;color:#64748b;font-family:monospace;">${referenceId || 'N/A'}</td></tr>
                    </table>
                    <div style="text-align:center;">
                      <a href="http://localhost:3000/admin/dashboard" style="display:inline-block;background:#0f172a;color:#ffffff;padding:12px 28px;border-radius:10px;text-decoration:none;font-weight:700;font-size:13px;">
                        Open Admin Dashboard to Review
                      </a>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;padding:16px;text-align:center;font-size:11px;color:#94a3b8;border-top:1px solid #f1f5f9;">
                    Torbit Realty Automated Governance Engine
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };
  return transporter.sendMail(mailOptions);
}

/**
 * 9. Send notification email to Company/Recruiter when a Job Seeker applies
 */
async function sendCompanyNewApplicantEmail({ companyEmail, companyName, jobTitle, applicantName, applicantEmail, applicantPhone, noticePeriod, expectedSalary, resumeUrl }) {
  if (!companyEmail) return null;
  const mailOptions = {
    from: DEFAULT_FROM,
    to: companyEmail,
    replyTo: applicantEmail || "torbitinsights@gmail.com",
    subject: `New Application Received: ${applicantName} for "${jobTitle}" - Torbit Realty`,
    headers: {
      'X-Entity-Ref-ID': `APP-RECV-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 15px;">
          <tr>
            <td align="center">
              <table width="100%" style="max-width:540px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #e2e8f0;">
                <tr>
                  <td style="background-color:#080809;padding:24px 32px;text-align:center;">
                    <span style="color:#b2c359;font-weight:900;font-size:20px;letter-spacing:1px;">TORBIT</span>
                    <span style="color:#ffffff;font-weight:700;font-size:20px;letter-spacing:1px;"> REALTY</span>
                    <p style="margin:4px 0 0 0;color:#94a3b8;font-size:11px;font-weight:500;">Recruiter Hiring Updates</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:32px;">
                    <div style="display:inline-block;padding:4px 12px;background:#ecfccb;color:#4d7c0f;border-radius:20px;font-size:11px;font-weight:700;margin-bottom:12px;">
                      NEW CANDIDATE APPLICATION
                    </div>
                    <h2 style="margin:0 0 16px 0;font-size:18px;color:#0f172a;font-weight:800;">
                      New Applicant for ${escapeHtml(jobTitle)}
                    </h2>
                    <p style="margin:0 0 20px 0;font-size:13px;color:#475569;line-height:1.6;">
                      Hello <strong>${escapeHtml(companyName || 'Hiring Team')}</strong>, a verified candidate has just submitted an application for your vacancy:
                    </p>
                    <table width="100%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:24px;font-size:13px;">
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;width:130px;">Job Role:</td><td style="padding:6px 0;color:#0f172a;font-weight:700;">${escapeHtml(jobTitle)}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Candidate:</td><td style="padding:6px 0;color:#0f172a;font-weight:700;">${escapeHtml(applicantName)}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Email:</td><td style="padding:6px 0;color:#0f172a;"><a href="mailto:${escapeHtml(applicantEmail)}" style="color:#658A0D;">${escapeHtml(applicantEmail)}</a></td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Phone:</td><td style="padding:6px 0;color:#0f172a;">${escapeHtml(applicantPhone || 'Available on resume')}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Notice Period:</td><td style="padding:6px 0;color:#0f172a;">${escapeHtml(noticePeriod || 'Immediate')}</td></tr>
                      ${expectedSalary ? `<tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Expected CTC:</td><td style="padding:6px 0;color:#0f172a;">₹${expectedSalary.toLocaleString('en-IN')}</td></tr>` : ''}
                    </table>
                    <div style="text-align:center;">
                      <a href="http://localhost:3000/recruiter/dashboard" style="display:inline-block;background:#658A0D;color:#ffffff;padding:12px 28px;border-radius:10px;text-decoration:none;font-weight:700;font-size:13px;">
                        Review Applicant in Recruiter Dashboard
                      </a>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;padding:16px;text-align:center;font-size:11px;color:#94a3b8;border-top:1px solid #f1f5f9;">
                    Torbit Realty Hiring & Recruitment System
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };
  return transporter.sendMail(mailOptions);
}

/**
 * 10. Send status update / shortlist notification email to Job Seeker
 */
async function sendApplicantStatusUpdateEmail({ seekerEmail, seekerName, jobTitle, companyName, newStatus }) {
  if (!seekerEmail) return null;

  const statusLabel = {
    'SHORTLISTED': 'Shortlisted 🌟',
    'UNDER_REVIEW': 'Under Review 📋',
    'IN_REVIEW': 'Under Review 📋',
    'SELECTED': 'Selected 🎉',
    'REVIEWING': 'Under Review 📋',
    'INTERVIEW': 'Interview Scheduled 🎯',
    'ACCEPTED': 'Offer / Accepted 🎉',
    'REJECTED': 'Application Update'
  }[newStatus] || newStatus;

  const mailOptions = {
    from: DEFAULT_FROM,
    to: seekerEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `Application Update: ${statusLabel} for ${jobTitle} at ${companyName}`,
    headers: {
      'X-Entity-Ref-ID': `STATUS-UPDATE-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 15px;">
          <tr>
            <td align="center">
              <table width="100%" style="max-width:540px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #e2e8f0;">
                <tr>
                  <td style="background-color:#080809;padding:24px 32px;text-align:center;">
                    <span style="color:#b2c359;font-weight:900;font-size:20px;letter-spacing:1px;">TORBIT</span>
                    <span style="color:#ffffff;font-weight:700;font-size:20px;letter-spacing:1px;"> REALTY</span>
                    <p style="margin:4px 0 0 0;color:#94a3b8;font-size:11px;font-weight:500;">Career Application Updates</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:32px;">
                    <h2 style="margin:0 0 16px 0;font-size:18px;color:#0f172a;font-weight:800;">
                      Application Status Update
                    </h2>
                    <p style="margin:0 0 20px 0;font-size:13px;color:#475569;line-height:1.6;">
                      Hello <strong>${escapeHtml(seekerName || 'Job Seeker')}</strong>, the hiring team at <strong>${escapeHtml(companyName)}</strong> has updated the status of your application:
                    </p>
                    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin-bottom:24px;text-align:center;">
                      <div style="font-size:12px;color:#64748b;margin-bottom:6px;font-weight:600;">Position & Enterprise:</div>
                      <div style="font-size:15px;color:#0f172a;font-weight:800;margin-bottom:12px;">${escapeHtml(jobTitle)} • ${escapeHtml(companyName)}</div>
                      <div style="display:inline-block;padding:6px 18px;background:${newStatus === 'SHORTLISTED' ? '#ecfccb' : newStatus === 'REJECTED' ? '#fee2e2' : '#e0f2fe'};color:${newStatus === 'SHORTLISTED' ? '#3f6212' : newStatus === 'REJECTED' ? '#991b1b' : '#0369a1'};border-radius:24px;font-size:13px;font-weight:800;letter-spacing:0.5px;">
                        ${statusLabel}
                      </div>
                    </div>
                    <div style="text-align:center;">
                      <a href="http://localhost:3000/job-seeker/dashboard" style="display:inline-block;background:#0f172a;color:#ffffff;padding:12px 28px;border-radius:10px;text-decoration:none;font-weight:700;font-size:13px;">
                        View in Job Seeker Dashboard
                      </a>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;padding:16px;text-align:center;font-size:11px;color:#94a3b8;border-top:1px solid #f1f5f9;">
                    Torbit Realty Job Applications Engine
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };
  return transporter.sendMail(mailOptions);
}

/**
 * 11. Send instant match notification email when a new job matching an alert is posted
 */
async function sendNewJobAlertMatchEmail({ seekerEmail, seekerName, alertTitle, job }) {
  if (!seekerEmail) return null;
  const mailOptions = {
    from: DEFAULT_FROM,
    to: seekerEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `New Job Match: "${job.title}" matching your alert "${alertTitle}"`,
    headers: {
      'X-Entity-Ref-ID': `JOB-ALERT-MATCH-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 15px;">
          <tr>
            <td align="center">
              <table width="100%" style="max-width:540px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #e2e8f0;">
                <tr>
                  <td style="background-color:#080809;padding:24px 32px;text-align:center;">
                    <span style="color:#b2c359;font-weight:900;font-size:20px;letter-spacing:1px;">TORBIT</span>
                    <span style="color:#ffffff;font-weight:700;font-size:20px;letter-spacing:1px;"> REALTY</span>
                    <p style="margin:4px 0 0 0;color:#94a3b8;font-size:11px;font-weight:500;">Instant Job Alert Match</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:32px;">
                    <div style="display:inline-block;padding:4px 12px;background:#fef3c7;color:#92400e;border-radius:20px;font-size:11px;font-weight:700;margin-bottom:12px;">
                      NEW MATCHING OPENING
                    </div>
                    <h2 style="margin:0 0 16px 0;font-size:18px;color:#0f172a;font-weight:800;">
                      ${escapeHtml(job.title)}
                    </h2>
                    <p style="margin:0 0 20px 0;font-size:13px;color:#475569;line-height:1.6;">
                      Hello <strong>${escapeHtml(seekerName || 'Job Seeker')}</strong>, a new real estate opening matching your saved alert <strong>"${escapeHtml(alertTitle)}"</strong> has just been published:
                    </p>
                    <table width="100%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:24px;font-size:13px;">
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;width:120px;">Role:</td><td style="padding:6px 0;color:#0f172a;font-weight:700;">${escapeHtml(job.title)}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Enterprise:</td><td style="padding:6px 0;color:#0f172a;font-weight:700;">${escapeHtml(job.companyName || 'Verified Real Estate Developer')}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Location:</td><td style="padding:6px 0;color:#0f172a;">${escapeHtml(job.location || 'India')}</td></tr>
                      <tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Job Type:</td><td style="padding:6px 0;color:#0f172a;">${escapeHtml(job.jobType || 'Full Time')} • ${escapeHtml(job.workMode || 'On-site')}</td></tr>
                      ${job.salaryMin ? `<tr><td style="padding:6px 0;color:#64748b;font-weight:600;">Compensation:</td><td style="padding:6px 0;color:#0f172a;">₹${job.salaryMin.toLocaleString('en-IN')} - ₹${job.salaryMax ? job.salaryMax.toLocaleString('en-IN') : 'Competitive'}</td></tr>` : ''}
                    </table>
                    <div style="text-align:center;">
                      <a href="http://localhost:3000/jobs?q=${encodeURIComponent(job.title)}" style="display:inline-block;background:#658A0D;color:#ffffff;padding:12px 28px;border-radius:10px;text-decoration:none;font-weight:700;font-size:13px;">
                        View Opening & Apply Now
                      </a>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;padding:16px;text-align:center;font-size:11px;color:#94a3b8;border-top:1px solid #f1f5f9;">
                    Torbit Realty Instant Job Matching Engine
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };
  return transporter.sendMail(mailOptions);
}

/**
 * 12. Send confirmation email when a user subscribes to Job Alerts from the dashboard
 */
async function sendNewsletterJobAlertConfirmationEmail({ email, recipientName = 'Job Seeker' }) {
  if (!email) return null;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const mailOptions = {
    from: DEFAULT_FROM,
    to: email,
    replyTo: "torbitinsights@gmail.com",
    subject: `🔔 Job Alerts Activated: Welcome to Torbit Realty Job Alerts!`,
    headers: {
      'X-Entity-Ref-ID': `NEWSLETTER-SUB-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Job Alerts Activated</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Premier Real Estate Career Intelligence & Opportunities
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px 32px 24px 32px;">
                    <div style="display: inline-block; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 20px; padding: 4px 12px; margin-bottom: 12px;">
                      <span style="color: #059669; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                        ✓ Subscribed Successfully
                      </span>
                    </div>

                    <h1 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                      You're Now Subscribed to Real Estate Job Alerts!
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Hello <strong>${escapeHtml(recipientName || 'Job Seeker')}</strong>,
                    </p>
                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Thank you for subscribing to Torbit Realty Job Alerts. Whenever top builders, developers, IPCs, and real estate consultancies publish new job openings, you will receive notifications directly in your inbox.
                    </p>

                    <!-- Feature Box -->
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin: 0 0 24px 0;">
                      <h3 style="margin: 0 0 10px 0; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
                        What You Get:
                      </h3>
                      <ul style="margin: 0; padding-left: 18px; color: #475569; font-size: 12px; line-height: 1.8;">
                        <li><strong>Instant Job Alerts:</strong> Direct emails as soon as relevant openings are published.</li>
                        <li><strong>Top Enterprises:</strong> Roles from DLF, Godrej, SOBHA, Emaar, Prestige, and leading IPCs.</li>
                        <li><strong>Direct Applications:</strong> Fast, one-click access to review requirements and apply.</li>
                      </ul>
                    </div>

                    <!-- CTA Button -->
                    <div style="text-align: center; margin: 24px 0;">
                      <a href="${frontendUrl}/jobs" 
                         style="background-color: #b2c359; color: #080809; font-size: 13px; font-weight: 800; padding: 12px 30px; text-decoration: none; border-radius: 10px; display: inline-block; box-shadow: 0 2px 8px rgba(178, 195, 89, 0.4);">
                        Browse Current Openings →
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 6px 0; font-size: 11px; color: #94a3b8; font-weight: 600;">
                      © ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.
                    </p>
                    <p style="margin: 0; font-size: 10px; color: #94a3b8;">
                      You received this email because you subscribed on <a href="${frontendUrl}" style="color: #b2c359; text-decoration: none;">Torbit Realty</a>.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };
  return transporter.sendMail(mailOptions);
}

/**
 * 13. Send broadcast notification email when a new job opportunity is posted
 */
async function sendJobAlertBroadcastEmail({ toEmail, recipientName = 'Job Seeker', job }) {
  if (!toEmail || !job) return null;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const companyTitle = job.companyName || (job.company && job.company.companyName) || 'Top Real Estate Enterprise';
  const jobUrl = `${frontendUrl}/jobs?q=${encodeURIComponent(job.title)}`;

  let salaryDisplay = 'Competitive / Industry Standard';
  if (job.hideSalary) {
    salaryDisplay = 'Best in Industry';
  } else if (job.salaryMin && job.salaryMax) {
    salaryDisplay = `₹${Number(job.salaryMin).toLocaleString('en-IN')} - ₹${Number(job.salaryMax).toLocaleString('en-IN')}`;
  } else if (job.salaryMin) {
    salaryDisplay = `₹${Number(job.salaryMin).toLocaleString('en-IN')}+`;
  }

  const expDisplay = (job.expMin !== undefined && job.expMax !== undefined) 
    ? `${job.expMin} - ${job.expMax} Years` 
    : (job.expMin ? `${job.expMin}+ Years` : 'Open');

  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    replyTo: "torbitinsights@gmail.com",
    subject: `🔔 New Job Opening: ${job.title} at ${companyTitle}`,
    headers: {
      'X-Entity-Ref-ID': `JOB-BROADCAST-${Date.now()}`
    },
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Job Opening Alert</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f6f8; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
                
                <!-- Brand Header -->
                <tr>
                  <td style="background-color: #080809; padding: 24px 32px; text-align: center;">
                    <div style="display: inline-block;">
                      <span style="color: #b2c359; font-weight: 900; font-size: 20px; letter-spacing: 1px;">TORBIT</span>
                      <span style="color: #ffffff; font-weight: 700; font-size: 20px; letter-spacing: 1px;"> REALTY</span>
                    </div>
                    <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 11px; font-weight: 500; letter-spacing: 0.5px;">
                      Instant Job Alert Notification
                    </p>
                  </td>
                </tr>

                <!-- Content Body -->
                <tr>
                  <td style="padding: 32px;">
                    <div style="display: inline-block; padding: 4px 12px; background: #ecfccb; color: #365314; border-radius: 20px; font-size: 11px; font-weight: 800; margin-bottom: 12px;">
                      NEW REAL ESTATE OPPORTUNITY
                    </div>
                    
                    <h2 style="margin: 0 0 6px 0; font-size: 20px; color: #0f172a; font-weight: 800; line-height: 1.3;">
                      ${escapeHtml(job.title)}
                    </h2>
                    <div style="font-size: 14px; font-weight: 700; color: #658a0d; margin-bottom: 16px;">
                      🏢 ${escapeHtml(companyTitle)}
                    </div>

                    <p style="margin: 0 0 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                      Hello <strong>${escapeHtml(recipientName || 'Job Seeker')}</strong>, a new verified real estate job opening has just been posted on Torbit Realty:
                    </p>

                    <!-- Job Details Table -->
                    <table width="100%" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 24px; font-size: 13px;">
                      <tr>
                        <td style="padding: 6px 0; color: #64748b; font-weight: 600; width: 120px;">Role:</td>
                        <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">${escapeHtml(job.title)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Enterprise:</td>
                        <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">${escapeHtml(companyTitle)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Location:</td>
                        <td style="padding: 6px 0; color: #0f172a;">📍 ${escapeHtml(job.location || 'India')}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Experience:</td>
                        <td style="padding: 6px 0; color: #0f172a;">💼 ${expDisplay}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Job Type:</td>
                        <td style="padding: 6px 0; color: #0f172a;">${escapeHtml(job.jobType || 'Full Time')} • ${escapeHtml(job.workMode || 'On-site')}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Compensation:</td>
                        <td style="padding: 6px 0; color: #059669; font-weight: 700;">${salaryDisplay}</td>
                      </tr>
                    </table>

                    <!-- CTA Button -->
                    <div style="text-align: center; margin: 20px 0;">
                      <a href="${jobUrl}" 
                         style="display: inline-block; background: #658A0D; color: #ffffff; padding: 13px 32px; border-radius: 10px; text-decoration: none; font-weight: 800; font-size: 13px; box-shadow: 0 4px 12px rgba(101, 138, 13, 0.3);">
                        View Opening & Apply Now →
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background: #f8fafc; padding: 18px 24px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #f1f5f9;">
                    <p style="margin: 0 0 4px 0;">© ${new Date().getFullYear()} Torbit Realty Pvt. Ltd. All rights reserved.</p>
                    <p style="margin: 0;">You received this job alert because you subscribed on Torbit Realty.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };
  return transporter.sendMail(mailOptions);
}

/**
 * Asks a company for more KYC information (sent when an admin uses "Request info").
 */
async function sendCompanyInfoRequestEmail(toEmail, companyName, message) {
  const loginUrl = process.env.FRONTEND_URL || "https://jobs.torbbitrealty.com";
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    subject: "Action Needed: More Information for Your Company Verification - Torbit Realty",
    text: `Dear ${companyName || "Employer"} Team,\n\nOur verification team needs a little more information to approve your company account on Torbit Realty.\n\nWhat we need: ${message}\n\nPlease reply to this email with the requested details or documents, or contact torbitinsights@gmail.com.\n\nBest regards,\nTorbit Realty Compliance Team`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; background-color: #f8fafc; padding: 24px;">
        <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background-color: #0c1424; color: #ffffff; padding: 20px 24px; font-size: 18px; font-weight: 700;">More information needed</div>
          <div style="padding: 24px; color: #334155; font-size: 14px; line-height: 1.6;">
            <p style="margin: 0 0 12px;">Dear <strong>${escapeHtml(companyName || "Employer")}</strong> Team,</p>
            <p style="margin: 0 0 12px;">Our verification team needs a little more information to approve your company account on Torbit Realty.</p>
            <div style="background-color: #f8fafc; border-left: 4px solid #b2c359; padding: 12px 14px; margin: 16px 0; color: #0f172a;">
              <strong>What we need:</strong><br>${escapeHtml(message).replace(/\n/g, "<br>")}
            </div>
            <p style="margin: 0 0 12px;">Please reply to this email with the requested details or documents, or contact <a href="mailto:torbitinsights@gmail.com" style="color: #4d5a12;">torbitinsights@gmail.com</a>.</p>
            <p style="margin: 16px 0 0;">Best regards,<br>Torbit Realty Compliance Team</p>
          </div>
          <div style="padding: 12px 24px; background-color: #f1f5f9; color: #94a3b8; font-size: 11px;">© ${new Date().getFullYear()} Torbit Realty · <a href="${loginUrl}" style="color: #94a3b8;">${loginUrl.replace(/^https?:\/\//, "")}</a></div>
        </div>
      </div>`
  };
  return transporter.sendMail(mailOptions);
}

/**
 * Invites a new administrator (Settings → Administrators) with a temporary password.
 */
async function sendAdminInviteEmail(toEmail, name, roleLabel, temporaryPassword, loginUrl) {
  const mailOptions = {
    from: DEFAULT_FROM,
    to: toEmail,
    subject: "You've been added as a Torbit Realty administrator",
    text: `Hello ${name || "there"},\n\nYou have been added as an administrator on Torbit Realty with the role: ${roleLabel}.\n\nSign in: ${loginUrl}\nEmail: ${toEmail}\nTemporary password: ${temporaryPassword}\n\nPlease sign in and change your password using "Forgot password" on the login page.\n\nIf you did not expect this email, contact torbitinsights@gmail.com.\n\nTorbit Realty`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; background-color: #f8fafc; padding: 24px;">
        <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background-color: #0c1424; color: #ffffff; padding: 20px 24px; font-size: 18px; font-weight: 700;">Administrator access</div>
          <div style="padding: 24px; color: #334155; font-size: 14px; line-height: 1.6;">
            <p style="margin: 0 0 12px;">Hello <strong>${escapeHtml(name || "there")}</strong>,</p>
            <p style="margin: 0 0 12px;">You have been added as an administrator on Torbit Realty with the role <strong>${escapeHtml(roleLabel)}</strong>.</p>
            <table style="width: 100%; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; font-size: 13px; margin: 12px 0;">
              <tr><td style="color: #64748b; width: 150px; padding: 4px 0;">Sign in</td><td><a href="${escapeHtml(loginUrl)}" style="color: #4d5a12; font-weight: 700;">${escapeHtml(loginUrl.replace(/^https?:\/\//, ""))}</a></td></tr>
              <tr><td style="color: #64748b; padding: 4px 0;">Email</td><td style="font-weight: 700; color: #0f172a;">${escapeHtml(toEmail)}</td></tr>
              <tr><td style="color: #64748b; padding: 4px 0;">Temporary password</td><td style="font-family: monospace; font-weight: 700; color: #0f172a;">${escapeHtml(temporaryPassword)}</td></tr>
            </table>
            <p style="margin: 0 0 12px;">Please sign in and set your own password with <strong>Forgot password</strong> on the login page.</p>
            <p style="margin: 0; color: #64748b; font-size: 12px;">If you did not expect this email, contact torbitinsights@gmail.com.</p>
          </div>
        </div>
      </div>`
  };
  return transporter.sendMail(mailOptions);
}

module.exports = {
  transporter,
  sendOtpEmail,
  sendPasswordResetOtpEmail,
  sendCompanyApprovalEmail,
  sendCompanyRejectionEmail,
  sendCompanyRegistrationAckEmail,
  sendJobAlertConfirmationEmail,
  sendMatchedJobsAlertEmail,
  sendAdminCompanyApprovalAlertEmail,
  sendCompanyNewApplicantEmail,
  sendApplicantStatusUpdateEmail,
  sendNewJobAlertMatchEmail,
  sendNewsletterJobAlertConfirmationEmail,
  sendJobAlertBroadcastEmail,
  sendCompanyInfoRequestEmail,
  sendAdminInviteEmail
};



