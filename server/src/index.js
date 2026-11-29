require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const authRoutes = require('./routes/auth');
const workerRoutes = require('./routes/workers');
const { seedIfEmpty } = require('./seed');

const PORT = process.env.PORT || 5050;

async function connectDatabase() {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    return;
  }

  const memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(memoryServer.getUri());
  console.log('Using in-memory MongoDB. Set MONGO_URI to keep data between restarts.');
}

async function start() {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'dev-only-skillfind-secret';
  }

  await connectDatabase();
  await seedIfEmpty();

  const app = express();
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || 'http://127.0.0.1:4300',
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api/auth', authRoutes);
  app.use('/api/workers', workerRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  });

  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start API', error);
  process.exit(1);
});
