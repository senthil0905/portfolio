const express = require('express');
const path = require('path');
// Node 18+ has native fetch globally, no import needed

const app = express();
const PORT = process.env.PORT || 3001;

// Brevo Configuration — API key must be provided via the BREVO_API_KEY environment variable
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

// Email Configuration
const EMAIL_CONFIG = {
  sender: {
    name: 'Senthil Portfolio',
    email: 'user.psenthil@gmail.com'  // Must be verified in Brevo
  },
  recipient: {
    email: 'senthilmtp2007@gmail.com',  // Where you receive notifications
    name: 'Senthil'
  },
  templateId: 1  // Your Brevo template ID
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname))); // Serve portfolio files

// CORS for local development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!BREVO_API_KEY) {
    console.error('BREVO_API_KEY environment variable is not set');
    return res.status(500).json({
      success: false,
      error: 'Email service is not configured. Please try again later.'
    });
  }

  // Validation
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Invalid email format' });
  }

  const basePayload = {
    sender: {
      name: 'Senthil Portfolio',
      email: 'user.psenthil@gmail.com'  // Must be verified sender in Brevo
    },
    templateId: Number(process.env.BREVO_TEMPLATE_ID) || 1,
    params: {
      name: name,
      email: email,
      message: message,
      submitted_at: new Date().toLocaleString()
    }
  };

  // Email 1: Notification to you
  const notifyPayload = {
    ...basePayload,
    to: [{
      email: 'senthilmtp2007@gmail.com',  // Your email to receive notifications
      name: 'Senthil'
    }]
  };

  // Email 2: Auto-reply to user
  const autoReplyPayload = {
    ...basePayload,
    to: [{
      email: email,  // User's email
      name: name
    }],
    templateId: Number(process.env.BREVO_TEMPLATE_ID) || 1  // Use same template or create a separate auto-reply template
  };

  try {
    // Send notification to you
    const notifyResponse = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY,
        'Accept': 'application/json'
      },
      body: JSON.stringify(notifyPayload)
    });

    // Send auto-reply to user
    const autoReplyResponse = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY,
        'Accept': 'application/json'
      },
      body: JSON.stringify(autoReplyPayload)
    });

    const notifyData = await notifyResponse.json();
    const autoReplyData = await autoReplyResponse.json();

    if (!notifyResponse.ok || !autoReplyResponse.ok) {
      console.error('Brevo API Error:', { notifyData, autoReplyData });
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to send email. Please try again later.',
        details: { notifyData, autoReplyData }
      });
    }

    console.log('Notification email sent:', notifyData);
    console.log('Auto-reply sent:', autoReplyData);
    res.json({ success: true, message: 'Message sent successfully!' });

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error. Please try again later.' 
    });
  }
});

// Serve index.html for all other routes (SPA fallback)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Portfolio server running on port ${PORT}`);
  if (BREVO_API_KEY) {
    console.log('📧 Brevo API configured');
  } else {
    console.warn('⚠️  BREVO_API_KEY is not set — the contact form will not work!');
  }
});