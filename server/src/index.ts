import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { interviewRouter } from './routes/interview';


console.log('Environment check - API Key exists:', !!process.env.ANTHROPIC_API_KEY);
console.log('API Key starts with:', process.env.ANTHROPIC_API_KEY?.substring(0, 10) + '...');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/interview', interviewRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Interview API is running' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});