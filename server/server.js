import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { testConnection } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { sendSuccess } from './utils/apiResponse.js';
import authRoutes from './routes/authRoutes.js';
import specialRoutes from './routes/specialRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

const allowedOrigins = [env.cors.managerDashboardOrigin, env.cors.customerWebsiteOrigin];

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(`/${env.uploads.dir}`, express.static(path.join(__dirname, env.uploads.dir)));

app.get('/api/health', (req, res) => {
  sendSuccess(res, { message: 'API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/specials', specialRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await testConnection();
    console.log('Database connection established.');
  } catch (err) {
    console.error('Failed to connect to the database:', err.message);
    process.exit(1);
  }

  app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port} (${env.nodeEnv}).`);
  });
}

start();
