import {
  Prisma,
  PrismaClient,
  AuditAction,
  AuditActorType,
  BarcodeStatus,
  BarcodeType,
  BranchStatus,
  CatalogRecordStatus,
  CatalogRecordType,
  DigitalAssetStatus,
  DigitalAssetType,
  EventRegistrationStatus,
  EventStatus,
  EventType,
  HoldStatus,
  ImportExportJobDirection,
  ImportExportJobStatus,
  ImportExportJobType,
  InterLibraryLoanStatus,
  ItemCondition,
  ItemCopySource,
  ItemCopyStatus,
  LibrarySettingScope,
  LoanStatus,
  LocationStatus,
  LocationType,
  NotificationChannel,
  NotificationStatus,
  NotificationTemplate,
  PatronStatus,
  FineStatus,
  PaymentMethod,
  PaymentStatus,
  PurchaseOrderItemStatus,
  PurchaseOrderStatus,
  RoleName,
  ShelfStatus,
  StorageProvider,
  UserStatus,
  VendorStatus
} from '@prisma/client';

const prisma = new PrismaClient();

const ids = {
  library: '00000000-0000-0000-0000-000000000001',
  branch: '00000000-0000-0000-0000-000000000002',
  location: '00000000-0000-0000-0000-000000000003',
  shelf: '00000000-0000-0000-0000-000000000004',
  settingLoanPeriod: '00000000-0000-0000-0000-000000000101',
  settingRenewals: '00000000-0000-0000-0000-000000000102',
  settingFineRate: '00000000-0000-0000-0000-000000000103',
  settingPublicCatalog: '00000000-0000-0000-0000-000000000104',
  rolePatron: '00000000-0000-0000-0000-000000000201',
  roleLibrarian: '00000000-0000-0000-0000-000000000202',
  roleAdministrator: '00000000-0000-0000-0000-000000000203',
  userPatron: '00000000-0000-0000-0000-000000000301',
  userLibrarian: '00000000-0000-0000-0000-000000000302',
  userAdministrator: '00000000-0000-0000-0000-000000000303',
  patronProfile: '00000000-0000-0000-0000-000000000401',
  barcodePatron: '00000000-0000-0000-0000-000000000501',
  barcodeItem1: '00000000-0000-0000-0000-000000000502',
  barcodeItem2: '00000000-0000-0000-0000-000000000503',
  barcodeItem3: '00000000-0000-0000-0000-000000000504',
  catalogBook: '00000000-0000-0000-0000-000000000601',
  catalogLocalHistory: '00000000-0000-0000-0000-000000000602',
  catalogDigitalGuide: '00000000-0000-0000-0000-000000000603',
  copyBook1: '00000000-0000-0000-0000-000000000701',
  copyBook2: '00000000-0000-0000-0000-000000000702',
  copyBook3: '00000000-0000-0000-0000-000000000703',
  digitalCover: '00000000-0000-0000-0000-000000000801',
  loanActive: '00000000-0000-0000-0000-000000000901',
  loanReturnedOverdue: '00000000-0000-0000-0000-000000000902',
  holdReady: '00000000-0000-0000-0000-000000001001',
  fineOverdue: '00000000-0000-0000-0000-000000001101',
  paymentPartial: '00000000-0000-0000-0000-000000001201',
  eventWorkshop: '00000000-0000-0000-0000-000000001301',
  eventRegistration: '00000000-0000-0000-0000-000000001401',
  vendor: '00000000-0000-0000-0000-000000001501',
  purchaseOrder: '00000000-0000-0000-0000-000000001601',
  purchaseOrderItem: '00000000-0000-0000-0000-000000001701',
  interLibraryLoan: '00000000-0000-0000-0000-000000001801',
  importJob: '00000000-0000-0000-0000-000000001901',
  notification: '00000000-0000-0000-0000-000000002001',
  auditSeed: '00000000-0000-0000-0000-000000002101'
} as const;

const demoPasswords = {
  patron: 'Patron123!',
  librarian: 'Librarian123!',
  administrator: 'Administrator123!'
} as const;

const now = new Date();
const yesterday = addDays(-1);
const tomorrow = addDays(1);
const nextWeek = addDays(7);
const thirtyDaysAgo = addDays(-30);
const fiveDaysAgo = addDays(-5);

async function main() {
  await prisma.$transaction(async (tx) => {
    await seedRoles(tx);
    await seedLibrary(tx);
    await seedUsers(tx);
    await seedCatalog(tx);
    await seedCirculation(tx);
    await seedEvents(tx);
    await seedAcquisitions(tx);
    await seedOperations(tx);
  });

  console.log('Demo library seed completed.');
  console.log('Demo patron: patron@tpt.local / Patron123!');
  console.log('Demo librarian: librarian@tpt.local / Librarian123!');
  console.log('Demo administrator: administrator@tpt.local / Administrator123!');
}

