import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import routes from '../routes/index.js';
import ErrorHandler from '../middlewares/error.js';

const app = express();

// di Vercel, alamat pengunjung dibaca dari proxy
app.set('trust proxy', 1);

// hanya alamat frontend yang boleh memanggil API dari browser
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(routes);
app.use(ErrorHandler);

export default app;
