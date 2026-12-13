import { useStore } from "@nanostores/react";
import {
  $boards,
  createEngine,
  decodeBoardData,
  isDefaultBoardName,
  type BoardFile,
  type Engine,
} from "engine";
import { useEffect, useRef, useState } from "react";
import { BoardMenu } from "./components/BoardMenu.tsx";
import { FullscreenControl, HistoryControls, ZoomControls } from "./components/MapControls.tsx";
import { BoardLinkHint, EmptyHint, Toasts } from "./components/Notices.tsx";
import { BrokenLink, EmbedBar, ViewBar } from "./components/SharedBoard.tsx";
import { Toolbar } from "./components/Toolbar.tsx";
import { ToolOptions } from "./components/ToolOptions.tsx";
import { EngineContext } from "./lib/engine.ts";
import { mapStyle } from "./lib/map-style.ts";
import { boardUrl, rememberBoard, useBoardId, useRoute } from "./lib/router.ts";
import { pageTitle } from "./site.ts";

export function App() {
  const host = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const route = useRoute();
  /** The board from a share or embed link, once decoded. */
  const [shared, setShared] = useState<{ data: string; file?: BoardFile; error?: string } | null>(null);

  // The engine owns the map and never re-renders through React.
  useEffect(() => {
    const instance = createEngine(host.current!, { style: mapStyle, boardUrl });
    setEngine(instance);
    return () => {
      instance.destroy();
      setEngine(null);
    };
  }, []);

  useEffect(() => {
    if (!engine) return;
    if (route.kind === "board") {
      rememberBoard(route.id);
      void engine.openBoard(route.id);
    } else if (route.kind === "view" || route.kind === "embed") {
      let cancelled = false;
      void decodeBoardData(route.data).then((result) => {
        if (cancelled) return;
        if (!result.ok) return setShared({ data: route.data, error: result.error });
        setShared({ data: route.data, file: result.file });
        void engine.viewFile(result.file);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [engine, route]);

  return (
    <div className="fixed inset-0">
      {/* MapLibre makes its container position: relative, so size it from a wrapper. */}
      <div className="absolute inset-0">
        <div ref={host} className="h-full w-full" />
      </div>
      {engine && (
        <EngineContext value={engine}>
          {route.kind === "board" && <Overlay />}
          {(route.kind === "view" || route.kind === "embed") && shared?.data === route.data && (
            <SharedOverlay embed={route.kind === "embed"} {...shared} />
          )}
        </EngineContext>
      )}
    </div>
  );
}

function Overlay() {
  useDocumentTitle();
  useKeyboardInset();
  return (
    <>
      <EmptyHint />
      <BoardLinkHint />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3">
        <BoardMenu />
        <div className="flex gap-2">
          <div className="md:hidden">
            <HistoryControls />
          </div>
          <FullscreenControl />
        </div>
      </div>

      {/* Mode toolbar plus its options toolbar: top centre on desktop, bottom on phones (above the keyboard). */}
      <div className="pointer-events-none absolute inset-x-0 bottom-(--keyboard-inset,0px) z-10 flex flex-col-reverse items-center gap-2 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:top-0 md:bottom-auto md:flex-col md:pt-3 md:pb-0">
        <div className="pointer-events-auto">
          <Toolbar />
        </div>
        <div className="pointer-events-auto max-w-full">
          <ToolOptions />
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden md:block">
        <div className="pointer-events-auto">
          <HistoryControls />
        </div>
      </div>
      <div className="pointer-events-none absolute right-3 bottom-3 z-10 hidden md:block">
        <div className="pointer-events-auto">
          <ZoomControls />
        </div>
      </div>

      <Toasts />
    </>
  );
}

/** A board from a share or embed link: read-only, with the board's name and zoom. */
function SharedOverlay({
  embed,
  data,
  file,
  error,
}: {
  embed: boolean;
  data: string;
  file?: BoardFile;
  error?: string;
}) {
  useEffect(() => {
    if (file?.name) document.title = pageTitle(file.name);
  }, [file]);
  if (error) return <BrokenLink message={error} />;
  if (!file) return null;
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3">
        <div className="min-w-0">
          {embed ? <EmbedBar file={file} data={data} /> : <ViewBar file={file} />}
        </div>
        <FullscreenControl />
      </div>
      <div className="pointer-events-none absolute right-3 bottom-3 z-10 hidden md:block">
        <div className="pointer-events-auto">
          <ZoomControls />
        </div>
      </div>
      <Toasts />
    </>
  );
}

function useDocumentTitle() {
  const boards = useStore($boards);
  const boardId = useBoardId();
  const name = boards.find((b) => b.id === boardId)?.name;
  useEffect(() => {
    // Auto-named boards keep the static title: crawlers that run JS always land on a fresh one.
    document.title = pageTitle(name && !isDefaultBoardName(name) ? name : undefined);
  }, [name]);
}

/**
 * Height of an on-screen keyboard covering the page, as `--keyboard-inset`.
 * Browsers that resize the page for the keyboard report 0.
 */
function useKeyboardInset() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      document.documentElement.style.setProperty("--keyboard-inset", `${Math.round(inset)}px`);
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);
}
