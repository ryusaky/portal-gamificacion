const nodemailer = require('nodemailer');
require('dotenv').config();

// Configurar transporter de email
const createTransporter = () => {
  // Si se usa Gmail
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  // Para otros servidores SMTP (Mailtrap, Yachay.lat, etc.)
  const config = {
    host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.EMAIL_PORT) || 2525,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  };

  // Si se especifica EMAIL_SECURE=true, usar SSL/TLS
  if (process.env.EMAIL_SECURE === 'true') {
    config.secure = true; // true para puerto 465, false para otros puertos
  }

  return nodemailer.createTransport(config);
};

const transporter = createTransporter();

// Enviar email de verificación
const sendVerificationEmail = async (email, username, verificationToken) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

  const mailOptions = {
    from: `"Plataforma de Capacitación" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: '✅ Verifica tu cuenta - Plataforma de Capacitación',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .container {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 40px;
            border-radius: 10px;
            color: white;
          }
          .content {
            background: white;
            padding: 30px;
            border-radius: 8px;
            color: #333;
            margin-top: 20px;
          }
          .button {
            display: inline-block;
            padding: 15px 30px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 20px 0;
          }
          .footer {
            margin-top: 20px;
            font-size: 12px;
            color: #999;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🎓 Bienvenido a la Plataforma de Capacitación</h1>
          <div class="content">
            <h2>¡Hola ${username}!</h2>
            <p>Gracias por registrarte en nuestra plataforma de capacitación.</p>
            <p>Para completar tu registro y comenzar a aprender, necesitamos verificar tu dirección de correo electrónico.</p>
            <p>Haz clic en el siguiente botón para verificar tu cuenta:</p>
            <center>
              <a href="${verificationUrl}" class="button">Verificar mi cuenta</a>
            </center>
            <p>O copia y pega este enlace en tu navegador:</p>
            <p style="word-break: break-all; color: #667eea;">${verificationUrl}</p>
            <p><strong>Este enlace es válido por 24 horas.</strong></p>
            <p>Si no creaste esta cuenta, puedes ignorar este correo.</p>
          </div>
          <div class="footer">
            <p>© 2026 Plataforma de Capacitación. Todos los derechos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email de verificación enviado a: ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Error al enviar email:', error);
    throw error;
  }
};

module.exports = {
  sendVerificationEmail
};
