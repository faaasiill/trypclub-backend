const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&display=swap";

const logoSVG = `
<svg width="148" height="32" viewBox="0 0 148 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="16" cy="14" r="12" fill="rgba(255,253,240,0.18)"/>
  <circle cx="16" cy="14" r="6" fill="#FFFDF0"/>
  <circle cx="16" cy="14" r="2.5" fill="#13B176"/>
  <path d="M16 27 L11.5 18 Q16 22 20.5 18 Z" fill="rgba(255,253,240,0.28)"/>
  <text x="36" y="21"
    font-family="'Bricolage Grotesque',Arial,sans-serif"
    font-weight="800"
    font-size="17"
    letter-spacing="-0.04em"
    fill="#FFFDF0"
  >TRYPCLUB</text>
</svg>`;

export function verificationEmailTemplate(otp: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="${FONT_URL}" rel="stylesheet"/>
  <title>Verify Your Email — TRYPCLUB</title>
</head>
<body style="
  margin:0; padding:0;
  background:#FFFDF0;
  font-family:'Bricolage Grotesque',Arial,sans-serif;
  -webkit-font-smoothing:antialiased;
">

  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background:#FFFDF0; padding:48px 16px;">
    <tr><td align="center">

      <table width="480" cellpadding="0" cellspacing="0" border="0" style="
        max-width:480px; width:100%;
        background:#ffffff;
        border-radius:50px;
        overflow:hidden;
        border:1.5px solid #dce8e3;
        box-shadow:0 12px 48px rgba(19,177,118,0.10);
      ">

        <!-- ── HEADER ── -->
        <tr>
          <td style="
            background:#13B176;
            padding:32px 40px 28px;
          ">
            ${logoSVG}
            <p style="
              margin:10px 0 0;
              font-size:11px;
              font-weight:600;
              letter-spacing:0.08em;
              color:rgba(255,253,240,0.60);
              text-transform:uppercase;
            ">Travel · Connect · Explore</p>
          </td>
        </tr>

        <!-- ── BODY ── -->
        <tr>
          <td style="padding:40px 40px 32px;">

            <h1 style="
              margin:0 0 14px;
              font-size:28px;
              font-weight:800;
              letter-spacing:-0.05em;
              color:#0a0a0a;
              line-height:1.08;
            ">Verify your<br/>email address.</h1>

            <p style="
              margin:0;
              font-size:14px;
              font-weight:500;
              letter-spacing:-0.02em;
              color:#5a6370;
              line-height:1.65;
            ">
              Welcome to <strong style="color:#13B176;">TRYPCLUB</strong> —
              where strangers become travel companions.
              Enter the code below to activate your account.
            </p>

            <!-- OTP -->
            <table width="100%" cellpadding="0" cellspacing="0" border="0"
              style="margin:32px 0 0;">
              <tr><td align="center">
                <div style="
                  display:inline-block;
                  background:#FFFDF0;
                  border:2px solid #13B176;
                  border-radius:20px;
                  padding:18px 36px;
                ">
                  <span style="
                    font-family:'Bricolage Grotesque',Arial,sans-serif;
                    font-size:42px;
                    font-weight:800;
                    letter-spacing:0.20em;
                    color:#0a0a0a;
                    display:block;
                  ">${otp}</span>
                </div>
              </td></tr>
            </table>

            <!-- Expiry -->
            <p style="
              text-align:center;
              margin:16px 0 28px;
              font-size:12px;
              font-weight:600;
              letter-spacing:-0.01em;
              color:#aaa;
            ">
              This code expires in
              <strong style="color:#13B176;">10 minutes</strong>
            </p>

            <!-- Divider -->
            <div style="height:1px; background:#eef0ec; margin-bottom:24px;"></div>

            <!-- Notice -->
            <div style="
              background:#f2fbf7;
              border-left:3px solid #13B176;
              border-radius:0 12px 12px 0;
              padding:14px 18px;
              font-size:13px;
              font-weight:500;
              letter-spacing:-0.02em;
              color:#1a5c3e;
              line-height:1.55;
            ">
              Didn't create an account? You can safely ignore this email —
              nothing will happen without verification.
            </div>

          </td>
        </tr>

        <!-- ── FOOTER ── -->
        <tr>
          <td style="
            background:#f8faf9;
            border-top:1.5px solid #eef0ec;
            padding:22px 40px;
            text-align:center;
          ">
            <p style="
              margin:0;
              font-size:11px;
              font-weight:500;
              letter-spacing:-0.01em;
              color:#b0b8b4;
              line-height:1.9;
            ">
              © ${new Date().getFullYear()} TRYPCLUB. All rights reserved.<br/>
              You're receiving this because you registered an account with us.<br/>
              <span style="color:#13B176;">support@trypclub.com</span>
            </p>
          </td>
        </tr>

      </table>

    </td></tr>
  </table>

</body>
</html>`;
}