async function seedRoles(tx: Prisma.TransactionClient) {
  await tx.role.upsert({
    where: { name: RoleName.PATRON },
    update: { description: 'Patron access for borrowing, holds, events, and account services.' },
    create: {
      id: ids.rolePatron,
      name: RoleName.PATRON,
      description: 'Patron access for borrowing, holds, events, and account services.',
      permissions: ['catalog:read', 'account:read', 'account:update', 'holds:create', 'events:register']
    }
  });

  await tx.role.upsert({
    where: { name: RoleName.LIBRARIAN },
    update: { description: 'Staff access for circulation, catalog maintenance, acquisitions, and patron support.' },
    create: {
      id: ids.roleLibrarian,
      name: RoleName.LIBRARIAN,
      description: 'Staff access for circulation, catalog maintenance, acquisitions, and patron support.',
      permissions: [
        'catalog:read',
        'catalog:write',
        'patrons:read',
        'patrons:write',
        'circulation:read',
        'circulation:write',
        'holds:manage',
        'fines:read',
        'payments:create',
        'events:manage'
      ]
    }
  });

  await tx.role.upsert({
    where: { name: RoleName.ADMINISTRATOR },
    update: { description: 'Full administrative access for system configuration, users, roles, imports, and audit review.' },
    create: {
      id: ids.roleAdministrator,
      name: RoleName.ADMINISTRATOR,
      description: 'Full administrative access for system configuration, users, roles, imports, and audit review.',
      permissions: ['*']
    }
  });
}

async function seedLibrary(tx: Prisma.TransactionClient) {
  await tx.library.upsert({
    where: { id: ids.library },
    update: {
      name: 'TPT Library',
      code: 'TPT',
      description: 'Demo library for the TPT Library platform.',
      timezone: 'Pacific/Auckland',
      currency: 'NZD',
      contactEmail: 'library@tpt.local',
      phone: '+64 9 555 0100',
      addressLine1: '100 Library Way',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ'
    },
    create: {
      id: ids.library,
      name: 'TPT Library',
      code: 'TPT',
      description: 'Demo library for the TPT Library platform.',
      timezone: 'Pacific/Auckland',
      currency: 'NZD',
      contactEmail: 'library@tpt.local',
      phone: '+64 9 555 0100',
      addressLine1: '100 Library Way',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ'
    }
  });

  await tx.branch.upsert({
    where: { id: ids.branch },
    update: {
      libraryId: ids.library,
      name: 'TPT Central',
      code: 'CENTRAL',
      status: BranchStatus.ACTIVE,
      addressLine1: '100 Library Way',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ',
      phone: '+64 9 555 0101',
      email: 'central@tpt.local',
      openingHours: {
        monday: '09:00-18:00',
        tuesday: '09:00-18:00',
        wednesday: '09:00-18:00',
        thursday: '09:00-20:00',
        friday: '09:00-17:00',
        saturday: '10:00-15:00',
        sunday: 'Closed'
      }
    },
    create: {
      id: ids.branch,
      libraryId: ids.library,
      name: 'TPT Central',
      code: 'CENTRAL',
      status: BranchStatus.ACTIVE,
      addressLine1: '100 Library Way',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ',
      phone: '+64 9 555 0101',
      email: 'central@tpt.local',
      openingHours: {
        monday: '09:00-18:00',
        tuesday: '09:00-18:00',
        wednesday: '09:00-18:00',
        thursday: '09:00-20:00',
        friday: '09:00-17:00',
        saturday: '10:00-15:00',
        sunday: 'Closed'
      }
    }
  });

  await tx.location.upsert({
    where: { id: ids.location },
    update: {
      branchId: ids.branch,
      name: 'General Collection',
      code: 'GEN',
      locationType: LocationType.STACKS,
      floor: '1',
      room: 'Reading Room A',
      status: LocationStatus.ACTIVE,
      description: 'Main public lending shelves.'
    },
    create: {
      id: ids.location,
      branchId: ids.branch,
      name: 'General Collection',
      code: 'GEN',
      locationType: LocationType.STACKS,
      floor: '1',
      room: 'Reading Room A',
      status: LocationStatus.ACTIVE,
      description: 'Main public lending shelves.'
    }
  });

  await tx.shelf.upsert({
    where: { id: ids.shelf },
    update: {
      locationId: ids.location,
      name: 'Fiction A-M',
      code: 'FIC-A-M',
      sequence: 1,
      capacity: 240,
      status: ShelfStatus.ACTIVE,
      description: 'Fiction shelves A through M.'
    },
    create: {
      id: ids.shelf,
      locationId: ids.location,
      name: 'Fiction A-M',
      code: 'FIC-A-M',
      sequence: 1,
      capacity: 240,
      status: ShelfStatus.ACTIVE,
      description: 'Fiction shelves A through M.'
    }
  });

  const settings = [
    {
      id: ids.settingLoanPeriod,
      category: 'circulation',
      key: 'loanPeriodDays',
      value: { defaultValue: 21, unit: 'days' },
      isPublic: true,
      description: 'Default loan period for standard adult items.'
    },
    {
      id: ids.settingRenewals,
      category: 'circulation',
      key: 'maxRenewals',
      value: { defaultValue: 2 },
      isPublic: true,
      description: 'Maximum renewals allowed for standard adult items.'
    },
    {
      id: ids.settingFineRate,
      category: 'fines',
      key: 'fineRatePerDay',
      value: { amount: 0.5, currency: 'NZD' },
      isPublic: true,
      description: 'Default overdue fine rate per day.'
    },
    {
      id: ids.settingPublicCatalog,
      category: 'catalog',
      key: 'publicCatalogEnabled',
      value: { enabled: true },
      isPublic: true,
      description: 'Whether the public catalog is enabled.'
    }
  ];

  await Promise.all(
    settings.map((setting) =>
      tx.librarySetting.upsert({
        where: { id: setting.id },
        update: {
          libraryId: ids.library,
          scope: LibrarySettingScope.LIBRARY,
          category: setting.category,
          key: setting.key,
          value: setting.value,
          isPublic: setting.isPublic,
          description: setting.description
        },
        create: {
          id: setting.id,
          libraryId: ids.library,
          scope: LibrarySettingScope.LIBRARY,
          category: setting.category,
          key: setting.key,
          value: setting.value,
          isPublic: setting.isPublic,
          description: setting.description
        }
      })
    )
  );
}

