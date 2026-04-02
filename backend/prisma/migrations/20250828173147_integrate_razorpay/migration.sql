/*
  Warnings:

  - You are about to drop the column `externalPaymentId` on the `Payment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `Payment` DROP COLUMN `externalPaymentId`,
    ADD COLUMN `razorpayOrderId` VARCHAR(191) NULL,
    ADD COLUMN `razorpayPaymentId` VARCHAR(191) NULL,
    ADD COLUMN `razorpaySignature` VARCHAR(191) NULL,
    MODIFY `provider` ENUM('STRIPE', 'PAYPAL', 'RAZORPAY') NOT NULL;
