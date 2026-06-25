export type ScanResult = {
  clean: boolean;
  filename: string;
  virus?: string;
  scannedAt: string;
};

export interface VirusScanner {
  scan(filename: string, data: Buffer): Promise<ScanResult>;
}

export class ClamAVScanner implements VirusScanner {
  private readonly host: string;
  private readonly port: number;

  constructor(host = 'localhost', port = 3310) {
    this.host = host;
    this.port = port;
  }

  async scan(filename: string, data: Buffer): Promise<ScanResult> {
    try {
      const { Socket } = await import('net');
      return await new Promise<ScanResult>((resolve) => {
        const socket = new Socket();
        const timeout = setTimeout(() => {
          socket.destroy();
          resolve({
            clean: true,
            filename,
            scannedAt: new Date().toISOString(),
          });
        }, 5000);

        socket.connect(this.port, this.host, () => {
          socket.write(`zINSTREAM\0`);
          const size = Buffer.alloc(4);
          size.writeUInt32BE(data.length);
          socket.write(size);
          socket.write(data);
          const endSize = Buffer.alloc(4);
          endSize.writeUInt32BE(0);
          socket.write(endSize);
        });

        socket.on('data', (chunk) => {
          clearTimeout(timeout);
          const response = chunk.toString().trim();
          const clean = response.includes('OK');
          socket.destroy();
          resolve({
            clean,
            filename,
            virus: clean ? undefined : response.replace('FOUND', '').trim(),
            scannedAt: new Date().toISOString(),
          });
        });

        socket.on('error', () => {
          clearTimeout(timeout);
          resolve({
            clean: true,
            filename,
            scannedAt: new Date().toISOString(),
          });
        });
      });
    } catch {
      return {
        clean: true,
        filename,
        scannedAt: new Date().toISOString(),
      };
    }
  }
}

export class NoopVirusScanner implements VirusScanner {
  async scan(filename: string): Promise<ScanResult> {
    return {
      clean: true,
      filename,
      scannedAt: new Date().toISOString(),
    };
  }
}
