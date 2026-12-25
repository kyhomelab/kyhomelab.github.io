// ATT&CK coverage, worked out from the two synced data files.
// attack.json comes from kql-queries (tools/attack-techniques.json), so the tactic list
// and technique names follow the ATT&CK release pinned there, never a map kept by hand.

import attack from '../data/attack.json';
import detections from '../data/detections.json';

interface Technique {
  name: string;
  tactics: string[];
}

const techniques = attack.techniques as Record<string, Technique>;
const parentOf = (id: string) => id.split('.')[0];

export const attackVersion = attack.version;
export const techniqueUrl = (id: string) => `https://attack.mitre.org/techniques/${id.replace('.', '/')}/`;
export const techniqueName = (id: string) => techniques[id]?.name ?? id;
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export interface Cell {
  id: string;
  name: string;
  /** Detections naming this technique or one of its sub-techniques. */
  detections: { id: string; title: string }[];
  /** The sub-technique IDs those detections name. */
  subs: string[];
}

/** Parent technique IDs a detection covers. IDs missing from this ATT&CK release are left out. */
export const parentsOf = (ids: string[]) => [...new Set(ids.filter((id) => techniques[id]).map(parentOf))].sort();

function build() {
  const cells = new Map<string, Cell>();
  for (const id of Object.keys(techniques).sort()) {
    if (!id.includes('.')) cells.set(id, { id, name: techniques[id].name, detections: [], subs: [] });
  }

  const unknown = new Set<string>();
  const named = new Map<string, string[]>(); // technique ID as written in a query, to detection titles
  for (const d of detections) {
    for (const id of d.techniques) {
      if (!techniques[id]) {
        unknown.add(id);
        continue;
      }
      named.set(id, [...(named.get(id) ?? []), d.title]);
      const cell = cells.get(parentOf(id))!;
      if (id.includes('.') && !cell.subs.includes(id)) cell.subs.push(id);
    }
    // A detection counts once per parent, however many of its sub-techniques it names.
    for (const parent of parentsOf(d.techniques)) cells.get(parent)!.detections.push({ id: d.id, title: d.title });
  }

  const tactics = attack.tactics.map((tactic) => {
    const column = [...cells.values()].filter((c) => techniques[c.id].tactics.includes(tactic.id));
    return { ...tactic, cells: column, covered: column.filter((c) => c.detections.length > 0).length };
  });
  const covered = [...cells.values()].filter((c) => c.detections.length > 0);

  return {
    tactics,
    total: cells.size,
    covered,
    coveredTactics: tactics.filter((t) => t.covered > 0).length,
    max: Math.max(0, ...covered.map((c) => c.detections.length)),
    named,
    /** IDs written in a query that this ATT&CK release does not have (revoked or mistyped). */
    unknown: [...unknown].sort(),
  };
}

export const coverage = build();

/** Shade step for a detection count: 0 none, 1, 2, then 3 for three or more. */
export const heat = (count: number) => Math.min(count, 3);
