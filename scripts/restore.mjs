import { createReadStream, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';

const backupFile = process.argv.find((argument) => !argument.startsWith('--')) ?? process.argv[2];

if (!backupFile) {
  console.error('Usage: pnpm restore -- <backup-file.sql>');
  process.exit(1);
}

const inputFile = resolve(process.cwd(), backupFile);

if (!existsSync(inputFile)) {
  console.error(`Backup file not found: ${inputFile}`);
  process.exit(1);
}

const postgresUser = process.env.POSTGRES_USER ?? 'tpt';
const postgresDb = process.env.POSTGRES_DB ?? 'tpt_library';
const command = spawn(
  'docker',
  ['compose', '-f', 'docker/compose.yml', 'exec', '-T', 'postgres', 'psql', '-U', postgresUser, '-d', postgresDb],
  { stdio: ['pipe', 'inherit', 'inherit'] }
);

const input = createReadStream(inputFile);

input.on('error', (error) => {
  console.error(`Failed to read backup file: ${error.message}`);
  command.kill();
  process.exit(1);
});

input.pipe(command.stdin);

command.on('error', (error) => {
  console.error(`Restore failed to start: ${error.message}`);
  process.exit(1);
});

command.on('close', (code) => {
  if (code === 0) {
    console.log(`PostgreSQL restore completed from ${inputFile}`);
    return;
  }

  process.exit(code ?? 1);
});