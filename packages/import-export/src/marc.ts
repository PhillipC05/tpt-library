export class MARCExporter {
  export(record: unknown): string {
    const r = record as Record<string, string>;
    const lines = [
      '001 ' + (r.id || ''),
      '005 ' + this.formatDate(),
      '100 0 ' + (r.author || ''),
      '245 0 ' + (r.title || ''),
      '260  ' + (r.publisher || '') + ', ' + (r.year || ''),
      '300  ' + (r.pages || ''),
      '520  ' + (r.description || ''),
      '650  ' + (r.subjects || ''),
      '856  ' + (r.url || ''),
    ];
    return lines.join('\n');
  }

  parseMarcRecord(text: string): unknown {
    const record: Record<string, string> = {};
    const lines = text.split('\n');

    for (const line of lines) {
      const match = line.match(/^(\d{3})(?:\s(\d))? (.+)$/);
      if (match) {
        const [, tag, , value] = match;
        record[tag] = value;
      }
    }

    return record;
  }

  private formatDate(): string {
    const now = new Date();
    return now.toISOString().replace(/[-:T]/g, '').slice(0, 16) + '.0';
  }
}
