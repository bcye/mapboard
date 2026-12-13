import { $boards, createBoardMeta } from "engine";
import { useSyncExternalStore } from "react";

/** Boards live at `#/board/<id>`, so links work on any static host. */
export const boardUrl = (id: string) => `#/board/${id}`;

/**
 * A shared board: its data is in the link itself. `view` is a share link,
 * `embed` the same board inside an iframe on another site.
 */
export type Route =
  | { kind: "board"; id: string }
  | { kind: "view" | "embed"; data: string }
  | { kind: "none" };

const appUrl = () => `${location.origin}${import.meta.env.BASE_URL}`;

export const shareUrl = (data: string) => `${appUrl()}#/view/${data}`;
export const embedUrl = (data: string) => `${appUrl()}#/embed/${data}`;

function parse(hash: string): Route {
  const match = /^#\/(board|view|embed)\/([\w-]+)/.exec(hash);
  if (!match) return { kind: "none" };
  return match[1] === "board"
    ? { kind: "board", id: match[2] }
    : { kind: match[1] as "view" | "embed", data: match[2] };
}

/** The route for the current hash. */
export const currentRoute = () => parse(location.hash);

const subscribe = (callback: () => void) => {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};

// Cached per hash, so React sees the same object until the hash changes.
let cached: { hash: string; route: Route } | null = null;
const snapshot = () => {
  if (cached?.hash !== location.hash) cached = { hash: location.hash, route: parse(location.hash) };
  return cached.route;
};

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, snapshot);
}

export function useBoardId(): string | null {
  const route = useRoute();
  return route.kind === "board" ? route.id : null;
}

export function goToBoard(id: string, replace = false) {
  if (replace) {
    history.replaceState(null, "", boardUrl(id));
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    location.hash = boardUrl(id);
  }
}

const LAST_KEY = "map-board:last";

export function lastBoardId(): string | null {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

export function rememberBoard(id: string) {
  try {
    localStorage.setItem(LAST_KEY, id);
  } catch {
    // Not remembered; the newest board opens instead.
  }
}

/** Opens the board used last, the newest, or a new one. */
export function goHome(replace = false) {
  const boards = $boards.get();
  const last = lastBoardId();
  const board = boards.find((b) => b.id === last) ?? boards[0] ?? createBoardMeta();
  goToBoard(board.id, replace);
}
