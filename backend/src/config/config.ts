export const config = () => ({
  db_host: process.env.DB_HOST,
  db_port: parseInt(process.env.DB_PORT as string, 10) || 3306,
  db_user: process.env.DB_USER,
  db_password: process.env.DB_PASSWORD,
  db_name: process.env.DB_NAME,
  jwt_secret: process.env.JWT_SECRET,
  client_url: process.env.CLIENT_URL,
  storage_region: process.env.STORAGE_REGION || process.env.AWS_REGION,
  storage_endpoint: process.env.STORAGE_ENDPOINT,
  storage_bucket: process.env.STORAGE_BUCKET || process.env.AWS_BUCKET_NAME,
  aws_access_key_id: process.env.AWS_ACCESS_KEY_ID || '',
  aws_secret_access_key: process.env.AWS_SECRET_ACCESS_KEY || '',
  })