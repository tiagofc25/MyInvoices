import { Article } from '../article/entities/article.entity';
import { Attachment } from '../attachment/entities/attachment.entity';
import { Client } from '../client/entities/client.entity';
import { CompanyUser } from '../company-user/entities/company-user.entity';
import { Info } from '../info/entities/info.entity';
import { Invoice } from '../invoice/entities/invoice.entity';
import { InvoiceArticle } from '../invoice-article/entities/invoice-article.entity';
import { InvoiceSequence } from '../invoice-sequence/entities/invoice-sequence.entity';
import { Payment } from '../payment/entities/payment.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentStatus } from '../payment-status/entities/payment-status.entity';
import { Permission } from '../permission/entities/permission.entity';
import { Profile } from '../profile/entities/profile.entity';
import { User } from '../users/users.entity';
import { UserRole } from '../user-roles/entities/user-role.entity';
import { Company } from '../company/entities/company.entity';
export const AppEntities = {
  Article,
  Attachment,
  Client,
  Company,
  CompanyUser,
  Info,
  Invoice,
  InvoiceArticle,
  InvoiceSequence,
  Payment,
  PaymentMethod,
  PaymentStatus,
  Permission,
  Profile,
  User,
  UserRole,
};
