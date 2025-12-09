"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const config = () => ({
    db_host: process.env.DB_HOST,
    db_port: parseInt(process.env.DB_PORT, 10) || 3306,
    db_user: process.env.DB_USER,
    db_password: process.env.DB_PASSWORD,
    db_name: process.env.DB_NAME,
    jwt_secret: process.env.JWT_SECRET,
});
exports.config = config;
//# sourceMappingURL=config.js.map