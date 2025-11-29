const express = require('express');
const colors = require('colors');
const cors = require('cors');
const connectDB = require('./config/db');
const dotenv = require('dotenv');
dotenv.config();

// Routes
const userRoutes = require('./routes/userRoutes');
const dataRoutes = require('./routes/dataRoutes');
const orderRoutes = require('./routes/orderRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const imageRoutes = require('./routes/imageRoutes');


connectDB();

const app = express();

// CORS configuration - allow cdn subdomain
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5000',
    'https://kit4elite.com',
    'https://cdn.kit4elite.com',
    /\.kit4elite\.com$/
  ],
  credentials: true
}));

app.use(express.json());

// Subdomain routing middleware
app.use((req, res, next) => {
  const host = req.get('host');
  
  // Check if request is from cdn subdomain
  if (host && (host.startsWith('cdn.') || host === 'cdn.kit4elite.com' || host === 'cdn.localhost:5000')) {
    // Route all cdn requests to image routes
    return imageRoutes(req, res, next);
  }
  
  next();
});

// Regular API routes
app.use('/api/users', userRoutes);
app.use('/api', dataRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);

// Fallback for non-subdomain image access
app.use('/api/images', imageRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold);
});