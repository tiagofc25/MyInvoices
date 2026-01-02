import { Company } from 'src/company/entities/company.entity';
import { Article } from 'src/article/entities/article.entity';
import { Attachment } from 'src/attachment/entities/attachment.entity';
import { Client } from 'src/client/entities/client.entity';
import { Info } from 'src/info/entities/info.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import { InvoiceArticle } from 'src/invoice-article/entities/invoice-article.entity';
import { InvoiceSequence } from 'src/invoice-sequence/entities/invoice-sequence.entity';
import { Payment } from 'src/payment/entities/payment.entity';
import { PaymentMethod } from 'src/payment-method/entities/payment-method.entity';
import { PaymentStatus } from 'src/payment-status/entities/payment-status.entity';
import { Permission } from 'src/permission/entities/permission.entity';
import { Profile } from 'src/profile/entities/profile.entity';
import { UserRole } from 'src/user-roles/entities/user-role.entity';
import { User } from 'src/users/users.entity';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';

export const AppEntities = [
  Company,
  CompanyUser,
  Article,
  Attachment,
  Client,
  Info,
  Invoice,
  InvoiceArticle,
  InvoiceSequence,
  Payment,
  PaymentMethod,
  PaymentStatus,
  Permission,
  Profile,
  UserRole,
  User,
];
