export class JSONParser {
  parse(text: string): unknown[] {
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : [data];
  }

  export(data: unknown[]): string {
    return JSON.stringify(data, null, 2);
  }
}
