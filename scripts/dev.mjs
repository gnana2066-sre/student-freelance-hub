import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(name, prefix) {
  const proc = spawn(npmCmd, ['--prefix', prefix, 'run', 'dev'], {
    cwd: root,
    stdio: 'pipe',
    shell: process.platform === 'win32',
  });
  proc.stdout.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.trim()) console.log(`[${name}] ${line}`);
    }
  });
  proc.stderr.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.trim()) console.error(`[${name}] ${line}`);
    }
  });
  return proc;
}

const server = run('server', 'server');
const client = run('client', 'client');

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
