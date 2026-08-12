const app = require('./app');
const env = require('./config/env');

const server = app.listen(env.PORT, () => {
  console.log('============================================');
  console.log('  Auth Starter API berjalan!');
  console.log(`  Server : http://localhost:${env.PORT}`);
  console.log(`  Docs   : http://localhost:${env.PORT}/api-docs`);
  console.log(`  Health : http://localhost:${env.PORT}/health`);
  console.log('============================================');
});

module.exports = server;
