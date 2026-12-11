// Entry point: load env, connect MongoDB, initialize Firebase Admin, then start HTTP server
const env = require('./config/env');
const connectDB = require('./config/db');
require('./config/firebase');
const app = require('./app');

(async () => {
  await connectDB();
  app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
})();
