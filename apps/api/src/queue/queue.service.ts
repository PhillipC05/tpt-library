import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Queue, type Redis as RedisConnection } from 'bullmq';
import { Redis } from 'ioredis';

const QUEUE_NOTIFICATIONS = 'tpt:notifications';
const QUEUE_SEARCH_INDEX = 'tpt:search-index';

export type NotificationJobData = {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text?: string;
};

export type SearchIndexJobData = {
  action: 'index' | 'delete';
  record: {
    id: string;
    title: string;
    author: string;
    isbn?: string;
    format: string;
    subjects?: string[];
    copies?: { id: string; barcode: string; branch: string; status: string }[];
  };
};

@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private readonly connection: RedisConnection;
  private readonly notificationsQueue: Queue<NotificationJobData>;
  private readonly searchIndexQueue: Queue<SearchIndexJobData>;

  constructor() {
    const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
    this.connection = new Redis(redisUrl, { maxRetriesPerRequest: null }) as unknown as RedisConnection;

    this.notificationsQueue = new Queue<NotificationJobData>(QUEUE_NOTIFICATIONS, {
      connection: this.connection,
      defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
    });

    this.searchIndexQueue = new Queue<SearchIndexJobData>(QUEUE_SEARCH_INDEX, {
      connection: this.connection,
      defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
    });

    this.logger.log('Queue service initialized');
  }

  async enqueueNotification(data: NotificationJobData) {
    await this.notificationsQueue.add('send-email', data);
    this.logger.log(`Enqueued notification to ${data.to.email}: ${data.subject}`);
  }

  async enqueueSearchIndex(data: SearchIndexJobData) {
    await this.searchIndexQueue.add(`catalog-${data.action}`, data);
    this.logger.log(`Enqueued search index ${data.action} for record ${data.record.id}`);
  }

  async onModuleDestroy() {
    await Promise.all([
      this.notificationsQueue.close(),
      this.searchIndexQueue.close(),
      this.connection.quit(),
    ]);
  }
}
