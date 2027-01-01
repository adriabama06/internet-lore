import { AXIS_WIDTH, COMPACT_SCREEN, PANEL_WIDTH } from "./config.js";
import { GraphData } from "./data/GraphData.js";
import { GraphView } from "./graph/GraphView.js";
import { $, isTyping } from "./lib/dom.js";
import { plural } from "./lib/text.js";
import { AppStore } from "./state/AppStore.js";
import { HashRouter } from "./state/HashRouter.js";
import { computeVisibility } from "./state/visibility.js";
import { Timeline } from "./timeline/Timeline.js";
import { DetailsPanel } from "./ui/DetailsPanel.js";
import { FilterBar } from "./ui/FilterBar.js";
import { GLYPHS } from "./ui/glyphs.js";
import { SearchBox } from "./ui/SearchBox.js";
import { TagPicker } from "./ui/TagPicker.js";
import { Tooltip } from "./ui/Tooltip.js";
import { ZoomControls } from "./ui/ZoomControls.js";

/** Creates every piece and connects them through the store. */
export class App {
  #lastMatches = new Set();

  static async start() {
    const message = $("#empty");

    try {
      const app = new App(await GraphData.load());
      app.init();
    } catch (error) {
      console.error(error);
      message.hidden = false;
      message.textContent = "Could not load the map data.";
    }
  }

  constructor(data) {
    this.data = data;
    this.store = new AppStore();
    this.router = new HashRouter();
  }

  init() {
    const { data, store } = this;

    $("#brand-logo").innerHTML = GLYPHS.logo;
    $("#search-icon").innerHTML = GLYPHS.search;
    $("#toolbar-meta").textContent =
      `${plural(data.nodes.length, "entry", "entries")} · ${data.timeline.startYear}–${data.timeline.endYear}`;

    this.view = new GraphView({
      container: $("#cy"),
      data,
      insets: () => this.#insets(),
      onHover: (id) => this.#hover(id),
      onTap: (id) => this.select(id),
    });
    const { viewport } = this.view;

    this.timeline = new Timeline({
      scale: data.timeline,
      viewport,
      bands: $("#bands"),
      axis: $("#axis"),
      markers: data.nodes.map((node) => node.y),
    });

    this.tooltip = new Tooltip({
      element: $("#tooltip"),
      stage: $("#stage"),
      viewport,
      data,
    });

    this.details = new DetailsPanel({
      element: $("#details"),
      data,
      onClose: () => this.select(null),
      onNavigate: (id) => this.select(id, { center: true }),
      onTag: (tag) => {
        store.toggleTag(tag);
      },
    });

    this.search = new SearchBox({
      input: $("#search"),
      list: $("#results"),
      data,
      onQuery: (text) => store.setQuery(text),
      onPick: (id) => this.select(id, { center: true }),
    });

    this.tagPicker = new TagPicker({
      container: $("#tag-picker"),
      tags: data.tags,
      onToggle: (tag) => store.toggleTag(tag),
      onClear: () => store.clearTags(),
    });

    this.filterBar = new FilterBar({
      element: $("#filter-bar"),
      total: data.nodes.length,
      onRemoveTag: (tag) => store.toggleTag(tag),
      onClearQuery: () => {
        this.search.clear();
        store.setQuery("");
      },
      onClearAll: () => {
        this.search.clear();
        store.clearFilters();
      },
      onZoom: () => {
        if (this.#lastMatches.size > 0) {
          viewport.fit(this.#lastMatches, { animate: true });
        }
      },
    });

    new ZoomControls({ container: $("#controls"), viewport });

    window.addEventListener("keydown", (event) => this.#onKey(event));
    store.subscribe((state, previous) => this.#render(state, previous));
    this.router.onChange((id) => this.#fromRouter(id));

    if (data.isEmpty) {
      $("#empty").hidden = false;
      $("#empty").textContent = "There are no entries yet.";
    }

    viewport.fit();
    this.timeline.draw();
    this.view.loadIcons();
    this.#fromRouter(this.router.read());
  }

  select(id, { center = false } = {}) {
    const target = id && this.data.has(id) ? id : null;
    this.store.select(target);

    if (target && center) {
      this.view.viewport.centerOn(this.view.positionOf(target));
    }
  }

  #insets() {
    const panelOpen = this.store.state.selectedId !== null;
    const compact = window.innerWidth <= COMPACT_SCREEN;

    return {
      left: AXIS_WIDTH,
      right: panelOpen && !compact ? PANEL_WIDTH : 0,
      bottom: panelOpen && compact ? Math.round(window.innerHeight * 0.45) : 0,
      top: 0,
    };
  }

  #fromRouter(id) {
    if (id !== this.store.state.selectedId) {
      this.select(id, { center: true });
    }
  }

  #hover(id) {
    if (!this.tooltip) {
      return;
    }

    id ? this.tooltip.show(this.data.get(id)) : this.tooltip.hide();
  }

  #onKey(event) {
    if (event.key === "Escape") {
      if (!this.search.isFocused && !this.tagPicker.isOpen) {
        this.select(null);
      }
      return;
    }

    if (isTyping(event) || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "/") {
      event.preventDefault();
      this.search.focus();
    } else if (event.key === "+" || event.key === "=") {
      this.view.viewport.zoomBy(1.5);
    } else if (event.key === "-") {
      this.view.viewport.zoomBy(1 / 1.5);
    } else if (event.key === "0") {
      this.view.viewport.fit(undefined, { animate: true });
    }
  }

  #render(state, previous) {
    const visibility = computeVisibility(this.data, state);
    this.#lastMatches = visibility.matches;

    this.view.applyVisibility(visibility);
    this.tagPicker.render(state.activeTags);
    this.filterBar.render(state, visibility.matches.size);

    if (state.selectedId !== previous.selectedId) {
      this.tooltip.hide();
      this.router.write(state.selectedId);
      state.selectedId
        ? this.details.show(this.data.get(state.selectedId))
        : this.details.hide();
    }
  }
}
