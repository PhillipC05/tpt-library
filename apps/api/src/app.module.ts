import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { AuditModule } from './audit/audit.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { ItemCopiesModule } from './item-copies/item-copies.module.js';
import { BarcodesModule } from './barcodes/barcodes.module.js';
import { CirculationModule } from './circulation/circulation.module.js';
import { HoldsModule } from './holds/holds.module.js';
import { FinesModule } from './fines/fines.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { EventsModule } from './events/events.module.js';
import { AcquisitionsModule } from './acquisitions/acquisitions.module.js';
import { InterLibraryLoansModule } from './inter-library-loans/inter-library-loans.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { DigitalAssetsModule } from './digital-assets/digital-assets.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { ImportExportModule } from './import-export/import-export.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { QueueModule } from './queue/queue.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    RolesModule,
    AuditModule,
    CatalogModule,
    ItemCopiesModule,
    BarcodesModule,
    CirculationModule,
    HoldsModule,
    FinesModule,
    PaymentsModule,
    EventsModule,
    AcquisitionsModule,
    InterLibraryLoansModule,
    SettingsModule,
    DigitalAssetsModule,
    NotificationsModule,
    ImportExportModule,
    ReportsModule,
    QueueModule
  ]
})
export class AppModule {}
