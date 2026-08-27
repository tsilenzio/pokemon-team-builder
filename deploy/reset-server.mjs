// Runs from the api image rather than an image of its own: migration:fresh
// needs the TypeScript config and the migration sources, and that is the only
// image carrying them.
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 8080);
const BACKEND = '/app/packages/pokemon-user-backend';

let running = false;

const wipe = () =>
  new Promise((resolve) => {
    execFile(
      'pnpm',
      ['exec', 'mikro-orm', 'migration:fresh'],
      { cwd: BACKEND, timeout: 120_000 },
      (error, stdout, stderr) =>
        resolve({ ok: !error, output: `${stdout}${stderr}` })
    );
  });

createServer(async (req, res) => {
  // a second run while the first is mid-drop would race it onto a half-built
  // schema, and the answer either way is "the database is being rebuilt"
  if (running) {
    res.writeHead(409, { 'content-type': 'text/plain' });
    res.end('a reset is already running\n');
    return;
  }

  running = true;
  try {
    const { ok, output } = await wipe();
    res.writeHead(ok ? 200 : 500, { 'content-type': 'text/plain' });
    res.end(`${ok ? 'database wiped, remigrated and reseeded' : 'reset failed'}\n\n${output}`);
  } finally {
    running = false;
  }
}).listen(PORT, () => console.log(`reset listener on ${PORT}`));
