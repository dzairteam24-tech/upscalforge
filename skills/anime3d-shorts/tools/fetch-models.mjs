// Downloads the sample VRM base models into models/ (kept out of git).
// Both allow modification and redistribution (VRM Public License 1.0; see each file's meta block).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'models');
const MODELS = {
  AvatarSample_B: 'https://raw.githubusercontent.com/pixiv/ChatVRM/main/public/AvatarSample_B.vrm', // VRoid Project
  VRM1_Sample: 'https://raw.githubusercontent.com/pixiv/three-vrm/dev/packages/three-vrm/examples/models/VRM1_Constraint_Twist_Sample.vrm', // pixiv Inc.
};
fs.mkdirSync(dir, { recursive: true });
for (const [name, url] of Object.entries(MODELS)) {
  const f = path.join(dir, name + '.vrm');
  if (fs.existsSync(f)) { console.log('have', name); continue; }
  const r = await fetch(url); if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log('got', name);
}