async function seedUsers(tx: Prisma.TransactionClient) {
  const patronUser = await upsertUser(tx, {
    id: ids.userPatron,
    email: 'patron@tpt.local',
    displayName: 'Demo Patron',
    password: demoPasswords.patron
  });

  const librarianUser = await upsertUser(tx, {
    id: ids.userLibrarian,
    email: 'librarian@tpt.local',
    displayName: 'Demo Librarian',
    password: demoPasswords.librarian
  });

  const administratorUser = await upsertUser(tx, {
    id: ids.userAdministrator,
    email: 'administrator@tpt.local',
    displayName: 'Demo Administrator',
    password: demoPasswords.administrator
  });

  await assignRoles(tx, patronUser.id, [RoleName.PATRON]);
  await assignRoles(tx, librarianUser.id, [RoleName.LIBRARIAN]);
  await assignRoles(tx, administratorUser.id, [RoleName.ADMINISTRATOR, RoleName.LIBRARIAN, RoleName.PATRON]);

  await tx.patronProfile.upsert({
    where: { userId: patronUser.id },
    update: {
      libraryId: ids.library,
      branchId: ids.branch,
      patronNumber: 'P000001',
      status: PatronStatus.ACTIVE,
      addressLine1: '12 Patron Street',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ',
      phoneNumber: '+64 21 555 0100',
      dateOfBirth: new Date('1990-04-12T00:00:00.000Z'),
      emergencyContactName: 'Alex Patron',
      emergencyContactPhone: '+64 21 555 0101',
      notes: 'Demo patron account for testing public library workflows.'
    },
    create: {
      id: ids.patronProfile,
      userId: patronUser.id,
      libraryId: ids.library,
      branchId: ids.branch,
      patronNumber: 'P000001',
      status: PatronStatus.ACTIVE,
      addressLine1: '12 Patron Street',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ',
      phoneNumber: '+64 21 555 0100',
      dateOfBirth: new Date('1990-04-12T00:00:00.000Z'),
      emergencyContactName: 'Alex Patron',
      emergencyContactPhone: '+64 21 555 0101',
      notes: 'Demo patron account for testing public library workflows.'
    }
  });

  await tx.barcode.upsert({
    where: { value: 'P000001' },
    update: {
      libraryId: ids.library,
      barcodeType: BarcodeType.PATRON,
      status: BarcodeStatus.ACTIVE,
      patronId: ids.patronProfile,
      notes: 'Demo patron barcode.'
    },
    create: {
      id: ids.barcodePatron,
      libraryId: ids.library,
      value: 'P000001',
      barcodeType: BarcodeType.PATRON,
      status: BarcodeStatus.ACTIVE,
      patronId: ids.patronProfile,
      notes: 'Demo patron barcode.'
    }
  });
}

