/** Minimum horizontal space between two cards that share vertical space. */
const H_GAP = 36;
/** Cards whose edges are closer than this vertically may not overlap horizontally. */
const V_GAP = 14;
/** Extra vertical distance where cards still push each other softly. */
const SOFT_REACH = 120;

const ITERATIONS = 300;
const ATTRACTION = 0.1;
const CENTERING = 0.01;
const REPULSION = 0.3;

/** Vertical space between the edges of two cards (negative = they share rows). */
const verticalGap = (a, b) => Math.abs(a.y - b.y) - (a.h + b.h) / 2;

/** Center-to-center horizontal distance two cards need to not overlap. */
const minDistanceX = (a, b) => (a.w + b.w) / 2 + H_GAP;

/**
 * Chooses the horizontal position (`x`) of every node. `y` is already fixed by
 * the time scale and `nodes` is sorted by `y`. Deterministic.
 *
 * 1. Relaxation: connected cards attract, a weak force pulls to x = 0 and
 *    cards close in time push each other apart.
 * 2. Overlap removal: in date order, each card moves to the nearest free spot
 *    so no two cards ever overlap.
 */
export function placeColumns(nodes, edges) {
  const neighbors = neighborIndexes(nodes, edges);

  nodes.forEach((node, index) => {
    node.x = ((index * 7919) % 9) * 170 - 680;
  });

  relax(nodes, neighbors);
  removeOverlaps(nodes);
  centerHorizontally(nodes);
}

function neighborIndexes(nodes, edges) {
  const index = new Map(nodes.map((node, i) => [node.id, i]));
  const neighbors = nodes.map(() => []);

  for (const { source, target } of edges) {
    neighbors[index.get(source)].push(index.get(target));
    neighbors[index.get(target)].push(index.get(source));
  }

  return neighbors;
}

/** Pairs of cards close enough in time to repel, with a weight in (0, 1]. */
function closePairs(nodes) {
  const maxHeight = Math.max(...nodes.map((node) => node.h));
  const reach = V_GAP + SOFT_REACH;
  const pairs = [];

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[j].y - nodes[i].y > maxHeight + reach) {
        break;
      }

      const gap = verticalGap(nodes[i], nodes[j]);

      if (gap < reach) {
        pairs.push([i, j, gap <= V_GAP ? 1 : 1 - (gap - V_GAP) / SOFT_REACH]);
      }
    }
  }

  return pairs;
}

function relax(nodes, neighbors) {
  const pairs = closePairs(nodes);

  for (let iteration = 0; iteration < ITERATIONS; iteration++) {
    const cooling = 1 - iteration / ITERATIONS;
    const shifts = new Float64Array(nodes.length);

    nodes.forEach((node, i) => {
      const linked = neighbors[i];

      if (linked.length > 0) {
        const mean = linked.reduce((sum, j) => sum + nodes[j].x, 0) / linked.length;
        shifts[i] += (mean - node.x) * ATTRACTION;
      }

      shifts[i] -= node.x * CENTERING;
    });

    for (const [i, j, weight] of pairs) {
      const dx = nodes[j].x - nodes[i].x;
      const overlap = minDistanceX(nodes[i], nodes[j]) - Math.abs(dx);

      if (overlap > 0) {
        const push = overlap * REPULSION * weight;
        const direction = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
        shifts[i] -= direction * push;
        shifts[j] += direction * push;
      }
    }

    nodes.forEach((node, i) => {
      node.x += shifts[i] * cooling;
    });
  }
}

function removeOverlaps(nodes) {
  const placed = [];

  for (const node of nodes) {
    const blocked = placed
      .filter((other) => verticalGap(node, other) < V_GAP)
      .map((other) => {
        const distance = minDistanceX(node, other);
        return [other.x - distance, other.x + distance];
      });

    node.x = nearestFreeX(node.x, blocked);
    placed.push(node);
  }
}

/** Closest position to `x` that is outside every blocked interval. */
function nearestFreeX(x, blocked) {
  const isFree = (candidate) => blocked.every(([from, to]) => candidate <= from || candidate >= to);
  const candidates = [x, ...blocked.flat()].filter(isFree);

  return candidates.reduce((best, candidate) =>
    Math.abs(candidate - x) < Math.abs(best - x) ? candidate : best,
  );
}

function centerHorizontally(nodes) {
  const xs = nodes.map((node) => node.x);
  const offset = -(Math.min(...xs) + Math.max(...xs)) / 2;

  for (const node of nodes) {
    node.x = Math.round(node.x + offset);
  }
}
