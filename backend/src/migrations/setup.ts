import { DataSource } from 'typeorm';
import { AppEntities } from '../entities/index';
import * as dotenv from 'dotenv';

const envFile = process.env.NODE_ENV === 'production' ? '.env' : '.env.local';
dotenv.config({ path: envFile });

const AppDataSourceAdmin = new DataSource({
  type: 'mariadb',
  host: process.env.DB_HOST || 'dbms',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpassword',
  database: process.env.DB_NAME || 'my_invoice',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  entities: Object.values(AppEntities),
  synchronize: false,
  migrations: [`${__dirname}/tasks/*.{ts,js}`],
});
export default AppDataSourceAdmin;
