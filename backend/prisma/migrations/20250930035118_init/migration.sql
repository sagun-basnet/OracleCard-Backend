-- AlterTable
ALTER TABLE `Broadcast` ADD COLUMN `audience` ENUM('ALL', 'FREE', 'PREMIUM') NOT NULL DEFAULT 'ALL';
