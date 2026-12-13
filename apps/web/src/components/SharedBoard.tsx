import { ArrowSquareOut, Compass, CopySimple, WarningCircle } from "@phosphor-icons/react";
import type { BoardFile } from "engine";
import { useEngine } from "../lib/engine.ts";
import { goHome, goToBoard, shareUrl } from "../lib/router.ts";
import { toast } from "../lib/toast.ts";
import { Card } from "./ui.tsx";

const barClass =
  "pointer-events-auto flex h-12 items-center gap-2 rounded-2xl bg-amber-50/95 pr-1.5 pl-1.5 shadow-lg ring-1 shadow-orange-950/10 ring-orange-950/10 backdrop-blur-md";

function Logo() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-br from-orange-400 to-rose-500 text-white shadow-sm shadow-rose-600/30">
      <Compass size={22} weight="duotone" />
    </span>
  );
}

function BoardName({ name }: { name: string }) {
  return (
    <span className="min-w-0 truncate pr-1 font-hand text-2xl leading-none font-semibold text-stone-800">
      {name}
    </span>
  );
}

/** A share link: the board's name and a button to copy it to your own boards. */
export function ViewBar({ file }: { file: BoardFile }) {
  const engine = useEngine();
  const copy = async () => {
    const id = await engine.importFile(file);
    goToBoard(id);
    toast("Copied to your boards");
  };
  return (
    <div className={barClass}>
      <button
        type="button"
        onClick={() => goHome()}
        title="Your boards"
        aria-label="Your boards"
        className="shrink-0 cursor-pointer transition active:scale-95"
      >
        <Logo />
      </button>
      <BoardName name={file.name ?? "Shared board"} />
      <button
        type="button"
        onClick={() => void copy()}
        className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-orange-500 px-3 text-sm font-semibold whitespace-nowrap text-white shadow-sm shadow-orange-600/30 transition hover:bg-orange-600 active:scale-95"
      >
        <CopySimple size={18} weight="bold" />
        Copy this board
      </button>
    </div>
  );
}

/** An embed: the board's name, opening it as a share link in a new tab. */
export function EmbedBar({ file, data }: { file: BoardFile; data: string }) {
  return (
    <a href={shareUrl(data)} target="_blank" rel="noreferrer" title="Open in Mapboard" className={barClass}>
      <Logo />
      <BoardName name={file.name ?? "Shared board"} />
      <ArrowSquareOut size={18} weight="bold" className="mr-1.5 shrink-0 text-stone-500" />
    </a>
  );
}

export function BrokenLink({ message }: { message: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center p-4">
      <Card className="flex max-w-sm flex-col items-center gap-3 p-5 text-center">
        <WarningCircle size={32} weight="duotone" className="text-rose-500" />
        <p className="text-sm text-stone-700">{message}</p>
        <button
          type="button"
          onClick={() => goHome(true)}
          className="h-10 cursor-pointer rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Go to your boards
        </button>
      </Card>
    </div>
  );
}