async function seedCatalog(tx: Prisma.TransactionClient) {
  const catalogBook = await tx.catalogRecord.upsert({
    where: { id: ids.catalogBook },
    update: {
      libraryId: ids.library,
      recordType: CatalogRecordType.BOOK,
      status: CatalogRecordStatus.ACTIVE,
      title: 'The Luminous Library',
      subtitle: 'A story about discovery',
      edition: 'First edition',
      publicationYear: 2021,
      publisher: 'Harbour Press',
      placeOfPublication: 'Auckland',
      language: 'en',
      isbn: '9781234567890',
      dewey: new Prisma.Decimal(823.92),
      authors: ['Mara Rowan'],
      subjects: ['Fiction', 'Libraries', 'New Zealand'],
      tags: ['demo', 'featured'],
      description: 'A warm contemporary novel set inside a community library.',
      coverImageUrl: 'https://example.local/covers/luminous-library.jpg'
    },
    create: {
      id: ids.catalogBook,
      libraryId: ids.library,
      recordType: CatalogRecordType.BOOK,
      status: CatalogRecordStatus.ACTIVE,
      title: 'The Luminous Library',
      subtitle: 'A story about discovery',
      edition: 'First edition',
      publicationYear: 2021,
      publisher: 'Harbour Press',
      placeOfPublication: 'Auckland',
      language: 'en',
      isbn: '9781234567890',
      dewey: new Prisma.Decimal(823.92),
      authors: ['Mara Rowan'],
      subjects: ['Fiction', 'Libraries', 'New Zealand'],
      tags: ['demo', 'featured'],
      description: 'A warm contemporary novel set inside a community library.',
      coverImageUrl: 'https://example.local/covers/luminous-library.jpg'
    }
  });

  await tx.catalogRecord.upsert({
    where: { id: ids.catalogLocalHistory },
    update: {
      libraryId: ids.library,
      recordType: CatalogRecordType.BOOK,
      status: CatalogRecordStatus.ACTIVE,
      title: 'Auckland Harbour Histories',
      publicationYear: 2018,
      publisher: 'Coastal Books',
      placeOfPublication: 'Wellington',
      language: 'en',
      isbn: '9781234567897',
      dewey: new Prisma.Decimal(993.71),
      authors: ['Thomas Reed'],
      subjects: ['History', 'Auckland', 'Maritime'],
      tags: ['demo', 'local-history'],
      description: 'Illustrated local history of Auckland Harbour communities.'
    },
    create: {
      id: ids.catalogLocalHistory,
      libraryId: ids.library,
      recordType: CatalogRecordType.BOOK,
      status: CatalogRecordStatus.ACTIVE,
      title: 'Auckland Harbour Histories',
      publicationYear: 2018,
      publisher: 'Coastal Books',
      placeOfPublication: 'Wellington',
      language: 'en',
      isbn: '9781234567897',
      dewey: new Prisma.Decimal(993.71),
      authors: ['Thomas Reed'],
      subjects: ['History', 'Auckland', 'Maritime'],
      tags: ['demo', 'local-history'],
      description: 'Illustrated local history of Auckland Harbour communities.'
    }
  });

  await tx.catalogRecord.upsert({
    where: { id: ids.catalogDigitalGuide },
    update: {
      libraryId: ids.library,
      recordType: CatalogRecordType.ELECTRONIC_RESOURCE,
      status: CatalogRecordStatus.ACTIVE,
      title: 'Digital Literacy Starter Guide',
      publicationYear: 2024,
      publisher: 'TPT Library',
      placeOfPublication: 'Auckland',
      language: 'en',
      authors: ['TPT Library Learning Team'],
      subjects: ['Digital literacy', 'Computers', 'Training'],
      tags: ['demo', 'digital'],
      description: 'A practical guide for first-time computer and internet users.'
    },
    create: {
      id: ids.catalogDigitalGuide,
      libraryId: ids.library,
      recordType: CatalogRecordType.ELECTRONIC_RESOURCE,
      status: CatalogRecordStatus.ACTIVE,
      title: 'Digital Literacy Starter Guide',
      publicationYear: 2024,
      publisher: 'TPT Library',
      placeOfPublication: 'Auckland',
      language: 'en',
      authors: ['TPT Library Learning Team'],
      subjects: ['Digital literacy', 'Computers', 'Training'],
      tags: ['demo', 'digital'],
      description: 'A practical guide for first-time computer and internet users.'
    }
  });

  await tx.digitalAsset.upsert({
    where: { id: ids.digitalCover },
    update: {
      libraryId: ids.library,
      catalogRecordId: catalogBook.id,
      assetType: DigitalAssetType.COVER,
      status: DigitalAssetStatus.ACTIVE,
      title: 'The Luminous Library cover',
      mimeType: 'image/jpeg',
      fileSizeBytes: BigInt(245760),
      checksum: 'demo-sha256-cover-image',
      storageProvider: StorageProvider.EXTERNAL_URL,
      url: 'https://example.local/covers/luminous-library.jpg',
      publicUrl: 'https://example.local/covers/luminous-library.jpg',
      metadata: { width: 800, height: 1200, source: 'demo' }
    },
    create: {
      id: ids.digitalCover,
      libraryId: ids.library,
      catalogRecordId: catalogBook.id,
      assetType: DigitalAssetType.COVER,
      status: DigitalAssetStatus.ACTIVE,
      title: 'The Luminous Library cover',
      mimeType: 'image/jpeg',
      fileSizeBytes: BigInt(245760),
      checksum: 'demo-sha256-cover-image',
      storageProvider: StorageProvider.EXTERNAL_URL,
      url: 'https://example.local/covers/luminous-library.jpg',
      publicUrl: 'https://example.local/covers/luminous-library.jpg',
      metadata: { width: 800, height: 1200, source: 'demo' }
    }
  });

  await createItemCopy(tx, {
    id: ids.copyBook1,
    barcodeId: ids.barcodeItem1,
    barcodeValue: 'TPT-ITEM-000001',
    catalogRecordId: catalogBook.id,
    accessionNumber: 'ACC-000001',
    callNumber: 'ROW LUM',
    copyNumber: 1,
    status: ItemCopyStatus.CHECKED_OUT,
    acquisitionCost: new Prisma.Decimal(34.99)
  });

  await createItemCopy(tx, {
    id: ids.copyBook2,
    barcodeId: ids.barcodeItem2,
    barcodeValue: 'TPT-ITEM-000002',
    catalogRecordId: ids.catalogLocalHistory,
    accessionNumber: 'ACC-000002',
    callNumber: '993.71 REE',
    copyNumber: 1,
    status: ItemCopyStatus.AVAILABLE,
    acquisitionCost: new Prisma.Decimal(49.95)
  });

  await createItemCopy(tx, {
    id: ids.copyBook3,
    barcodeId: ids.barcodeItem3,
    barcodeValue: 'TPT-ITEM-000003',
    catalogRecordId: ids.catalogDigitalGuide,
    accessionNumber: 'ACC-000003',
    callNumber: '004 DIG',
    copyNumber: 1,
    status: ItemCopyStatus.ON_HOLD,
    acquisitionCost: new Prisma.Decimal(0)
  });
}

