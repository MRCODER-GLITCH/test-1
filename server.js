const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Server-side database file
const DATA_FILE = path.join(__dirname, 'submissions.json');

// Ensure database file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Helper: Read submissions
function readSubmissions() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw) || [];
  } catch (err) {
    return [];
  }
}

// Helper: Save submissions
function saveSubmissions(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Admin Credentials (KEPT STRICTLY ON SERVER - NEVER SENT TO CLIENT)
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'CodeError#2026!AdminSecured';

// Active Session Tokens (In-Memory)
const activeTokens = new Set();

// Middleware: Require Auth
function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.replace(/^Bearer\s+/i, '');
  if (token && activeTokens.has(token)) {
    return next();
  }
  return res.status(401).json({ success: false, error: 'Unauthorized' });
}

// ── API ENDPOINTS ──

// 1. Admin Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = crypto.randomBytes(32).toString('hex');
    activeTokens.add(token);
    return res.json({ success: true, token });
  }
  return res.status(401).json({ success: false, error: 'Invalid username or password' });
}
);

// 2. Submit Project Form (Public)
app.post('/api/submissions', (req, res) => {
  const { name, email, phone, project_type, budget, currency, details } = req.body;
  const submissions = readSubmissions();
  
  const newSubmission = {
    id: Date.now().toString(),
    name: name || '',
    email: email || '',
    phone: phone || '',
    project_type: project_type || '',
    budget: budget || '',
    currency: currency || 'INR',
    details: details || '',
    timestamp: new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'medium' }),
    status: ''
  };

  submissions.unshift(newSubmission);
  saveSubmissions(submissions);

  res.json({ success: true, message: 'Submission saved successfully' });
});

// 3. Get All Submissions (Protected)
app.get('/api/submissions', requireAuth, (req, res) => {
  const submissions = readSubmissions();
  res.json({ success: true, submissions });
});

// 4. Update Submission Status (Protected)
app.put('/api/submissions/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const submissions = readSubmissions();
  
  const item = submissions.find(s => s.id === id);
  if (item) {
    item.status = status;
    saveSubmissions(submissions);
    return res.json({ success: true });
  }
  res.status(404).json({ success: false, error: 'Submission not found' });
});

// 4.5 Delete Specific Submission (Protected)
app.delete('/api/submissions/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  let submissions = readSubmissions();
  
  const initialLength = submissions.length;
  submissions = submissions.filter(s => s.id !== id);
  
  if (submissions.length < initialLength) {
    saveSubmissions(submissions);
    return res.json({ success: true });
  }
  res.status(404).json({ success: false, error: 'Submission not found' });
});

// 5. Clear All Submissions (Protected)
app.delete('/api/submissions', requireAuth, (req, res) => {
  saveSubmissions([]);
  res.json({ success: true });
});

// Serve static assets from root directory
app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`🚀 Code_Error Server running on http://localhost:${PORT}`);
  console.log(`📊 Admin Dashboard available at http://localhost:${PORT}/excel_site/`);
  console.log(`===================================================`);
});
