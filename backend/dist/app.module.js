"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const typeorm_1 = require("@nestjs/typeorm");
const article_controller_1 = require("./article/article.controller");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const config_1 = require("./config/config");
const config_2 = require("@nestjs/config");
const config_3 = require("@nestjs/config");
const users_entity_1 = require("./users/users.entity");
const company_entity_1 = require("./company/entities/company.entity");
const user_role_entity_1 = require("./user-roles/entities/user-role.entity");
const profile_entity_1 = require("./profile/entities/profile.entity");
const attachment_entity_1 = require("./attachment/entities/attachment.entity");
const invoice_entity_1 = require("./invoice/entities/invoice.entity");
const invoice_article_entity_1 = require("./invoice-article/entities/invoice-article.entity");
const invoice_sequence_entity_1 = require("./invoice-sequence/entities/invoice-sequence.entity");
const payment_method_entity_1 = require("./payment-method/entities/payment-method.entity");
const article_entity_1 = require("./article/entities/article.entity");
const client_entity_1 = require("./client/entities/client.entity");
const permission_entity_1 = require("./permission/entities/permission.entity");
const article_module_1 = require("./article/article.module");
const company_module_1 = require("./company/company.module");
const attachment_module_1 = require("./attachment/attachment.module");
const client_module_1 = require("./client/client.module");
const invoice_module_1 = require("./invoice/invoice.module");
const invoice_article_module_1 = require("./invoice-article/invoice-article.module");
const invoice_sequence_module_1 = require("./invoice-sequence/invoice-sequence.module");
const payment_module_1 = require("./payment/payment.module");
const payment_method_module_1 = require("./payment-method/payment-method.module");
const payment_status_module_1 = require("./payment-status/payment-status.module");
const permission_module_1 = require("./permission/permission.module");
const profile_module_1 = require("./profile/profile.module");
const user_roles_module_1 = require("./user-roles/user-roles.module");
const info_module_1 = require("./info/info.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            info_module_1.InfoModule,
            invoice_module_1.InvoiceModule,
            config_2.ConfigModule.forRoot({
                isGlobal: true,
                load: [config_1.config],
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_2.ConfigModule],
                useFactory: (configService) => ({
                    type: 'mariadb',
                    host: configService.get('db_host'),
                    port: configService.get('db_port'),
                    username: configService.get('db_user'),
                    password: configService.get('db_password'),
                    database: configService.get('db_name'),
                    entities: [
                        users_entity_1.User,
                        company_entity_1.Company,
                        user_role_entity_1.UserRole,
                        profile_entity_1.Profile,
                        attachment_entity_1.Attachment,
                        invoice_entity_1.Invoice,
                        invoice_article_entity_1.InvoiceArticle,
                        invoice_sequence_entity_1.InvoiceSequence,
                        payment_method_entity_1.PaymentMethod,
                        article_entity_1.Article,
                        client_entity_1.Client,
                        permission_entity_1.Permission,
                    ],
                    synchronize: process.env.NODE_ENV === 'development',
                    autoLoadEntities: true,
                }),
                inject: [config_3.ConfigService],
            }),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            article_module_1.ArticleModule,
            company_module_1.CompanyModule,
            attachment_module_1.AttachmentModule,
            client_module_1.ClientModule,
            invoice_article_module_1.InvoiceArticleModule,
            invoice_sequence_module_1.InvoiceSequenceModule,
            payment_module_1.PaymentModule,
            payment_method_module_1.PaymentMethodModule,
            payment_status_module_1.PaymentStatusModule,
            permission_module_1.PermissionModule,
            profile_module_1.ProfileModule,
            user_roles_module_1.UserRolesModule,
        ],
        controllers: [app_controller_1.AppController, article_controller_1.ArticleController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map