async function seedCirculation(tx: Prisma.TransactionClient) {
  const patronProfile = await tx.patronProfile.findUniqueOrThrow({ where: { id: ids.patronProfile } });

  await tx.loan.upsert({
    where: { id: ids.loanActive },
    update: {
      libraryId: ids.library,
      itemCopyId: ids.copyBook1,
      patronId: patronProfile.userId,
      branchId: ids.branch,
      status: LoanStatus.ACTIVE,
      loanDate: addDays(-7),
      dueDate: addDays(14),
      returnDate: null,
      renewedCount: 0,
      maxRenewals: 2,
      notes: 'Demo active loan.'
    },
    create: {
      id: ids.loanActive,
      libraryId: ids.library,
      itemCopyId: ids.copyBook1,
      patronId: patronProfile.userId,
      branchId: ids.branch,
      status: LoanStatus.ACTIVE,
      loanDate: addDays(-7),
      dueDate: addDays(14),
      returnDate: null,
      renewedCount: 0,
      maxRenewals: 2,
      notes: 'Demo active loan.'
    }
  });

  await tx.loan.upsert({
    where: { id: ids.loanReturnedOverdue },
    update: {
      libraryId: ids.library,
      itemCopyId: ids.copyBook2,
      patronId: patronProfile.userId,
      branchId: ids.branch,
      status: LoanStatus.RETURNED,
      loanDate: thirtyDaysAgo,
      dueDate: yesterday,
      returnDate: fiveDaysAgo,
      renewedCount: 0,
      maxRenewals: 2,
      notes: 'Demo returned overdue loan.'
    },
    create: {
      id: ids.loanReturnedOverdue,
      libraryId: ids.library,
      itemCopyId: ids.copyBook2,
      patronId: patronProfile.userId,
      branchId: ids.branch,
      status: LoanStatus.RETURNED,
      loanDate: thirtyDaysAgo,
      dueDate: yesterday,
      returnDate: fiveDaysAgo,
      renewedCount: 0,
      maxRenewals: 2,
      notes: 'Demo returned overdue loan.'
    }
  });

  await tx.hold.upsert({
    where: { id: ids.holdReady },
    update: {
      libraryId: ids.library,
      catalogRecordId: ids.catalogDigitalGuide,
      patronId: patronProfile.userId,
      branchId: ids.branch,
      status: HoldStatus.READY,
      placedAt: addDays(-3),
      expiresAt: nextWeek,
      queuePosition: 1,
      priority: 0,
      notes: 'Demo hold ready for pickup.'
    },
    create: {
      id: ids.holdReady,
      libraryId: ids.library,
      catalogRecordId: ids.catalogDigitalGuide,
      patronId: patronProfile.userId,
      branchId: ids.branch,
      status: HoldStatus.READY,
      placedAt: addDays(-3),
      expiresAt: nextWeek,
      queuePosition: 1,
      priority: 0,
      notes: 'Demo hold ready for pickup.'
    }
  });

  await tx.fine.upsert({
    where: { id: ids.fineOverdue },
    update: {
      libraryId: ids.library,
      patronId: patronProfile.userId,
      loanId: ids.loanReturnedOverdue,
      amount: new Prisma.Decimal(2.5),
      paidAmount: new Prisma.Decimal(1.25),
      status: 'OPEN' as FineStatus,
      reason: 'Overdue fine',
      issuedAt: fiveDaysAgo,
      dueAt: tomorrow,
      settledAt: null,
      notes: 'Demo fine with a partial payment.'
    },
    create: {
      id: ids.fineOverdue,
      libraryId: ids.library,
      patronId: patronProfile.userId,
      loanId: ids.loanReturnedOverdue,
      amount: new Prisma.Decimal(2.5),
      paidAmount: new Prisma.Decimal(1.25),
      status: 'OPEN' as FineStatus,
      reason: 'Overdue fine',
      issuedAt: fiveDaysAgo,
      dueAt: tomorrow,
      settledAt: null,
      notes: 'Demo fine with a partial payment.'
    }
  });

  await tx.payment.upsert({
    where: { id: ids.paymentPartial },
    update: {
      libraryId: ids.library,
      patronId: patronProfile.userId,
      fineId: ids.fineOverdue,
      amount: new Prisma.Decimal(1.25),
      method: PaymentMethod.CASH,
      status: PaymentStatus.COMPLETED,
      transactionReference: 'DEMO-CASH-000001',
      processedAt: fiveDaysAgo,
      notes: 'Partial demo payment.'
    },
    create: {
      id: ids.paymentPartial,
      libraryId: ids.library,
      patronId: patronProfile.userId,
      fineId: ids.fineOverdue,
      amount: new Prisma.Decimal(1.25),
      method: PaymentMethod.CASH,
      status: PaymentStatus.COMPLETED,
      transactionReference: 'DEMO-CASH-000001',
      processedAt: fiveDaysAgo,
      notes: 'Partial demo payment.'
    }
  });
}

