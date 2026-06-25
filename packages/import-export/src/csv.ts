export class CSVParser {
  parse(text: string): { headers: string[]; rows: string[][] } {
    const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
    if (lines.length === 0) return { headers: [], rows: [] };

    const headers = this.parseLine(lines[0]);
    const rows = lines.slice(1).map((line) => this.parseLine(line));

    return { headers, rows };
  }

  generate(headers: string[], rows: string[][]): string {
    const lines = [this.formatLine(headers), ...rows.map((row) => this.formatLine(row))];
    return lines.join('\n');
  }

  private parseLine(line: string): string[] {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (inQuotes) {
        if (char === '"') {
          if (i + 1 < line.length && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          current += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          fields.push(current);
          current = '';
        } else {
          current += char;
        }
      }
    }

    fields.push(current);
    return fields;
  }

  private formatLine(fields: string[]): string {
    return fields.map((field) => this.escapeField(field)).join(',');
  }

  private escapeField(field: string): string {
    if (field.includes(',') || field.includes('"') || field.includes('\n')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    return field;
  }
}
