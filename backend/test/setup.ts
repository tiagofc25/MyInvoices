require('tsconfig-paths/register');
import { DataSource } from 'typeorm';
import { AppEntities } from '../src/entities/index';
import * as dns from 'dns';

async function getDbHost(): Promise<string> {
  return new Promise((resolve) => {
    dns.lookup('dbms', (err) => {
      if (err) {
        resolve('localhost');
      } else {
        resolve('dbms');
      }
    });
  });
}

async function getDbPort(): Promise<number> {
  return new Promise((resolve) => {
    dns.lookup('dbms', (err) => {
      if (err) {
        resolve(3309);
      } else {
        resolve(3306);
      }
    });
  });
}

module.exports = async () => {
  try {
    const dbHost = await getDbHost();
    const dbPort = await getDbPort();

    process.env.DB_HOST = dbHost;
    process.env.DB_PORT = dbPort.toString();
    process.env.DB_USER = 'api-test';
    process.env.DB_PASSWORD = 'testpassword';
    process.env.DB_NAME = 'my_invoice_test';
    process.env.NODE_ENV = 'test';
    process.env.RESEND_API_KEY = 're_test_fake_key_for_testing';
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';
    process.env.JWT_REFRESH_SECRET =
      process.env.JWT_REFRESH_SECRET || 'test_jwt_refresh_secret';

    const RootDataSource = new DataSource({
      type: 'mariadb',
      host: dbHost,
      port: dbPort,
      username: 'root',
      password: 'rootpassword',
      database: process.env.DB_NAME,
      entities: AppEntities,
    });

    const admin = await RootDataSource.initialize();
    await admin.synchronize(true);
    await admin.destroy();
  } catch (error) {
    console.error('Error in setup.ts:', error.message);
    console.error('Stack:', error.stack);
    throw error;
  }
};
