-- CreateEnum
CREATE TYPE "RoleName" AS ENUM ('PATRON', 'LIBRARIAN', 'ADMINISTRATOR', 'SYSTEM');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INVITED', 'SUSPENDED', 'DELETED');

-- CreateEnum
CREATE TYPE "PatronStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'EXPIRED', 'DELETED');

-- CreateEnum
CREATE TYPE "LibrarySettingScope" AS ENUM ('LIBRARY', 'BRANCH', 'SYSTEM');

-- CreateEnum
CREATE TYPE "BranchStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "LocationType" AS ENUM ('STACKS', 'PUBLIC', 'STAFF', 'DIGITAL_STORAGE');

-- CreateEnum
CREATE TYPE "LocationStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "ShelfStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "CatalogRecordType" AS ENUM ('BOOK', 'AUDIOVISUAL', 'PERIODICAL', 'ELECTRONIC_RESOURCE', 'MANUSCRIPT', 'MAP', 'MUSIC', 'MIXED_MATERIAL');

-- CreateEnum
CREATE TYPE "CatalogRecordStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED', 'DELETED');

-- CreateEnum
CREATE TYPE "ItemCopyStatus" AS ENUM ('AVAILABLE', 'CHECKED_OUT', 'ON_HOLD', 'IN_REPAIR', 'LOST', 'WITHDRAWN', 'TRANSIT');

-- CreateEnum
CREATE TYPE "ItemCondition" AS ENUM ('NEW', 'FINE', 'GOOD', 'FAIR', 'POOR', 'DAMAGED');

-- CreateEnum
CREATE TYPE "ItemCopySource" AS ENUM ('PURCHASE', 'DONATION', 'TRANSFER', 'DIGITAL_ORIGINATION');

-- CreateEnum
CREATE TYPE "BarcodeType" AS ENUM ('ITEM', 'PATRON', 'TEMPORARY', 'ASSET');

-- CreateEnum
CREATE TYPE "BarcodeStatus" AS ENUM ('ACTIVE', 'LOST', 'RETIRED');

-- CreateEnum
CREATE TYPE "LoanStatus" AS ENUM ('ACTIVE', 'RETURNED', 'OVERDUE', 'LOST', 'CANCELLED');

-- CreateEnum
CREATE TYPE "HoldStatus" AS ENUM ('PENDING', 'READY', 'FULFILLED', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "FineStatus" AS ENUM ('OPEN', 'PAID', 'WAIVED', 'VOID');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'CARD', 'ONLINE', 'BANK_TRANSFER', 'WAIVER', 'OTHER');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DigitalAssetType" AS ENUM ('COVER', 'THUMBNAIL', 'FULL_TEXT', 'AUDIO', 'VIDEO', 'DOCUMENT', 'DATASET');

-- CreateEnum
CREATE TYPE "DigitalAssetStatus" AS ENUM ('PENDING', 'ACTIVE', 'RESTRICTED', 'ARCHIVED', 'DELETED');

