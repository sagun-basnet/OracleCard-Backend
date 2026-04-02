-- AlterTable
ALTER TABLE `JournalPrompt` ADD COLUMN `scheduledAt` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `JournalPrompt_scheduledAt_idx` ON `JournalPrompt`(`scheduledAt`);
