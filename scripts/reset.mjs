import { spawnSync } from 'node:child_process';

const confirmed = process.argv.includes('--force') || process.env.TPT_RESET_CONFIRM === '1';

if (!confirmed) {
  console.error('Reset will drop and recreate the development database.');
  console.error('Re-run with `pnpm reset -- --force` or set `TPT_RESET_CONFIRM=1` to continue.');
  process.exit(1);
}

const result = spawnSync('pnpm', ['--filter', '@tpt/database', 'reset'], {
  stdio: 'inherit',
  shell: process.platform === 'win32'
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}