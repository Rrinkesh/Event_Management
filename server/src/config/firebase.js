const { initializeApp, cert, getApps } = require('firebase-admin/app');
const env = require('./env');

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: env.firebase.projectId,
      clientEmail: env.firebase.clientEmail,
      privateKey: env.firebase.privateKey,
    }),
  });
}

module.exports = require('firebase-admin/app');