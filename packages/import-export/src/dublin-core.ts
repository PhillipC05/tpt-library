interface DublinCoreRecord {
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  year: string;
  description: string;
  subjects: string;
}

export class DublinCoreExporter {
  export(record: DublinCoreRecord): string {
    const lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"',
      '  xmlns:dc="http://purl.org/dc/elements/1.1/"',
      '  xmlns:dcterms="http://purl.org/dc/terms/">',
      '  <rdf:Description>',
      `    <dc:title>${this.escapeXml(record.title)}</dc:title>`,
      `    <dc:creator>${this.escapeXml(record.author)}</dc:creator>`,
      `    <dc:identifier>isbn:${this.escapeXml(record.isbn)}</dc:identifier>`,
      `    <dc:publisher>${this.escapeXml(record.publisher)}</dc:publisher>`,
      `    <dc:date>${this.escapeXml(record.year)}</dc:date>`,
      `    <dc:description>${this.escapeXml(record.description)}</dc:description>`,
      `    <dc:subject>${this.escapeXml(record.subjects)}</dc:subject>`,
      '  </rdf:Description>',
      '</rdf:RDF>',
    ];
    return lines.join('\n');
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}
