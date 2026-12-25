// The coverage map as an ATT&CK Navigator layer (layer format 4.5), served at
// /detections/attack-layer.json. Open it at https://mitre-attack.github.io/attack-navigator/
// with "Open Existing Layer".

import { site } from '../../lib/site';
import { attackVersion, coverage, plural } from '../../lib/attack';

// Navigator needs literal colors. These are --surface and --link from src/styles/global.css.
const GRADIENT = ['#ffffff', '#1f4fd8'];

export function GET() {
  const parents = coverage.covered.map((cell) => ({
    techniqueID: cell.id,
    score: cell.detections.length,
    comment: cell.detections.map((d) => d.title).join('; '),
    showSubtechniques: cell.subs.length > 0,
  }));
  const subs = [...coverage.named]
    .filter(([id]) => id.includes('.'))
    .map(([id, titles]) => ({ techniqueID: id, score: titles.length, comment: titles.join('; ') }));

  const layer = {
    name: 'kyhomelab KQL detection coverage',
    versions: { attack: attackVersion.split('.')[0], navigator: '5.1.0', layer: '4.5' },
    domain: 'enterprise-attack',
    description: `${plural(coverage.covered.length, 'technique')} named by the KQL detections in ${site.kqlRepo}. Score is the number of detections. Generated on every site build.`,
    techniques: [...parents, ...subs].sort((a, b) => a.techniqueID.localeCompare(b.techniqueID)),
    gradient: { colors: GRADIENT, minValue: 0, maxValue: Math.max(3, coverage.max) },
    legendItems: [{ label: 'More detections is darker', color: GRADIENT[1] }],
    metadata: [
      { name: 'Source', value: site.kqlRepo },
      { name: 'ATT&CK version', value: attackVersion },
      ...coverage.unknown.map((id) => ({ name: 'Not in this ATT&CK version', value: id })),
    ],
    hideDisabled: false,
  };

  return new Response(JSON.stringify(layer, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
