import type { ImportError } from './types.js';

export class ImportValidator {
  validateCatalogRow(row: string[]): { valid: boolean; errors: ImportError[] } {
    const errors: ImportError[] = [];

    if (!row[0]?.trim()) {
      errors.push({ row: 0, field: 'title', message: 'Title is required', value: row[0] || '' });
    }

    const validFormats = ['book', 'ebook', 'audiobook', 'dvd', 'cd'];
    if (row[1] && !validFormats.includes(row[1].toLowerCase())) {
      errors.push({ row: 0, field: 'format', message: 'Invalid format', value: row[1] });
    }

    if (row[2] && isNaN(Number(row[2]))) {
      errors.push({ row: 0, field: 'year', message: 'Year must be numeric', value: row[2] });
    }

    return { valid: errors.length === 0, errors };
  }

  validatePatronRow(row: string[]): { valid: boolean; errors: ImportError[] } {
    const errors: ImportError[] = [];

    if (!row[0]?.trim()) {
      errors.push({ row: 0, field: 'name', message: 'Name is required', value: row[0] || '' });
    }

    if (row[1] && !this.isValidEmail(row[1])) {
      errors.push({ row: 0, field: 'email', message: 'Invalid email format', value: row[1] });
    }

    return { valid: errors.length === 0, errors };
  }

  validateRows(
    rows: string[][],
    type: 'catalog' | 'patron',
  ): { valid: boolean; errors: ImportError[]; validRows: string[][] } {
    const errors: ImportError[] = [];
    const validRows: string[][] = [];

    rows.forEach((row, index) => {
      const rowNum = index + 1;
      const result =
        type === 'catalog' ? this.validateCatalogRow(row) : this.validatePatronRow(row);

      if (result.valid) {
        validRows.push(row);
      } else {
        errors.push(
          ...result.errors.map((e) => ({ ...e, row: rowNum })),
        );
      }
    });

    return { valid: errors.length === 0, errors, validRows };
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
