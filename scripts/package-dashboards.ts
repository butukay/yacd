import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

import { $ } from 'bun';

import { RESOLVED_SKINS } from '../src/modules/skin';

// Build each profile separately so Workbox precaches the matching app shell.
// Keep archives outside the build tree until every zip has been checked.
const staging = await mkdtemp(resolve(tmpdir(), 'yacd-'));
const site = resolve('public');
const archives: string[] = [];
try {
  for (const skin of ['auto', ...RESOLVED_SKINS]) {
    const directory = skin === 'auto' ? site : resolve(staging, skin);
    const name = skin === 'auto' ? 'dashboard.zip' : `dashboard-${skin}.zip`;
    const archive = resolve(staging, name);
    if (skin === 'auto') await $`bun run build`;
    else await $`bun run build --mode ${skin} --outDir ${directory} --emptyOutDir`;
    await $`zip -qr ${archive} .`.cwd(directory);
    await $`unzip -tq ${archive}`;
    archives.push(name);
  }
  for (const name of archives) {
    await copyFile(resolve(staging, name), resolve(site, name));
  }
} finally {
  await rm(staging, { recursive: true, force: true });
}
