# Database Schema Reference

## Overview

TPT Library uses PostgreSQL with Prisma ORM. The schema defines all data models for the library management system.

## Models

### User
- `id` (UUID, PK)
- `email` (String, unique)
- `name` (String)
- `passwordHash` (String)
- `status` (UserStatus: ACTIVE, SUSPENDED, INACTIVE)
- `lastLoginAt` (DateTime?)
- `createdAt`, `updatedAt` (DateTime)

### Role
- `id` (UUID, PK)
- `name` (RoleName: PATRON, LIBRARIAN, ADMINISTRATOR, SYSTEM)
- `permissions` (String[]) — Format: `resource:action`
- `createdAt` (DateTime)

### UserRole
- `id` (UUID, PK)
- `userId` (FK → User)
- `roleId` (FK → Role)
- `grantedBy` (String?)
- `expiresAt` (DateTime?)
- `createdAt` (DateTime)

### PatronProfile
- `id` (UUID, PK)
- `userId` (FK → User, unique)
- `barcode` (String, unique)
- `phone`, `address`, `dateOfBirth` (String?)
- `cardNumber` (String, unique)
- `createdAt`, `updatedAt` (DateTime)

### LibrarySetting
- `id` (UUID, PK)
- `key` (String, unique)
- `value` (JSON)
- `updatedAt` (DateTime)

### Branch
- `id` (UUID, PK)
- `name`, `address`, `phone`, `email` (String)
- `isActive` (Boolean)
- `createdAt`, `updatedAt` (DateTime)

### Shelf
- `id` (UUID, PK)
- `name` (String)
- `branchId` (FK → Branch)
- `rangeStart`, `rangeEnd` (String)

### CatalogRecord
- `id` (UUID, PK)
- `title`, `author` (String)
- `isbn`, `publisher` (String?)
- `format` (String)
- `year`, `pages` (Int?)
- `language` (String?)
- `description` (String?)
- `subjects` (String[])
- `createdAt`, `updatedAt` (DateTime)

### ItemCopy
- `id` (UUID, PK)
- `barcode` (String, unique)
- `recordId` (FK → CatalogRecord)
- `branchId` (FK → Branch)
- `shelfId` (FK → Shelf?)
- `status` (ItemStatus: AVAILABLE, CHECKED_OUT, ON_HOLD, LOST, IN_REPAIR)
- `createdAt`, `updatedAt` (DateTime)

### Loan
- `id` (UUID, PK)
- `patronId` (FK → PatronProfile)
- `itemId` (FK → ItemCopy)
- `checkedOutAt`, `dueDate` (DateTime)
- `returnedAt` (DateTime?)
- `renewalsUsed` (Int, default 0)
- `status` (LoanStatus: ACTIVE, OVERDUE, RETURNED)
- `createdAt`, `updatedAt` (DateTime)

### Hold
- `id` (UUID, PK)
- `patronId` (FK → PatronProfile)
- `recordId` (FK → CatalogRecord)
- `branchId` (FK → Branch?)
- `position` (Int)
- `status` (HoldStatus: PENDING, READY, FULFILLED, CANCELLED)
- `createdAt`, `updatedAt` (DateTime)

### Fine
- `id` (UUID, PK)
- `patronId` (FK → PatronProfile)
- `loanId` (FK → Loan?)
- `amount` (Decimal)
- `description` (String)
- `status` (FineStatus: UNPAID, PAID, WAIVED)
- `createdAt` (DateTime)

### Payment
- `id` (UUID, PK)
- `patronId` (FK → PatronProfile)
- `amount` (Decimal)
- `method` (String)
- `reference` (String?)
- `createdAt` (DateTime)

### PaymentFine
- `id` (UUID, PK)
- `paymentId` (FK → Payment)
- `fineId` (FK → Fine)

### DigitalAsset
- `id` (UUID, PK)
- `recordId` (FK → CatalogRecord)
- `title`, `format`, `mimeType` (String)
- `fileSize` (Int)
- `storageKey` (String)
- `downloadCount` (Int, default 0)
- `createdAt` (DateTime)

### Event
- `id` (UUID, PK)
- `title` (String)
- `description` (String?)
- `date`, `time`, `location` (String)
- `category` (String)
- `capacity` (Int)
- `status` (EventStatus: ACTIVE, CANCELLED, COMPLETED)
- `createdAt`, `updatedAt` (DateTime)

### EventRegistration
- `id` (UUID, PK)
- `eventId` (FK → Event)
- `patronId` (FK → PatronProfile)
- `status` (RegistrationStatus: REGISTERED, WAITLISTED, ATTENDED, CANCELLED)
- `position` (Int?)
- `createdAt` (DateTime)

### Vendor
- `id` (UUID, PK)
- `name`, `contactName`, `email`, `phone`, `address`, `notes` (String?)
- `isActive` (Boolean)
- `createdAt`, `updatedAt` (DateTime)

### PurchaseOrder
- `id` (UUID, PK)
- `vendorId` (FK → Vendor)
- `title` (String?)
- `status` (OrderStatus: DRAFT, ORDERED, PARTIAL, RECEIVED, CANCELLED)
- `createdAt`, `orderedAt`, `receivedAt` (DateTime?)

### PurchaseOrderLine
- `id` (UUID, PK)
- `orderId` (FK → PurchaseOrder)
- `catalogRecordId` (FK → CatalogRecord?)
- `title` (String)
- `quantity`, `received` (Int)
- `unitPrice` (Decimal)
- `fund` (String?)

### InterLibraryLoan
- `id` (UUID, PK)
- `patronId` (FK → PatronProfile)
- `partnerLibraryId` (FK → PartnerLibrary)
- `title`, `author`, `isbn` (String?)
- `type` (ILLType: BORROW, LEND)
- `status` (ILLStatus: PENDING, APPROVED, SHIPPED, IN_TRANSIT, RECEIVED, RETURNED, COMPLETED, CANCELLED)
- `requestDate`, `shippedDate`, `receivedDate`, `dueDate`, `returnDate` (DateTime?)
- `trackingNumber`, `shippingNotes` (String?)

### PartnerLibrary
- `id` (UUID, PK)
- `name`, `contactName`, `email`, `phone`, `address` (String)
- `notes` (String?)
- `isActive` (Boolean)
- `createdAt` (DateTime)

### ImportJob
- `id` (UUID, PK)
- `type` (String)
- `status` (JobStatus: PENDING, PROCESSING, COMPLETED, FAILED)
- `totalRows`, `processedRows`, `errorRows` (Int)
- `createdAt`, `completedAt` (DateTime?)

### ImportError
- `id` (UUID, PK)
- `jobId` (FK → ImportJob)
- `row` (Int)
- `field`, `message`, `value` (String)

### Notification
- `id` (UUID, PK)
- `patronId` (FK → PatronProfile)
- `type`, `subject` (String)
- `body` (String)
- `status` (NotificationStatus: PENDING, SENT, FAILED)
- `sentAt` (DateTime?)
- `createdAt` (DateTime)

### AuditLog
- `id` (UUID, PK)
- `userId` (FK → User?)
- `action` (AuditAction)
- `resource` (String)
- `resourceId` (String?)
- `details` (JSON?)
- `ipAddress` (String?)
- `createdAt` (DateTime)
