import { isFiltering } from "./AppStore.js";

export const edgeId = ({ source, target }) => `${source}->${target}`;

/**
 * Decides how each element looks for the current state (pure function).
 * - `matches`: entries that pass the search/tag filters (all when not filtering)
 * - `dimmedNodes` / `dimmedEdges`: faded out (filtered out, or unrelated to the selection)
 * - `hotNodes` / `hotEdges`: the selection and its direct connections
 */
export function computeVisibility(data, state) {
  const matches = isFiltering(state) ? data.filter(state) : new Set(data.byId.keys());
  const { selectedId } = state;
  const focus = selectedId && data.has(selectedId) ? selectedId : null;
  const near = focus ? new Set([focus, ...data.adjacency.get(focus)]) : null;

  const dimmedNodes = new Set();
  const hotNodes = new Set();
  const hotEdges = new Set();
  const dimmedEdges = new Set();

  for (const node of data.nodes) {
    if (!matches.has(node.id) || (near && !near.has(node.id))) {
      dimmedNodes.add(node.id);
    }
  }

  for (const edge of data.edges) {
    const isHot = focus && (edge.source === focus || edge.target === focus);

    if (isHot) {
      hotEdges.add(edgeId(edge));
      hotNodes.add(edge.source);
      hotNodes.add(edge.target);
    } else if (dimmedNodes.has(edge.source) || dimmedNodes.has(edge.target)) {
      dimmedEdges.add(edgeId(edge));
    }
  }

  if (focus) {
    hotNodes.add(focus);
  }

  for (const id of hotNodes) {
    dimmedNodes.delete(id);
  }

  return { focus, matches, dimmedNodes, hotNodes, dimmedEdges, hotEdges };
}
