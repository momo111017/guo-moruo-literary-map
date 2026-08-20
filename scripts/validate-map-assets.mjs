import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const OUTPUT_PATH = resolve('src/assets/east-asia-admin1-10m.json');
const OUTPUT_BYTES = 192118;
const OUTPUT_SHA = '11e3876bdcdc6e82b5260113a98f710788535b056fb9914da9cbd6394fa43646';
const SOURCE_SHA = 'efc59726337323058f9446210adc96673179cd344e053666ee3d28cb58ba2b05';

const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');
const output = await readFile(OUTPUT_PATH);
const outputStat = await stat(OUTPUT_PATH);
const topology = JSON.parse(output.toString('utf8'));

if (outputStat.size !== OUTPUT_BYTES) throw new Error(`Admin 1 asset size mismatch: ${outputStat.size}`);
if (sha256(output) !== OUTPUT_SHA) throw new Error('Admin 1 asset SHA-256 mismatch');
if (topology.type !== 'Topology') throw new Error('Admin 1 asset is not TopoJSON');
if (!topology.objects?.admin1) throw new Error('Admin 1 topology object is missing');
if (!Array.isArray(topology.arcs) || topology.arcs.length === 0) throw new Error('Admin 1 topology has no arcs');

const sourceFlag = process.argv.indexOf('--source');
if (sourceFlag >= 0) {
  const sourcePath = process.argv[sourceFlag + 1];
  if (!sourcePath) throw new Error('--source requires a ZIP path');
  const source = await readFile(resolve(sourcePath));
  if (sha256(source) !== SOURCE_SHA) throw new Error('Natural Earth source SHA-256 mismatch');
}

console.log(`Validated Admin 1 asset: ${outputStat.size} bytes`);

