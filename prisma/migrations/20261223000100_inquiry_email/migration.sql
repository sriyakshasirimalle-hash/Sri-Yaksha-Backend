-- CreateTable
CREATE TABLE `InquiryEmail` (
    `id` CHAR(36) NOT NULL,
    `inquiryId` CHAR(36) NOT NULL,
    `kind` ENUM('CLIENT_CONFIRMATION', 'COMPANY_NOTIFICATION') NOT NULL,
    `status` ENUM('PENDING', 'SENDING', 'SENT', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `nextAttemptAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `leaseUntil` DATETIME(3) NULL,
    `leaseToken` CHAR(36) NULL,
    `sentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `InquiryEmail_status_nextAttemptAt_idx`(`status`, `nextAttemptAt`),
    INDEX `InquiryEmail_status_leaseUntil_idx`(`status`, `leaseUntil`),
    UNIQUE INDEX `InquiryEmail_inquiryId_kind_key`(`inquiryId`, `kind`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `InquiryEmail` ADD CONSTRAINT `InquiryEmail_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