async function seedEvents(tx: Prisma.TransactionClient) {
  const patronProfile = await tx.patronProfile.findUniqueOrThrow({ where: { id: ids.patronProfile } });

  await tx.event.upsert({
    where: { id: ids.eventWorkshop },
    update: {
      libraryId: ids.library,
      branchId: ids.branch,
      eventType: EventType.WORKSHOP,
      status: EventStatus.PUBLISHED,
      title: 'Intro to Online Catalogues',
      description: 'A beginner-friendly workshop on searching the library catalogue and placing holds.',
      locationName: 'Training Room',
      startsAt: addDays(10),
      endsAt: addDays(10, 2),
      capacity: 20,
      registrationOpensAt: addDays(-14),
      registrationClosesAt: addDays(8)
    },
    create: {
      id: ids.eventWorkshop,
      libraryId: ids.library,
      branchId: ids.branch,
      eventType: EventType.WORKSHOP,
      status: EventStatus.PUBLISHED,
      title: 'Intro to Online Catalogues',
      description: 'A beginner-friendly workshop on searching the library catalogue and placing holds.',
      locationName: 'Training Room',
      startsAt: addDays(10),
      endsAt: addDays(10, 2),
      capacity: 20,
      registrationOpensAt: addDays(-14),
      registrationClosesAt: addDays(8)
    }
  });

  await tx.eventRegistration.upsert({
    where: { id: ids.eventRegistration },
    update: {
      eventId: ids.eventWorkshop,
      patronId: patronProfile.userId,
      status: EventRegistrationStatus.REGISTERED,
      registeredAt: addDays(-5),
      attendedAt: null,
      cancelledAt: null,
      notes: 'Demo event registration.'
    },
    create: {
      id: ids.eventRegistration,
      eventId: ids.eventWorkshop,
      patronId: patronProfile.userId,
      status: EventRegistrationStatus.REGISTERED,
      registeredAt: addDays(-5),
      attendedAt: null,
      cancelledAt: null,
      notes: 'Demo event registration.'
    }
  });
}

