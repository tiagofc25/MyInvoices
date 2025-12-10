import { DataSource } from 'typeorm';
import { AppEntities } from '../src/entities/index';

process.env.DB_HOST = 'dbms';
process.env.DB_USER = 'api-test';
process.env.DB_PASSWORD = 'testpassword';
process.env.DB_DATABASE = 'my_invoice_test';
process.env.NODE_ENV = 'test';

console.log(AppEntities);

// root pour reset
const RootDataSource = new DataSource({
  type: 'mariadb',
  host: process.env.DB_HOST,
  port: 3306,
  username: 'root',
  password: 'rootpassword',
  database: process.env.DB_DATABASE,
  entities: AppEntities,
  synchronize: true,
});

module.exports = async () => {
  try {
    const admin = await RootDataSource.initialize();

    // Drop + recreate tables
    await admin.synchronize(true);

    await admin.destroy();
  } catch (error) {
    console.error('Error in setup.ts', error);
    process.exit(1);
  }
};
