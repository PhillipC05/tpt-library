import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const backupDir = resolve(process.cwd(), 'backups/postgres');
const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const outputFile = process.argv.find((argument) => argument.startsWith('--file='))?.split('=')[1]
  ?? resolve(backupDir, `tpt_library-${timestamp}.sql`);
const postgresUser = process.env.POSTGRES_USER ?? 'tpt';
const postgresDb = process.env.POSTGRES_DB ?? 'tpt_library';

mkdirSync(dirname(outputFile), { recursive: true });

const command = spawn(
  'docker',
  ['compose', '-f', 'docker/compose.yml', 'exec', '-T', 'postgres', 'pg_dump', '-U', postgresUser, '-d', postgresDb],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);

const chunks = [];
let stderr = '';

command.stdout.on('data', (chunk) => {
  chunks.push(Buffer.from(chunk));
});

command.stderr.on('data', (chunk) => {
  stderr += chunk.toString();
});

command.on('error', (error) => {
  console.error(`Backup failed to start: ${error.message}`);
  process.exit(1);
});

command.on('close', (code) => {
  if (code !== 0) {
    console.error(stderr || `pg_dump exited with status ${code}`);
    process.exit(code ?? 1);
  }

  writeFileSync(outputFile, Buffer.concat(chunks));
  console.log(`PostgreSQL backup written to ${outputFile}`);
});