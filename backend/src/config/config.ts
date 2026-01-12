export const config = () => ({
  db_host: process.env.DB_HOST,
  db_port: parseInt(process.env.DB_PORT as string, 10) || 3306,
  db_user: process.env.DB_USER,
  db_password: process.env.DB_PASSWORD,
  db_name: process.env.DB_NAME,
  jwt_secret: process.env.JWT_SECRET,
  client_url: process.env.CLIENT_URL,
  resend_api_key: process.env.RESEND_API_KEY,
  mail_from: process.env.MAIL_FROM || 'noreply@myinvoice.app',
  })