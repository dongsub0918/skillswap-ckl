// Starts a dev server signed in as one demo persona, and on macOS opens it on that persona's own
// iOS simulator.
//   npm run demo:maya   -> port 8081, "iPhone 16 Pro"
//   npm run demo:jonah  -> port 8082, "iPhone 16"
// Flags: --device="iPhone 16e" picks another simulator, --no-sim only starts the server.
// Any other flags go to `expo start`.
//
// Each persona gets its own port and Metro cache (see metro.config.js). The simulator is chosen by
// its device ID rather than through Expo's Shift+i picker, which mixes up simulators that share a
// name, so the two personas never end up on the same device.
const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PERSONAS = { maya: { port: 8081, device: 'iPhone 16 Pro' }, jonah: { port: 8082, device: 'iPhone 16' } };
const [user, ...rest] = process.argv.slice(2);
if (!PERSONAS[user]) {
  console.error(`Usage: node scripts/demo.js <${Object.keys(PERSONAS).join('|')}> [--device="iPhone 16e"] [--no-sim] [expo start flags]`);
  process.exit(1);
}
const { port } = PERSONAS[user];
const deviceName = rest.find(arg => arg.startsWith('--device='))?.slice('--device='.length) ?? PERSONAS[user].device;
const openSimulator = process.platform === 'darwin' && !rest.includes('--no-sim');
const expoArgs = rest.filter(arg => arg !== '--no-sim' && !arg.startsWith('--device='));

const child = spawn('npx', ['expo', 'start', '--port', String(port), ...expoArgs], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, EXPO_PUBLIC_DEMO_USER: user },
});
child.on('exit', code => process.exit(code ?? 0));

const simctl = (...args) => execFileSync('xcrun', ['simctl', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

/** The simulator with this exact name: an already booted one first, else the newest iOS runtime. */
function findDevice(name) {
  const { devices } = JSON.parse(simctl('list', 'devices', 'available', '-j'));
  const matches = Object.entries(devices)
    .filter(([runtime]) => runtime.includes('iOS'))
    .flatMap(([runtime, list]) => list.filter(device => device.name === name).map(device => ({ ...device, runtime })))
    .sort((a, b) => (b.state === 'Booted') - (a.state === 'Booted') || b.runtime.localeCompare(a.runtime, undefined, { numeric: true }));
  if (!matches.length) throw new Error(`No simulator named "${name}". Pass --device="<name>" with one from \`xcrun simctl list devices\`.`);
  return matches[0];
}

/** Expo Go for this SDK, from the copy Expo CLI caches after its first simulator install. */
function cachedExpoGo() {
  const major = require('expo/package.json').version.split('.')[0];
  const cache = path.join(os.homedir(), '.expo', 'ios-simulator-app-cache');
  const app = fs.existsSync(cache) && fs.readdirSync(cache).filter(name => name.startsWith(`Expo-Go-${major}.`)).sort().pop();
  return app ? path.join(cache, app) : null;
}

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/status`);
      if ((await response.text()).includes('running')) return;
    } catch {
      // Not listening yet.
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error('the dev server did not start within 2 minutes');
}

async function launchOnSimulator() {
  const device = findDevice(deviceName);
  await waitForServer();
  if (device.state !== 'Booted') simctl('boot', device.udid);
  execFileSync('open', ['-a', 'Simulator', '--args', '-CurrentDeviceUDID', device.udid]);
  try {
    simctl('get_app_container', device.udid, 'host.exp.Exponent');
  } catch {
    const app = cachedExpoGo();
    if (!app) throw new Error(`Expo Go isn't installed on "${deviceName}" yet`);
    simctl('install', device.udid, app);
  }
  simctl('launch', device.udid, 'host.exp.Exponent');
  simctl('openurl', device.udid, `exp://127.0.0.1:${port}`);
  console.log(`\n[demo] Opened ${user} on "${deviceName}" (${device.udid}). Tap "Open" if the simulator asks.\n`);
}

if (openSimulator) {
  launchOnSimulator().catch(error => console.warn(`\n[demo] Couldn't open the simulator: ${error.message}\n[demo] Press Shift+i in this terminal to pick one instead.\n`));
}
