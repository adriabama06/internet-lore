import { TimeScale } from "../../shared/timeScale.mjs";
import { normalize } from "../lib/text.js";

const byDate = (a, b) => a.sortKey.localeCompare(b.sortKey) || a.id.localeCompare(b.id);

/**
 * Read-only view over `graph.json`: nodes, directed edges, tags and queries.
 * Knows nothing about the screen or the UI state.
 *
 * Edges point from the derived entry (`source`, the one that declares
 * `connect`) to the entry it references (`target`).
 */
export class GraphData {
  #references = new Map();
  #referencedBy = new Map();
  #searchText = new Map();

  static async load(url = "graph.json") {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Could not load ${url} (${response.status})`);
    }

    return new GraphData(await response.json());
  }

  constructor(raw) {
    this.iconSize = raw.iconSize;
    this.timeline = new TimeScale(raw.timeline);
    this.nodes = raw.nodes;
    this.edges = raw.edges;
    this.byId = new Map(this.nodes.map((node) => [node.id, node]));
    this.adjacency = new Map(this.nodes.map((node) => [node.id, new Set()]));

    for (const node of this.nodes) {
      this.#references.set(node.id, []);
      this.#referencedBy.set(node.id, []);
      this.#searchText.set(node.id, {
        title: normalize(node.title),
        tags: node.tags,
        description: normalize(node.description),
        all: normalize(`${node.title} ${node.description} ${node.tags.join(" ")} ${node.creation}`),
      });
    }

    for (const { source, target } of this.edges) {
      this.adjacency.get(source).add(target);
      this.adjacency.get(target).add(source);
      this.#references.get(source).push(this.byId.get(target));
      this.#referencedBy.get(target).push(this.byId.get(source));
    }

    /** Tags used by at least one entry, with how many entries use them. */
    this.tags = raw.tags.map((name) => ({
      name,
      count: this.nodes.filter((node) => node.tags.includes(name)).length,
    }));
  }

  get isEmpty() {
    return this.nodes.length === 0;
  }

  has(id) {
    return this.byId.has(id);
  }

  get(id) {
    return this.byId.get(id);
  }

  /** Entries this one builds on (its `connect` targets), oldest first. */
  referencesOf(id) {
    return [...(this.#references.get(id) ?? [])].sort(byDate);
  }

  /** Entries that build on this one, oldest first. */
  referencedBy(id) {
    return [...(this.#referencedBy.get(id) ?? [])].sort(byDate);
  }

  /** First tag shared by two entries, or undefined. */
  sharedTag(idA, idB) {
    const tagsB = this.byId.get(idB).tags;
    return this.byId.get(idA).tags.find((tag) => tagsB.includes(tag));
  }

  /**
   * Ranked suggestions for the search box. Title matches come first, then
   * tags, then descriptions.
   * @returns {{ node: object, field: "title" | "tag" | "description", tag?: string }[]}
   */
  search(text, limit = 8) {
    const needle = normalize(text.trim());

    if (needle === "") {
      return [];
    }

    return this.nodes
      .map((node) => ({ node, ...rankMatch(this.#searchText.get(node.id), needle) }))
      .filter((result) => result.score !== undefined)
      .sort((a, b) => a.score - b.score || byDate(a.node, b.node))
      .slice(0, limit);
  }

  /** Ids of the entries that contain `query` and have every tag in `activeTags`. */
  filter({ query, activeTags }) {
    const needle = normalize(query.trim());
    const tags = [...activeTags];

    return new Set(
      this.nodes
        .filter(
          (node) =>
            (needle === "" || this.#searchText.get(node.id).all.includes(needle)) &&
            tags.every((tag) => node.tags.includes(tag)),
        )
        .map((node) => node.id),
    );
  }
}

function rankMatch(text, needle) {
  if (text.title.startsWith(needle)) {
    return { score: 0, field: "title" };
  }

  if (text.title.includes(` ${needle}`)) {
    return { score: 1, field: "title" };
  }

  if (text.title.includes(needle)) {
    return { score: 2, field: "title" };
  }

  const tag = text.tags.find((name) => name.includes(needle));

  if (tag) {
    return { score: 3, field: "tag", tag };
  }

  if (text.description.includes(needle)) {
    return { score: 4, field: "description" };
  }

  return {};
}
