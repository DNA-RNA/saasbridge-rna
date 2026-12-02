import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import analyzeRouter from './routes/analyze.js';
import searchRouter from './routes/search.js';
import marketplaceRouter from './routes/marketplace.js';
import videoRouter from './routes/video.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:5174',
    /\.vercel\.app$/,
  ],
  credentials: true,
}));

app.use(express.json());

app.get('/api/health', (_, res) => res.json({ ok: true, ts: new Date().toISOString() }));

app.use('/api/analyze', analyzeRouter);
app.use('/api/search', searchRouter);
app.use('/api/marketplace', marketplaceRouter);
app.use('/api/video', videoRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Sunucu hatası' });
});

app.listen(PORT, () => {
  console.log(`SaasBridge API — http://localhost:${PORT}`);
});

export default app;
