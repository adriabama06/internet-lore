import { Store } from "./Store.js";

/** UI state of the map: selected entry, text query and tag filters. */
export class AppStore extends Store {
  constructor() {
    super({ selectedId: null, query: "", activeTags: new Set() });
  }

  select(id) {
    if (id !== this.state.selectedId) {
      this.set({ selectedId: id });
    }
  }

  setQuery(text) {
    const query = text.trim();

    if (query !== this.state.query) {
      this.set({ query });
    }
  }

  toggleTag(tag) {
    const activeTags = new Set(this.state.activeTags);
    activeTags.has(tag) ? activeTags.delete(tag) : activeTags.add(tag);
    this.set({ activeTags });
  }

  clearTags() {
    if (this.state.activeTags.size > 0) {
      this.set({ activeTags: new Set() });
    }
  }

  clearFilters() {
    this.set({ query: "", activeTags: new Set() });
  }
}

export const isFiltering = ({ query, activeTags }) => query !== "" || activeTags.size > 0;
