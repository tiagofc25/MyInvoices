import { MigrationInterface, QueryRunner } from "typeorm";

export class InitDatabase1768233799799 implements MigrationInterface {
    name = 'InitDatabase1768233799799'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`permissions\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`userrole_id\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`userroles\` (\`id\` int NOT NULL AUTO_INCREMENT, \`role\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`profiles\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`first_name\` varchar(255) NULL, \`last_name\` varchar(255) NULL, \`phone\` varchar(255) NULL, \`company_role\` varchar(255) NULL, \`hire_date\` date NULL, \`profile_picture\` varchar(500) NULL, \`professional_email\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_9e432b7df0d182f8d292902d1a\` (\`user_id\`), UNIQUE INDEX \`REL_9e432b7df0d182f8d292902d1a\` (\`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`attachments\` (\`id\` int NOT NULL AUTO_INCREMENT, \`entity_type\` varchar(255) NULL COMMENT 'company_logo, client_logo, user_avatar, invoice_pdf, invoice_attachment, product_image', \`entity_id\` int NOT NULL, \`file_name\` varchar(255) NOT NULL, \`file_path\` varchar(255) NOT NULL, \`file_url\` varchar(255) NULL, \`mime_type\` varchar(255) NULL COMMENT 'image/png, application/pdf', \`file_size\` int NULL COMMENT 'bytes', \`is_primary\` tinyint NOT NULL DEFAULT 0, \`uploaded_by_user_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`users\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`password\` varchar(255) NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, \`account_status\` enum ('active', 'pending', 'suspended') NOT NULL DEFAULT 'active', \`activation_token\` varchar(500) NULL, \`token_expiry\` datetime NULL, \`userrole_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_97672ac88f789774dd47f7c8be\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`company_user\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`company_id\` int NOT NULL, \`role\` enum ('admin', 'member', 'viewer') NOT NULL DEFAULT 'member', \`is_blocked\` tinyint NOT NULL DEFAULT 0, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`invoice_articles\` (\`id\` int NOT NULL AUTO_INCREMENT, \`invoice_id\` int NOT NULL, \`article_id\` int NULL, \`description\` varchar(500) NULL, \`unit_price_ht\` decimal(10,2) NOT NULL DEFAULT '0.00', \`tva_rate\` decimal(5,2) NOT NULL DEFAULT '20.00', \`quantity\` decimal(10,2) NOT NULL, \`unit\` varchar(50) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`invoices\` (\`id\` int NOT NULL AUTO_INCREMENT, \`company_id\` int NOT NULL, \`client_id\` int NOT NULL, \`invoice_number\` varchar(255) NULL COMMENT 'UNIQUE par company', \`invoice_date\` date NOT NULL, \`due_date\` date NULL, \`status\` varchar(255) NULL COMMENT 'draft, sent, paid, overdue, cancelled', \`subtotal_ht\` decimal NULL, \`total_tva\` decimal NULL, \`total_ttc\` decimal NULL, \`currency\` varchar(255) NOT NULL DEFAULT 'EUR', \`payment_method_id\` int NULL, \`payment_conditions\` text NULL, \`notes\` text NULL, \`paid_at\` timestamp NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`payment_methods\` (\`id\` int NOT NULL AUTO_INCREMENT, \`company_id\` int NOT NULL, \`name\` varchar(255) NULL COMMENT 'virement, chèque, espèces, CB', \`description\` text NULL COMMENT 'IBAN, instructions', \`is_default\` tinyint NOT NULL DEFAULT 0, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`clients\` (\`id\` int NOT NULL AUTO_INCREMENT, \`company_id\` int NOT NULL, \`name\` varchar(255) NOT NULL, \`company_registration_number\` varchar(255) NOT NULL COMMENT 'siret/autre', \`tva_number\` varchar(255) NULL, \`street_number\` varchar(255) NULL, \`street\` varchar(255) NULL, \`postal_code\` varchar(255) NULL, \`city\` varchar(255) NULL, \`country\` varchar(255) NULL, \`email\` varchar(255) NULL, \`phone_number\` varchar(255) NULL, \`logo_url\` varchar(255) NULL, \`activity_category\` varchar(255) NULL, \`default_payment_terms\` int NULL COMMENT 'en jours', \`default_payment_method_id\` int NULL, \`archived\` tinyint NOT NULL DEFAULT 0, \`notes\` text NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`invoice_sequences\` (\`id\` int NOT NULL AUTO_INCREMENT, \`company_id\` int NOT NULL, \`year\` int NOT NULL COMMENT '2024, 2025', \`prefix\` varchar(255) NULL COMMENT 'F, FA, FACT - Personnalisable', \`last_number\` int NOT NULL DEFAULT '0', \`format\` varchar(255) NULL COMMENT '{prefix}-{year}-{number:04d} => F-2024-0042', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`company\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`legal_form\` varchar(255) NULL, \`capital\` decimal NULL, \`siret\` varchar(255) NOT NULL, \`rcs_city\` varchar(255) NULL, \`rcs\` varchar(255) NULL, \`tva_intracom\` varchar(255) NULL, \`street_number\` varchar(255) NULL, \`rm\` varchar(255) NULL, \`street\` varchar(255) NULL, \`postal_code\` varchar(255) NULL, \`city\` varchar(255) NULL, \`country\` varchar(255) NOT NULL DEFAULT 'FR', \`email\` varchar(255) NULL, \`phone_number\` varchar(255) NULL, \`logo_url\` varchar(255) NULL, \`activity_category\` varchar(255) NULL, \`status\` enum ('onboarding_pending', 'active', 'suspended', 'inactive') NOT NULL DEFAULT 'onboarding_pending', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`articles\` (\`id\` int NOT NULL AUTO_INCREMENT, \`company_id\` int NOT NULL, \`name\` varchar(255) NOT NULL, \`description\` text NULL, \`default_unit_price_ht\` decimal NULL, \`default_tva_rate\` decimal NULL, \`unit\` varchar(255) NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`payment_status\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`paiement\` (\`id\` int NOT NULL AUTO_INCREMENT, \`invoice_id\` int NOT NULL, \`payment_status_id\` int NOT NULL, \`year\` int NOT NULL COMMENT '2024, 2025', \`last_number\` int NOT NULL DEFAULT '0', \`format\` varchar(255) NULL COMMENT '{prefix}-{year}-{number:04d} => F-2024-0042', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`permissions\` ADD CONSTRAINT \`FK_475751653b519d8ae9b89f95c44\` FOREIGN KEY (\`userrole_id\`) REFERENCES \`userroles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`profiles\` ADD CONSTRAINT \`FK_9e432b7df0d182f8d292902d1a2\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`attachments\` ADD CONSTRAINT \`FK_0cd963ea6ef91dda206194e0ddb\` FOREIGN KEY (\`uploaded_by_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_cb8875e64925aa75ee238288439\` FOREIGN KEY (\`userrole_id\`) REFERENCES \`userroles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`company_user\` ADD CONSTRAINT \`FK_7368a8438ae617a2f8318f3a202\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`company_user\` ADD CONSTRAINT \`FK_10335130936e37b70e2e35f2f74\` FOREIGN KEY (\`company_id\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`invoice_articles\` ADD CONSTRAINT \`FK_e2b567a8f39cdeb02905d21f10e\` FOREIGN KEY (\`invoice_id\`) REFERENCES \`invoices\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`invoice_articles\` ADD CONSTRAINT \`FK_1ddfda16d3aad58e74501e6b931\` FOREIGN KEY (\`article_id\`) REFERENCES \`articles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`invoices\` ADD CONSTRAINT \`FK_42385e42f092f26bd38df549717\` FOREIGN KEY (\`company_id\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`invoices\` ADD CONSTRAINT \`FK_5534ba11e10f1a9953cbdaabf16\` FOREIGN KEY (\`client_id\`) REFERENCES \`clients\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`invoices\` ADD CONSTRAINT \`FK_ad61671b08c0812c0fa0f21a7f4\` FOREIGN KEY (\`payment_method_id\`) REFERENCES \`payment_methods\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`payment_methods\` ADD CONSTRAINT \`FK_c5fe30363cf2f9a0f51c5cd987e\` FOREIGN KEY (\`company_id\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`clients\` ADD CONSTRAINT \`FK_fcadfe25d85cf21251273169128\` FOREIGN KEY (\`company_id\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`clients\` ADD CONSTRAINT \`FK_5535558c97718434a960e03e06c\` FOREIGN KEY (\`default_payment_method_id\`) REFERENCES \`payment_methods\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`invoice_sequences\` ADD CONSTRAINT \`FK_7bc64b10362a77dd9517c6acb68\` FOREIGN KEY (\`company_id\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`articles\` ADD CONSTRAINT \`FK_9603a03397c48b0c1f6a553e072\` FOREIGN KEY (\`company_id\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`paiement\` ADD CONSTRAINT \`FK_398510ab0d651d30e72fef79142\` FOREIGN KEY (\`invoice_id\`) REFERENCES \`invoices\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`paiement\` ADD CONSTRAINT \`FK_1f69293f1fffef5d0e771022608\` FOREIGN KEY (\`payment_status_id\`) REFERENCES \`payment_status\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`paiement\` DROP FOREIGN KEY \`FK_1f69293f1fffef5d0e771022608\``);
        await queryRunner.query(`ALTER TABLE \`paiement\` DROP FOREIGN KEY \`FK_398510ab0d651d30e72fef79142\``);
        await queryRunner.query(`ALTER TABLE \`articles\` DROP FOREIGN KEY \`FK_9603a03397c48b0c1f6a553e072\``);
        await queryRunner.query(`ALTER TABLE \`invoice_sequences\` DROP FOREIGN KEY \`FK_7bc64b10362a77dd9517c6acb68\``);
        await queryRunner.query(`ALTER TABLE \`clients\` DROP FOREIGN KEY \`FK_5535558c97718434a960e03e06c\``);
        await queryRunner.query(`ALTER TABLE \`clients\` DROP FOREIGN KEY \`FK_fcadfe25d85cf21251273169128\``);
        await queryRunner.query(`ALTER TABLE \`payment_methods\` DROP FOREIGN KEY \`FK_c5fe30363cf2f9a0f51c5cd987e\``);
        await queryRunner.query(`ALTER TABLE \`invoices\` DROP FOREIGN KEY \`FK_ad61671b08c0812c0fa0f21a7f4\``);
        await queryRunner.query(`ALTER TABLE \`invoices\` DROP FOREIGN KEY \`FK_5534ba11e10f1a9953cbdaabf16\``);
        await queryRunner.query(`ALTER TABLE \`invoices\` DROP FOREIGN KEY \`FK_42385e42f092f26bd38df549717\``);
        await queryRunner.query(`ALTER TABLE \`invoice_articles\` DROP FOREIGN KEY \`FK_1ddfda16d3aad58e74501e6b931\``);
        await queryRunner.query(`ALTER TABLE \`invoice_articles\` DROP FOREIGN KEY \`FK_e2b567a8f39cdeb02905d21f10e\``);
        await queryRunner.query(`ALTER TABLE \`company_user\` DROP FOREIGN KEY \`FK_10335130936e37b70e2e35f2f74\``);
        await queryRunner.query(`ALTER TABLE \`company_user\` DROP FOREIGN KEY \`FK_7368a8438ae617a2f8318f3a202\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_cb8875e64925aa75ee238288439\``);
        await queryRunner.query(`ALTER TABLE \`attachments\` DROP FOREIGN KEY \`FK_0cd963ea6ef91dda206194e0ddb\``);
        await queryRunner.query(`ALTER TABLE \`profiles\` DROP FOREIGN KEY \`FK_9e432b7df0d182f8d292902d1a2\``);
        await queryRunner.query(`ALTER TABLE \`permissions\` DROP FOREIGN KEY \`FK_475751653b519d8ae9b89f95c44\``);
        await queryRunner.query(`DROP TABLE \`paiement\``);
        await queryRunner.query(`DROP TABLE \`payment_status\``);
        await queryRunner.query(`DROP TABLE \`articles\``);
        await queryRunner.query(`DROP TABLE \`company\``);
        await queryRunner.query(`DROP TABLE \`invoice_sequences\``);
        await queryRunner.query(`DROP TABLE \`clients\``);
        await queryRunner.query(`DROP TABLE \`payment_methods\``);
        await queryRunner.query(`DROP TABLE \`invoices\``);
        await queryRunner.query(`DROP TABLE \`invoice_articles\``);
        await queryRunner.query(`DROP TABLE \`company_user\``);
        await queryRunner.query(`DROP INDEX \`IDX_97672ac88f789774dd47f7c8be\` ON \`users\``);
        await queryRunner.query(`DROP TABLE \`users\``);
        await queryRunner.query(`DROP TABLE \`attachments\``);
        await queryRunner.query(`DROP INDEX \`REL_9e432b7df0d182f8d292902d1a\` ON \`profiles\``);
        await queryRunner.query(`DROP INDEX \`IDX_9e432b7df0d182f8d292902d1a\` ON \`profiles\``);
        await queryRunner.query(`DROP TABLE \`profiles\``);
        await queryRunner.query(`DROP TABLE \`userroles\``);
        await queryRunner.query(`DROP TABLE \`permissions\``);
    }

}