async function seedAcquisitions(tx: Prisma.TransactionClient) {
  await tx.vendor.upsert({
    where: { id: ids.vendor },
    update: {
      libraryId: ids.library,
      name: 'Harbour Books Ltd',
      code: 'HARBOUR',
      status: VendorStatus.ACTIVE,
      contactName: 'Sam Supplier',
      email: 'orders@harbourbooks.example',
      phone: '+64 9 555 0200',
      website: 'https://harbourbooks.example',
      addressLine1: '50 Wharf Road',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ',
      notes: 'Demo book vendor.'
    },
    create: {
      id: ids.vendor,
      libraryId: ids.library,
      name: 'Harbour Books Ltd',
      code: 'HARBOUR',
      status: VendorStatus.ACTIVE,
      contactName: 'Sam Supplier',
      email: 'orders@harbourbooks.example',
      phone: '+64 9 555 0200',
      website: 'https://harbourbooks.example',
      addressLine1: '50 Wharf Road',
      city: 'Auckland',
      region: 'Auckland',
      postalCode: '1010',
      country: 'NZ',
      notes: 'Demo book vendor.'
    }
  });

  await tx.purchaseOrder.upsert({
    where: { id: ids.purchaseOrder },
    update: {
      libraryId: ids.library,
      vendorId: ids.vendor,
      branchId: ids.branch,
      status: PurchaseOrderStatus.SUBMITTED,
      orderNumber: 'PO-DEMO-0001',
      orderedAt: addDays(-2),
      expectedAt: nextWeek,
      total: new Prisma.Decimal(349.8),
      notes: 'Demo purchase order for new adult fiction.'
    },
    create: {
      id: ids.purchaseOrder,
      libraryId: ids.library,
      vendorId: ids.vendor,
      branchId: ids.branch,
      status: PurchaseOrderStatus.SUBMITTED,
      orderNumber: 'PO-DEMO-0001',
      orderedAt: addDays(-2),
      expectedAt: nextWeek,
      total: new Prisma.Decimal(349.8),
      notes: 'Demo purchase order for new adult fiction.'
    }
  });

  await tx.purchaseOrderItem.upsert({
    where: { id: ids.purchaseOrderItem },
    update: {
      purchaseOrderId: ids.purchaseOrder,
      catalogRecordId: ids.catalogBook,
      title: 'The Luminous Library',
      quantity: 10,
      unitPrice: new Prisma.Decimal(34.98),
      receivedQuantity: 0,
      status: PurchaseOrderItemStatus.ORDERED,
      notes: 'Demo order line.'
    },
    create: {
      id: ids.purchaseOrderItem,
      purchaseOrderId: ids.purchaseOrder,
      catalogRecordId: ids.catalogBook,
      title: 'The Luminous Library',
      quantity: 10,
      unitPrice: new Prisma.Decimal(34.98),
      receivedQuantity: 0,
      status: PurchaseOrderItemStatus.ORDERED,
      notes: 'Demo order line.'
    }
  });
}

async function seedOperations(tx: Prisma.TransactionClient) {
  const patronProfile = await tx.patronProfile.findUniqueOrThrow({ where: { id: ids.patronProfile } });

  await tx.interLibraryLoan.upsert({
    where: { id: ids.interLibraryLoan },
    update: {
      libraryId: ids.library,
      patronId: patronProfile.userId,
      catalogRecordId: ids.catalogLocalHistory,
      title: 'Auckland Harbour Histories',
      lendingLibraryName: 'North Shore Public Library',
      status: InterLibraryLoanStatus.RECEIVED,
      requestDate: addDays(-12),
      dueDate: addDays(18),
      receivedDate: addDays(-1),
      returnedDate: null,
      notes: 'Demo inter-library loan.'
    },
    create: {
      id: ids.interLibraryLoan,
      libraryId: ids.library,
      patronId: patronProfile.userId,
      catalogRecordId: ids.catalogLocalHistory,
      title: 'Auckland Harbour Histories',
      lendingLibraryName: 'North Shore Public Library',
      status: InterLibraryLoanStatus.RECEIVED,
      requestDate: addDays(-12),
      dueDate: addDays(18),
      receivedDate: addDays(-1),
      returnedDate: null,
      notes: 'Demo inter-library loan.'
    }
  });

  await tx.importExportJob.upsert({
    where: { id: ids.importJob },
    update: {
      libraryId: ids.library,
      jobType: ImportExportJobType.CATALOG_IMPORT,
      direction: ImportExportJobDirection.IMPORT,
      status: ImportExportJobStatus.SUCCEEDED,
      fileName: 'demo-catalog-import.csv',
      recordCount: 3,
      processedCount: 3,
      errorCount: 0,
      startedAt: addDays(-1),
      completedAt: addDays(-1, 0, 15),
      errorMessage: null
    },
    create: {
      id: ids.importJob,
      libraryId: ids.library,
      jobType: ImportExportJobType.CATALOG_IMPORT,
      direction: ImportExportJobDirection.IMPORT,
      status: ImportExportJobStatus.SUCCEEDED,
      fileName: 'demo-catalog-import.csv',
      recordCount: 3,
      processedCount: 3,
      errorCount: 0,
      startedAt: addDays(-1),
      completedAt: addDays(-1, 0, 15),
      errorMessage: null
    }
  });

  await tx.notification.upsert({
    where: { id: ids.notification },
    update: {
      libraryId: ids.library,
      patronId: patronProfile.userId,
      userId: ids.userLibrarian,
      template: NotificationTemplate.HOLD_READY,
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.SENT,
      subject: 'Your hold is ready',
      body: 'Demo notification: Auckland Harbour Histories is ready for pickup at TPT Central.',
      metadata: { holdId: ids.holdReady, branchCode: 'CENTRAL' },
      sentAt: addDays(-1),
      deliveredAt: addDays(-1, 0, 2),
      failedAt: null
    },
    create: {
      id: ids.notification,
      libraryId: ids.library,
      patronId: patronProfile.userId,
      userId: ids.userLibrarian,
      template: NotificationTemplate.HOLD_READY,
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.SENT,
      subject: 'Your hold is ready',
      body: 'Demo notification: Auckland Harbour Histories is ready for pickup at TPT Central.',
      metadata: { holdId: ids.holdReady, branchCode: 'CENTRAL' },
      sentAt: addDays(-1),
      deliveredAt: addDays(-1, 0, 2),
      failedAt: null
    }
  });

  await tx.auditLog.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ids.auditSeed,
        libraryId: ids.library,
        actorUserId: ids.userAdministrator,
        actorType: AuditActorType.USER,
        action: AuditAction.IMPORT,
        entityType: 'SeedJob',
        entityId: 'demo-library',
        description: 'Seeded demo library data for development and demonstrations.',
        ipAddress: '127.0.0.1',
        userAgent: 'tpt-database-seed',
        metadata: { script: 'prisma/seed.ts', version: 'demo' }
      }
    ]
  });
}

