// Default Expo config, plus one Metro cache per demo persona.
// EXPO_PUBLIC_DEMO_USER is baked into the bundle, so `demo:maya` and `demo:jonah`
// running side by side must not share cached builds.
const os = require('node:os');
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');
const { FileStore } = require('metro-cache');

const config = getDefaultConfig(__dirname);
const persona = process.env.EXPO_PUBLIC_DEMO_USER;
if (persona) {
  config.cacheStores = [new FileStore({ root: path.join(os.tmpdir(), `skillswap-metro-${persona}`) })];
}

module.exports = config;
