import { ArrowUUpLeft, ArrowUUpRight, CornersIn, CornersOut, Minus, Plus } from "@phosphor-icons/react";
import { useStore } from "@nanostores/react";
import { useSyncExternalStore } from "react";
import { useEngine } from "../lib/engine.ts";
import { IconButton, Panel } from "./ui.tsx";

export function HistoryControls() {
  const engine = useEngine();
  const { canUndo, canRedo } = useStore(engine.state.$history);
  return (
    <Panel>
      <IconButton label="Undo (Ctrl+Z)" disabled={!canUndo} onClick={() => engine.undo()}>
        <ArrowUUpLeft size={22} weight="bold" />
      </IconButton>
      <IconButton label="Redo (Ctrl+Shift+Z)" disabled={!canRedo} onClick={() => engine.redo()}>
        <ArrowUUpRight size={22} weight="bold" />
      </IconButton>
    </Panel>
  );
}

export function ZoomControls() {
  const engine = useEngine();
  return (
    <Panel>
      <IconButton label="Zoom out" onClick={() => engine.zoomBy(-1)}>
        <Minus size={20} weight="bold" />
      </IconButton>
      <IconButton label="Zoom in" onClick={() => engine.zoomBy(1)}>
        <Plus size={20} weight="bold" />
      </IconButton>
    </Panel>
  );
}

const subscribeFullscreen = (callback: () => void) => {
  document.addEventListener("fullscreenchange", callback);
  return () => document.removeEventListener("fullscreenchange", callback);
};

/** Fullscreen toggle. Hidden where the browser can't do it, e.g. iPhone Safari or an iframe without `allowfullscreen`. */
export function FullscreenControl() {
  const fullscreen = useSyncExternalStore(subscribeFullscreen, () => document.fullscreenElement !== null);
  if (!document.fullscreenEnabled) return null;
  return (
    <Panel>
      <IconButton
        label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
        onClick={() => {
          if (fullscreen) void document.exitFullscreen();
          else void document.documentElement.requestFullscreen().catch(() => {});
        }}
      >
        {fullscreen ? <CornersIn size={22} weight="bold" /> : <CornersOut size={22} weight="bold" />}
      </IconButton>
    </Panel>
  );
}
