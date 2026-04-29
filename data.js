require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8001;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json());

// Global request logger
app.use((req, res, next) => {
  console.log(`[API REQUEST] ${req.method} ${req.path}`);
  if (req.method === 'PUT' || req.method === 'POST') {
    console.log(` - body:`, req.body);
  }
  next();
});

// Main Health Check
app.get('/healthz', (_, res) => res.send('ok'));

// Mount Routes
app.use('/api/camps', require('./src/routes/camps'));
app.use('/api/doctors', require('./src/routes/doctors'));
app.use('/api/patients', require('./src/routes/patients'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/usersbm', require('./src/routes/usersbm'));
app.use('/api/upload', require('./src/routes/upload'));

// Error handling to prevent crashing entirely on unhandled promises
app.use((err, req, res, next) => {
  console.error('Unhandled JSON/App Error:', err);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});