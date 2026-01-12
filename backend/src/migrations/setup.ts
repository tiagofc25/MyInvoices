import { DataSource } from "typeorm";
import { AppEntities } from "../entities/index";

const AppDataSourceAdmin = new DataSource({
  type: "mariadb",
  host: process.env.DB_HOST || 'dbms',
  username: process.env.DB_ADMIN_USER || 'root',
  password: process.env.DB_ADMIN_PASSWORD || 'rootpassword',
  database: process.env.DB_DATABASE || 'my_invoice',
  entities: AppEntities,
  synchronize: false,
  migrations: [`${__dirname}/tasks/*.{ts,js}`],
})
export default AppDataSourceAdmin;