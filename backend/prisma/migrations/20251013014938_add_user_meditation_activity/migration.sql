-- CreateTable
CREATE TABLE `UserMeditationActivity` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `meditationId` INTEGER NOT NULL,
    `completedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `UserMeditationActivity_userId_idx`(`userId`),
    INDEX `UserMeditationActivity_meditationId_idx`(`meditationId`),
    UNIQUE INDEX `UserMeditationActivity_userId_meditationId_key`(`userId`, `meditationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `UserMeditationActivity` ADD CONSTRAINT `UserMeditationActivity_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserMeditationActivity` ADD CONSTRAINT `UserMeditationActivity_meditationId_fkey` FOREIGN KEY (`meditationId`) REFERENCES `Meditation`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
