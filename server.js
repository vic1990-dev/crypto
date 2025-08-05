const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Example signup route (keep your email + WhatsApp code here)
app.post('/signup', async (req, res) => {
  // Handle signup data
  res.json({ message: 'Signup received' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

const multer = require('multer');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const dotenv = require('dotenv');
const fs = require('fs');

dotenv.config();
const upload = multer({ dest: 'uploads/' });

// Serve HTML
app.use(express.static(__dirname + '/public'));

// Twilio Client
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Handle Signup Form
app.post('/send-signup', upload.single('photo'), async (req, res) => {
  try {
    const { name, email } = req.body;
    const photoPath = req.file ? path.join(__dirname, req.file.path) : null;

    // Email transport
    const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


    // Email content
    let mailOptions = {
      from: `"Crypto Platform" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: "New Signup - Crypto Platform",
      text: `New signup details:\n\nName: ${name}\nEmail: ${email}`,
      attachments: photoPath ? [{ filename: req.file.originalname, path: photoPath }] : []
    };

    await transporter.sendMail(mailOptions);

    // WhatsApp message
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: `whatsapp:${process.env.ADMIN_WHATSAPP}`,
      body: `New signup!\nName: ${name}\nEmail: ${email}`
    });

    // Delete photo from server after sending
    if (photoPath) fs.unlinkSync(photoPath);

    res.json({ success: true, message: 'Signup sent to email & WhatsApp' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error sending signup data' });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});
