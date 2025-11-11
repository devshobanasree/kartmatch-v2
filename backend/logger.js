// ESM and TypeScript
import errsole from 'errsole';
import ErrsoleMongoDB from 'errsole-mongodb';

const isDev = process.env.NODE_ENV === 'development' ? true : false;

const mongoURI = process.env.DATABASE_URL.replace(
  '<db_password>',
  process.env.PASSWORD
);

console.log('Environment:', process.env.NODE_ENV);

errsole.initialize({
  storage: new ErrsoleMongoDB(mongoURI, 'errsole-logs', {
    collectionPrefix: 'kartmatch',
  }),
  appName: 'kart-match',
  enableDashboard: true,
  enableConsole: true,
  environmentName: isDev ? 'development' : 'production',
  enableConsoleOutput: true,
  path: '/logs',
  port: process.env.ERRSOLE_PORT,
  exitOnException: false,
  collectLogs: ['error', 'info', 'meta'],
});

export default errsole;
