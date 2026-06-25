import type { ImportError } from './types.js';

export class ImportErrorCollector {
  private errors: ImportError[] = [];

  add(error: ImportError): void {
    this.errors.push(error);
  }

  getAll(): ImportError[] {
    return [...this.errors];
  }

  getByRow(row: number): ImportError[] {
    return this.errors.filter((e) => e.row === row);
  }

  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  getSummary(): string {
    if (this.errors.length === 0) return 'No errors';
    const rows = new Set(this.errors.map((e) => e.row));
    return `${this.errors.length} error(s) across ${rows.size} row(s)`;
  }
}