async function upsertUser(
  tx: Prisma.TransactionClient,
  input: { id: string; email: string; displayName: string; password: string }
) {
  const passwordHash = hashPassword(input.password);

  return tx.user.upsert({
    where: { email: input.email },
    update: {
      displayName: input.displayName,
      passwordHash,
      passwordChangedAt: now,
      status: UserStatus.ACTIVE,
      lastLoginAt: now
    },
    create: {
      id: input.id,
      email: input.email,
      displayName: input.displayName,
      passwordHash,
      passwordChangedAt: now,
      status: UserStatus.ACTIVE,
      lastLoginAt: now
    }
  });
}

async function assignRoles(tx: Prisma.TransactionClient, userId: string, roleNames: RoleName[]) {
  for (const roleName of roleNames) {
    const role = await tx.role.findUniqueOrThrow({ where: { name: roleName } });
    await tx.userRole.upsert({
      where: { userId_roleId: { userId, roleId: role.id } },
      update: {},
      create: {
        userId,
        roleId: role.id,
        grantedBy: ids.userAdministrator,
        grantedAt: now
      }
    });
  }
}

async function createItemCopy(
  tx: Prisma.TransactionClient,
  input: {
    id: string;
    barcodeId: string;
    barcodeValue: string;
    catalogRecordId: string;
    accessionNumber: string;
    callNumber: string;
    copyNumber: number;
    status: ItemCopyStatus;
    acquisitionCost: Prisma.Decimal;
  }
) {
  await tx.barcode.upsert({
    where: { value: input.barcodeValue },
    update: {
      libraryId: ids.library,
      barcodeType: BarcodeType.ITEM,
      status: BarcodeStatus.ACTIVE,
      notes: 'Demo item barcode.'
    },
    create: {
      id: input.barcodeId,
      libraryId: ids.library,
      value: input.barcodeValue,
      barcodeType: BarcodeType.ITEM,
      status: BarcodeStatus.ACTIVE,
      notes: 'Demo item barcode.'
    }
  });

  await tx.itemCopy.upsert({
    where: { id: input.id },
    update: {
      libraryId: ids.library,
      catalogRecordId: input.catalogRecordId,
      branchId: ids.branch,
      locationId: ids.location,
      shelfId: ids.shelf,
      barcodeId: input.barcodeId,
      accessionNumber: input.accessionNumber,
      callNumber: input.callNumber,
      copyNumber: input.copyNumber,
      status: input.status,
      condition: ItemCondition.FINE,
      acquisitionCost: input.acquisitionCost,
      source: ItemCopySource.PURCHASE,
      loanable: true,
      notes: 'Demo item copy.'
    },
    create: {
      id: input.id,
      libraryId: ids.library,
      catalogRecordId: input.catalogRecordId,
      branchId: ids.branch,
      locationId: ids.location,
      shelfId: ids.shelf,
      barcodeId: input.barcodeId,
      accessionNumber: input.accessionNumber,
      callNumber: input.callNumber,
      copyNumber: input.copyNumber,
      status: input.status,
      condition: ItemCondition.FINE,
      acquisitionCost: input.acquisitionCost,
      source: ItemCopySource.PURCHASE,
      loanable: true,
      notes: 'Demo item copy.'
    }
  });
}

function hashPassword(password: string) {
  const crypto = require('node:crypto') as typeof import('node:crypto');
  return crypto.pbkdf2Sync(password, 'tpt-library-demo-salt', 310000, 64, 'sha512').toString('hex');
}

function addDays(days: number, hours = 0, minutes = 0) {
  return new Date(now.getTime() + days * 86_400_000 + hours * 3_600_000 + minutes * 60_000);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });