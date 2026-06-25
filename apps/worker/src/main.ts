import { Worker, type Job } from 'bullmq';
import { Redis } from 'ioredis';
import { SmtpNotificationSender } from '@tpt/notifications';
import { OpenSearchClient, CatalogIndexer, type CatalogRecord as SearchCatalogRecord } from '@tpt/search';

// Queue name constants shared with the API
export const QUEUE_NOTIFICATIONS = 'tpt:notifications';
export const QUEUE_SEARCH_INDEX = 'tpt:search-index';

export type NotificationJobData = {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text?: string;
};

export type SearchIndexJobData = {
  action: 'index' | 'delete';
  record: SearchCatalogRecord;
};

const startWorker = async (): Promise<void> => {
  const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
  const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

  // Email notification worker
  const smtpSender = new SmtpNotificationSender({
    host: process.env.SMTP_HOST ?? 'localhost',
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: process.env.SMTP_SECURE === 'true',
    username: process.env.SMTP_USER ?? '',
    password: process.env.SMTP_PASSWORD ?? '',
    fromName: process.env.SMTP_FROM_NAME ?? 'TPT Library',
    fromEmail: process.env.SMTP_FROM ?? 'noreply@example.local',
  });

  const notificationsWorker = new Worker<NotificationJobData>(
    QUEUE_NOTIFICATIONS,
    async (job: Job<NotificationJobData>) => {
      const { to, subject, html, text } = job.data;
      await smtpSender.send(to, { subject, html, text });
    },
    { connection }
  );

  // Search indexing worker
  const searchClient = new OpenSearchClient({
    node: process.env.OPENSEARCH_URL ?? 'http://localhost:9200',
  });
  const catalogIndexer = new CatalogIndexer(searchClient);

  const searchIndexWorker = new Worker<SearchIndexJobData>(
    QUEUE_SEARCH_INDEX,
    async (job: Job<SearchIndexJobData>) => {
      const { action, record } = job.data;
      if (action === 'index') {
        await catalogIndexer.indexRecord(record);
      } else if (action === 'delete') {
        await catalogIndexer.deleteRecord(record.id);
      }
    },
    { connection }
  );

  notificationsWorker.on('failed', (job, err) => {
    console.error(`[notifications] Job ${job?.id} failed:`, err.message);
  });

  searchIndexWorker.on('failed', (job, err) => {
    console.error(`[search-index] Job ${job?.id} failed:`, err.message);
  });

  console.log(`[tpt-worker] Started. Listening on queues: ${QUEUE_NOTIFICATIONS}, ${QUEUE_SEARCH_INDEX}`);

  const shutdown = async (): Promise<void> => {
    console.log('[tpt-worker] Shutting down...');
    await Promise.all([
      notificationsWorker.close(),
      searchIndexWorker.close(),
    ]);
    await connection.quit();
    console.log('[tpt-worker] Shutdown complete.');
    process.exit(0);
  };

  process.once('SIGTERM', () => { void shutdown(); });
  process.once('SIGINT', () => { void shutdown(); });
};

void startWorker();
