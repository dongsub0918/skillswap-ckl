// Starts a dev server signed in as one demo persona.
//   npm run demo:maya   -> port 8081
//   npm run demo:jonah  -> port 8082
// Each persona gets its own port and Metro cache (see metro.config.js), so both
// can run at once and each simulator or browser connects to its own server.
const { spawn } = require('node:child_process');

const PORTS = { maya: 8081, jonah: 8082 };
const user = process.argv[2];
if (!PORTS[user]) {
  console.error(`Usage: node scripts/demo.js <${Object.keys(PORTS).join('|')}> [expo start flags]`);
  process.exit(1);
}

const child = spawn('npx', ['expo', 'start', '--port', String(PORTS[user]), ...process.argv.slice(3)], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, EXPO_PUBLIC_DEMO_USER: user },
});
child.on('exit', code => process.exit(code ?? 0));