-- CreateEnum
CREATE TYPE "StorageProvider" AS ENUM ('LOCAL', 'S3', 'EXTERNAL_URL');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('PROGRAM', 'WORKSHOP', 'MEETING', 'EXHIBIT', 'HOLIDAY', 'OTHER');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "EventRegistrationStatus" AS ENUM ('REGISTERED', 'CHECKED_IN', 'CANCELLED', 'WAITLISTED', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "VendorStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "PurchaseOrderStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED', 'CLOSED');

-- CreateEnum
CREATE TYPE "PurchaseOrderItemStatus" AS ENUM ('ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "InterLibraryLoanStatus" AS ENUM ('REQUESTED', 'SENT', 'RECEIVED', 'RETURNED', 'CANCELLED', 'OVERDUE', 'CLOSED');

-- CreateEnum
CREATE TYPE "ImportExportJobType" AS ENUM ('CATALOG_IMPORT', 'CATALOG_EXPORT', 'PATRON_IMPORT', 'HOLD_IMPORT', 'MARC_IMPORT', 'CSV_IMPORT', 'REPORT_EXPORT');

-- CreateEnum
CREATE TYPE "ImportExportJobDirection" AS ENUM ('IMPORT', 'EXPORT');

-- CreateEnum
CREATE TYPE "ImportExportJobStatus" AS ENUM ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "NotificationTemplate" AS ENUM ('WELCOME', 'LOAN_DUE_SOON', 'OVERDUE', 'HOLD_READY', 'FINE_NOTICE', 'EVENT_REMINDER', 'PASSWORD_RESET', 'RECEIPT', 'SYSTEM_ALERT');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('EMAIL', 'SMS', 'PUSH', 'IN_APP');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('QUEUED', 'SENT', 'DELIVERED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AuditActorType" AS ENUM ('USER', 'SYSTEM', 'PATRON');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'CHECKOUT', 'RETURN', 'RENEW', 'PLACE_HOLD', 'CANCEL_HOLD', 'CREATE_FINE', 'WAIVE_FINE', 'RECORD_PAYMENT', 'SEND_NOTIFICATION', 'IMPORT', 'EXPORT', 'APPROVE', 'REJECT');

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "name" "RoleName" NOT NULL,
    "description" TEXT,
    "permissions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "passwordHash" TEXT,
    "displayName" VARCHAR(200) NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "lastLoginAt" TIMESTAMP(3),
    "passwordChangedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "id" TEXT NOT NULL,
    "userId" VARCHAR(36) NOT NULL,
    "roleId" VARCHAR(36) NOT NULL,
    "grantedBy" VARCHAR(36),
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "libraries" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "timezone" VARCHAR(100) NOT NULL DEFAULT 'Pacific/Auckland',
    "currency" CHAR(3) NOT NULL DEFAULT 'NZD',
    "contactEmail" VARCHAR(320),
    "phone" VARCHAR(50),
    "addressLine1" VARCHAR(255),
    "addressLine2" VARCHAR(255),
    "city" VARCHAR(100),
    "region" VARCHAR(100),
    "postalCode" VARCHAR(30),
    "country" VARCHAR(100),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "libraries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "library_settings" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "scope" "LibrarySettingScope" NOT NULL DEFAULT 'LIBRARY',
    "category" VARCHAR(100) NOT NULL DEFAULT 'general',
    "key" VARCHAR(150) NOT NULL,
    "value" JSONB NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "library_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branches" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "status" "BranchStatus" NOT NULL DEFAULT 'ACTIVE',
    "addressLine1" VARCHAR(255),
    "addressLine2" VARCHAR(255),
    "city" VARCHAR(100),
    "region" VARCHAR(100),
    "postalCode" VARCHAR(30),
    "country" VARCHAR(100),
    "phone" VARCHAR(50),
    "email" VARCHAR(320),
    "openingHours" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "branches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "locations" (
    "id" TEXT NOT NULL,
    "branchId" VARCHAR(36) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "locationType" "LocationType" NOT NULL DEFAULT 'STACKS',
    "floor" VARCHAR(50),
    "room" VARCHAR(100),
    "status" "LocationStatus" NOT NULL DEFAULT 'ACTIVE',
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shelves" (
    "id" TEXT NOT NULL,
    "locationId" VARCHAR(36) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "sequence" INTEGER NOT NULL DEFAULT 0,
    "capacity" INTEGER,
    "status" "ShelfStatus" NOT NULL DEFAULT 'ACTIVE',
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shelves_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patron_profiles" (
    "id" TEXT NOT NULL,
    "userId" VARCHAR(36) NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "branchId" VARCHAR(36),
    "patronNumber" VARCHAR(50) NOT NULL,
    "status" "PatronStatus" NOT NULL DEFAULT 'ACTIVE',
    "addressLine1" VARCHAR(255),
    "addressLine2" VARCHAR(255),
    "city" VARCHAR(100),
    "region" VARCHAR(100),
    "postalCode" VARCHAR(30),
    "country" VARCHAR(100),
    "phoneNumber" VARCHAR(50),
    "dateOfBirth" TIMESTAMP(3),
    "emergencyContactName" VARCHAR(200),
    "emergencyContactPhone" VARCHAR(50),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patron_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_records" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "recordType" "CatalogRecordType" NOT NULL DEFAULT 'BOOK',
    "status" "CatalogRecordStatus" NOT NULL DEFAULT 'DRAFT',
    "title" VARCHAR(500) NOT NULL,
    "subtitle" VARCHAR(500),
    "edition" VARCHAR(100),
    "publicationYear" INTEGER,
    "publisher" VARCHAR(255),
    "placeOfPublication" VARCHAR(255),
    "language" VARCHAR(50),
    "isbn" VARCHAR(20),
    "issn" VARCHAR(20),
    "lccn" VARCHAR(50),
    "dewey" DECIMAL(10,2),
    "authors" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "subjects" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "description" TEXT,
    "coverImageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_copies" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "catalogRecordId" VARCHAR(36) NOT NULL,
    "branchId" VARCHAR(36),
    "locationId" VARCHAR(36),
    "shelfId" VARCHAR(36),
    "barcodeId" VARCHAR(36),
    "accessionNumber" VARCHAR(100) NOT NULL,
    "callNumber" VARCHAR(200),
    "volume" VARCHAR(100),
    "copyNumber" INTEGER NOT NULL DEFAULT 1,
    "status" "ItemCopyStatus" NOT NULL DEFAULT 'AVAILABLE',
    "condition" "ItemCondition" NOT NULL DEFAULT 'FINE',
    "acquisitionDate" TIMESTAMP(3),
    "acquisitionCost" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "source" "ItemCopySource" NOT NULL DEFAULT 'PURCHASE',
    "loanable" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_copies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "barcodes" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36),
    "value" VARCHAR(100) NOT NULL,
    "barcodeType" "BarcodeType" NOT NULL DEFAULT 'ITEM',
    "status" "BarcodeStatus" NOT NULL DEFAULT 'ACTIVE',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "retiredAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "patronId" VARCHAR(36),

    CONSTRAINT "barcodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "loans" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "itemCopyId" VARCHAR(36) NOT NULL,
    "patronId" VARCHAR(36) NOT NULL,
    "branchId" VARCHAR(36),
    "status" "LoanStatus" NOT NULL DEFAULT 'ACTIVE',
    "loanDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "returnDate" TIMESTAMP(3),
    "renewedCount" INTEGER NOT NULL DEFAULT 0,
    "maxRenewals" INTEGER NOT NULL DEFAULT 2,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "loans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "holds" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "catalogRecordId" VARCHAR(36) NOT NULL,
    "patronId" VARCHAR(36) NOT NULL,
    "branchId" VARCHAR(36),
    "status" "HoldStatus" NOT NULL DEFAULT 'PENDING',
    "placedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "fulfilledAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "queuePosition" INTEGER,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "holds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fines" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "patronId" VARCHAR(36) NOT NULL,
    "loanId" VARCHAR(36),
    "amount" DECIMAL(65,30) NOT NULL,
    "paidAmount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "status" "FineStatus" NOT NULL DEFAULT 'OPEN',
    "reason" VARCHAR(255) NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueAt" TIMESTAMP(3),
    "settledAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "patronId" VARCHAR(36) NOT NULL,
    "fineId" VARCHAR(36),
    "amount" DECIMAL(65,30) NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "transactionReference" VARCHAR(255),
    "processedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "digital_assets" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "catalogRecordId" VARCHAR(36) NOT NULL,
    "assetType" "DigitalAssetType" NOT NULL,
    "status" "DigitalAssetStatus" NOT NULL DEFAULT 'PENDING',
    "title" VARCHAR(500) NOT NULL,
    "description" TEXT,
    "mimeType" VARCHAR(150) NOT NULL,
    "fileSizeBytes" BIGINT,
    "checksum" VARCHAR(128),
    "storageProvider" "StorageProvider" NOT NULL DEFAULT 'LOCAL',
    "storageBucket" VARCHAR(255),
    "storageKey" TEXT,
    "url" TEXT,
    "publicUrl" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "digital_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "branchId" VARCHAR(36),
    "eventType" "EventType" NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'DRAFT',
    "title" VARCHAR(500) NOT NULL,
    "description" TEXT,
    "locationName" VARCHAR(255),
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3),
    "capacity" INTEGER,
    "registrationOpensAt" TIMESTAMP(3),
    "registrationClosesAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_registrations" (
    "id" TEXT NOT NULL,
    "eventId" VARCHAR(36) NOT NULL,
    "patronId" VARCHAR(36) NOT NULL,
    "status" "EventRegistrationStatus" NOT NULL DEFAULT 'REGISTERED',
    "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "attendedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "event_registrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendors" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(100),
    "status" "VendorStatus" NOT NULL DEFAULT 'ACTIVE',
    "contactName" VARCHAR(200),
    "email" VARCHAR(320),
    "phone" VARCHAR(50),
    "website" VARCHAR(255),
    "addressLine1" VARCHAR(255),
    "addressLine2" VARCHAR(255),
    "city" VARCHAR(100),
    "region" VARCHAR(100),
    "postalCode" VARCHAR(30),
    "country" VARCHAR(100),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vendors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_orders" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "vendorId" VARCHAR(36) NOT NULL,
    "branchId" VARCHAR(36),
    "status" "PurchaseOrderStatus" NOT NULL DEFAULT 'DRAFT',
    "orderNumber" VARCHAR(100) NOT NULL,
    "orderedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "receivedAt" TIMESTAMP(3),
    "expectedAt" TIMESTAMP(3),
    "total" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_order_items" (
    "id" TEXT NOT NULL,
    "purchaseOrderId" VARCHAR(36) NOT NULL,
    "catalogRecordId" VARCHAR(36),
    "title" VARCHAR(500) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "receivedQuantity" INTEGER NOT NULL DEFAULT 0,
    "status" "PurchaseOrderItemStatus" NOT NULL DEFAULT 'ORDERED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchase_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inter_library_loans" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "patronId" VARCHAR(36) NOT NULL,
    "catalogRecordId" VARCHAR(36),
    "title" VARCHAR(500) NOT NULL,
    "lendingLibraryName" VARCHAR(255) NOT NULL,
    "status" "InterLibraryLoanStatus" NOT NULL DEFAULT 'REQUESTED',
    "requestDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueDate" TIMESTAMP(3),
    "receivedDate" TIMESTAMP(3),
    "returnedDate" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inter_library_loans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_export_jobs" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "jobType" "ImportExportJobType" NOT NULL,
    "direction" "ImportExportJobDirection" NOT NULL,
    "status" "ImportExportJobStatus" NOT NULL DEFAULT 'QUEUED',
    "fileName" VARCHAR(255) NOT NULL,
    "recordCount" INTEGER NOT NULL DEFAULT 0,
    "processedCount" INTEGER NOT NULL DEFAULT 0,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "import_export_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36) NOT NULL,
    "patronId" VARCHAR(36),
    "userId" VARCHAR(36),
    "template" "NotificationTemplate" NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "status" "NotificationStatus" NOT NULL DEFAULT 'QUEUED',
    "subject" VARCHAR(500),
    "body" TEXT NOT NULL,
    "metadata" JSONB,
    "sentAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "libraryId" VARCHAR(36),
    "actorUserId" VARCHAR(36),
    "actorType" "AuditActorType" NOT NULL DEFAULT 'USER',
    "action" "AuditAction" NOT NULL,
    "entityType" VARCHAR(100) NOT NULL,
    "entityId" VARCHAR(100),
    "description" TEXT NOT NULL,
    "ipAddress" VARCHAR(45),
    "userAgent" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_status_idx" ON "users"("status");

-- CreateIndex
CREATE INDEX "user_roles_roleId_idx" ON "user_roles"("roleId");

-- CreateIndex
CREATE UNIQUE INDEX "user_roles_userId_roleId_key" ON "user_roles"("userId", "roleId");

-- CreateIndex
CREATE UNIQUE INDEX "libraries_name_key" ON "libraries"("name");

-- CreateIndex
CREATE UNIQUE INDEX "libraries_code_key" ON "libraries"("code");

-- CreateIndex
CREATE INDEX "library_settings_key_idx" ON "library_settings"("key");

-- CreateIndex
CREATE UNIQUE INDEX "library_settings_libraryId_scope_category_key_key" ON "library_settings"("libraryId", "scope", "category", "key");

-- CreateIndex
CREATE INDEX "branches_libraryId_status_idx" ON "branches"("libraryId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "branches_libraryId_code_key" ON "branches"("libraryId", "code");

-- CreateIndex
CREATE INDEX "locations_branchId_status_idx" ON "locations"("branchId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "locations_branchId_code_key" ON "locations"("branchId", "code");

-- CreateIndex
CREATE INDEX "shelves_locationId_status_idx" ON "shelves"("locationId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "shelves_locationId_code_key" ON "shelves"("locationId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "patron_profiles_userId_key" ON "patron_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "patron_profiles_patronNumber_key" ON "patron_profiles"("patronNumber");

-- CreateIndex
CREATE INDEX "patron_profiles_libraryId_status_idx" ON "patron_profiles"("libraryId", "status");

-- CreateIndex
CREATE INDEX "patron_profiles_patronNumber_idx" ON "patron_profiles"("patronNumber");

-- CreateIndex
CREATE INDEX "catalog_records_libraryId_status_idx" ON "catalog_records"("libraryId", "status");

-- CreateIndex
CREATE INDEX "catalog_records_title_idx" ON "catalog_records"("title");

-- CreateIndex
CREATE INDEX "catalog_records_isbn_idx" ON "catalog_records"("isbn");

-- CreateIndex
CREATE UNIQUE INDEX "item_copies_barcodeId_key" ON "item_copies"("barcodeId");

-- CreateIndex
CREATE UNIQUE INDEX "item_copies_accessionNumber_key" ON "item_copies"("accessionNumber");

-- CreateIndex
CREATE INDEX "item_copies_libraryId_status_idx" ON "item_copies"("libraryId", "status");

-- CreateIndex
CREATE INDEX "item_copies_catalogRecordId_idx" ON "item_copies"("catalogRecordId");

-- CreateIndex
CREATE INDEX "item_copies_branchId_idx" ON "item_copies"("branchId");

-- CreateIndex
CREATE UNIQUE INDEX "barcodes_value_key" ON "barcodes"("value");

-- CreateIndex
CREATE UNIQUE INDEX "barcodes_patronId_key" ON "barcodes"("patronId");

-- CreateIndex
CREATE INDEX "barcodes_barcodeType_status_idx" ON "barcodes"("barcodeType", "status");

-- CreateIndex
CREATE INDEX "barcodes_libraryId_idx" ON "barcodes"("libraryId");

-- CreateIndex
CREATE INDEX "barcodes_value_idx" ON "barcodes"("value");

-- CreateIndex
CREATE INDEX "loans_patronId_status_idx" ON "loans"("patronId", "status");

-- CreateIndex
CREATE INDEX "loans_dueDate_status_idx" ON "loans"("dueDate", "status");

-- CreateIndex
CREATE INDEX "loans_itemCopyId_idx" ON "loans"("itemCopyId");

-- CreateIndex
CREATE INDEX "holds_patronId_status_idx" ON "holds"("patronId", "status");

-- CreateIndex
CREATE INDEX "holds_catalogRecordId_status_idx" ON "holds"("catalogRecordId", "status");

-- CreateIndex
CREATE INDEX "holds_branchId_status_idx" ON "holds"("branchId", "status");

-- CreateIndex
CREATE INDEX "fines_patronId_status_idx" ON "fines"("patronId", "status");

-- CreateIndex
CREATE INDEX "fines_loanId_idx" ON "fines"("loanId");

-- CreateIndex
CREATE INDEX "payments_patronId_status_idx" ON "payments"("patronId", "status");

-- CreateIndex
CREATE INDEX "payments_fineId_idx" ON "payments"("fineId");

-- CreateIndex
CREATE INDEX "payments_transactionReference_idx" ON "payments"("transactionReference");

-- CreateIndex
CREATE INDEX "digital_assets_libraryId_status_idx" ON "digital_assets"("libraryId", "status");

-- CreateIndex
CREATE INDEX "digital_assets_catalogRecordId_assetType_idx" ON "digital_assets"("catalogRecordId", "assetType");

-- CreateIndex
CREATE INDEX "events_libraryId_status_idx" ON "events"("libraryId", "status");

-- CreateIndex
CREATE INDEX "events_startsAt_idx" ON "events"("startsAt");

-- CreateIndex
CREATE INDEX "event_registrations_eventId_status_idx" ON "event_registrations"("eventId", "status");

-- CreateIndex
CREATE INDEX "event_registrations_patronId_idx" ON "event_registrations"("patronId");

-- CreateIndex
CREATE UNIQUE INDEX "event_registrations_eventId_patronId_key" ON "event_registrations"("eventId", "patronId");

-- CreateIndex
CREATE INDEX "vendors_libraryId_status_idx" ON "vendors"("libraryId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "vendors_libraryId_code_key" ON "vendors"("libraryId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_orderNumber_key" ON "purchase_orders"("orderNumber");

-- CreateIndex
CREATE INDEX "purchase_orders_libraryId_status_idx" ON "purchase_orders"("libraryId", "status");

-- CreateIndex
CREATE INDEX "purchase_orders_vendorId_idx" ON "purchase_orders"("vendorId");

-- CreateIndex
CREATE INDEX "purchase_order_items_purchaseOrderId_idx" ON "purchase_order_items"("purchaseOrderId");

-- CreateIndex
CREATE INDEX "purchase_order_items_catalogRecordId_idx" ON "purchase_order_items"("catalogRecordId");

-- CreateIndex
CREATE INDEX "inter_library_loans_patronId_status_idx" ON "inter_library_loans"("patronId", "status");

-- CreateIndex
CREATE INDEX "inter_library_loans_status_dueDate_idx" ON "inter_library_loans"("status", "dueDate");

-- CreateIndex
CREATE INDEX "import_export_jobs_libraryId_status_idx" ON "import_export_jobs"("libraryId", "status");

-- CreateIndex
CREATE INDEX "import_export_jobs_jobType_direction_idx" ON "import_export_jobs"("jobType", "direction");

-- CreateIndex
CREATE INDEX "notifications_patronId_status_idx" ON "notifications"("patronId", "status");

-- CreateIndex
CREATE INDEX "notifications_userId_status_idx" ON "notifications"("userId", "status");

-- CreateIndex
CREATE INDEX "notifications_template_status_idx" ON "notifications"("template", "status");

-- CreateIndex
CREATE INDEX "audit_logs_actorUserId_createdAt_idx" ON "audit_logs"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_entityId_idx" ON "audit_logs"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "audit_logs_action_createdAt_idx" ON "audit_logs"("action", "createdAt");

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "library_settings" ADD CONSTRAINT "library_settings_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "locations" ADD CONSTRAINT "locations_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shelves" ADD CONSTRAINT "shelves_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "locations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patron_profiles" ADD CONSTRAINT "patron_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patron_profiles" ADD CONSTRAINT "patron_profiles_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patron_profiles" ADD CONSTRAINT "patron_profiles_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_records" ADD CONSTRAINT "catalog_records_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_copies" ADD CONSTRAINT "item_copies_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_copies" ADD CONSTRAINT "item_copies_catalogRecordId_fkey" FOREIGN KEY ("catalogRecordId") REFERENCES "catalog_records"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_copies" ADD CONSTRAINT "item_copies_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_copies" ADD CONSTRAINT "item_copies_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_copies" ADD CONSTRAINT "item_copies_shelfId_fkey" FOREIGN KEY ("shelfId") REFERENCES "shelves"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_copies" ADD CONSTRAINT "item_copies_barcodeId_fkey" FOREIGN KEY ("barcodeId") REFERENCES "barcodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "barcodes" ADD CONSTRAINT "barcodes_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "barcodes" ADD CONSTRAINT "barcodes_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "patron_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loans" ADD CONSTRAINT "loans_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loans" ADD CONSTRAINT "loans_itemCopyId_fkey" FOREIGN KEY ("itemCopyId") REFERENCES "item_copies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loans" ADD CONSTRAINT "loans_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loans" ADD CONSTRAINT "loans_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "holds" ADD CONSTRAINT "holds_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "holds" ADD CONSTRAINT "holds_catalogRecordId_fkey" FOREIGN KEY ("catalogRecordId") REFERENCES "catalog_records"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "holds" ADD CONSTRAINT "holds_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "holds" ADD CONSTRAINT "holds_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fines" ADD CONSTRAINT "fines_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fines" ADD CONSTRAINT "fines_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fines" ADD CONSTRAINT "fines_loanId_fkey" FOREIGN KEY ("loanId") REFERENCES "loans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_fineId_fkey" FOREIGN KEY ("fineId") REFERENCES "fines"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digital_assets" ADD CONSTRAINT "digital_assets_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digital_assets" ADD CONSTRAINT "digital_assets_catalogRecordId_fkey" FOREIGN KEY ("catalogRecordId") REFERENCES "catalog_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendors" ADD CONSTRAINT "vendors_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "vendors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_catalogRecordId_fkey" FOREIGN KEY ("catalogRecordId") REFERENCES "catalog_records"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inter_library_loans" ADD CONSTRAINT "inter_library_loans_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inter_library_loans" ADD CONSTRAINT "inter_library_loans_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inter_library_loans" ADD CONSTRAINT "inter_library_loans_catalogRecordId_fkey" FOREIGN KEY ("catalogRecordId") REFERENCES "catalog_records"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_export_jobs" ADD CONSTRAINT "import_export_jobs_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_patronId_fkey" FOREIGN KEY ("patronId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "libraries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

