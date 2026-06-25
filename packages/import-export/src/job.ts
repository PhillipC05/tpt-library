import type { ImportJob, ImportFormat, ImportError } from './types.js';

export class ImportJobManager {
  private jobs = new Map<string, ImportJob>();

  createJob(type: ImportJob['type'], format: ImportFormat): ImportJob {
    const id = crypto.randomUUID();
    const job: ImportJob = {
      id,
      type,
      status: 'pending',
      totalRows: 0,
      processedRows: 0,
      errorRows: 0,
      errors: [],
      createdAt: new Date(),
      completedAt: null,
    };
    this.jobs.set(id, job);
    return job;
  }

  updateJob(id: string, updates: Partial<ImportJob>): ImportJob {
    const job = this.jobs.get(id);
    if (!job) throw new Error(`Job ${id} not found`);

    const updated = { ...job, ...updates };
    this.jobs.set(id, updated);
    return updated;
  }

  getJob(id: string): ImportJob | undefined {
    return this.jobs.get(id);
  }

  listJobs(): ImportJob[] {
    return Array.from(this.jobs.values());
  }

  simulateProcessing(
    id: string,
    totalRows: number,
    errorRate = 0.1,
  ): Promise<ImportJob> {
    return new Promise((resolve) => {
      const job = this.getJob(id);
      if (!job) throw new Error(`Job ${id} not found`);

      this.updateJob(id, { status: 'processing', totalRows });

      let processed = 0;
      const errors: ImportError[] = [];

      const interval = setInterval(() => {
        const batch = Math.min(5, totalRows - processed);
        processed += batch;

        if (Math.random() < errorRate) {
          errors.push({
            row: processed,
            field: 'unknown',
            message: 'Simulated error',
            value: '',
          });
        }

        this.updateJob(id, {
          processedRows: processed,
          errorRows: errors.length,
          errors,
        });

        if (processed >= totalRows) {
          clearInterval(interval);
          const finalJob = this.updateJob(id, {
            status: errors.length > 0 ? 'completed' : 'completed',
            completedAt: new Date(),
          });
          resolve(finalJob);
        }
      }, 100);
    });
  }
}
