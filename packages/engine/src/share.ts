import { parseBoardFile, type BoardFile, type ParseResult } from "./file.ts";

/**
 * Board data for a share or embed link: the backup JSON, deflated and
 * base64url-encoded, so it fits in a URL's `#` part and never reaches a server.
 */
export async function encodeBoardData(file: BoardFile): Promise<string> {
  const stream = new Blob([JSON.stringify(file)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function decodeBoardData(data: string): Promise<ParseResult> {
  let text: string;
  try {
    const binary = atob(data.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    text = await new Response(stream).text();
  } catch {
    return { ok: false, error: "This link is broken or incomplete." };
  }
  return parseBoardFile(text);
}

/**
 * Linked boards aren't shared: a linked marker becomes a marker with the
 * board's name as a box label. Returns how many markers were unlinked.
 */
export function unlinkBoards(
  file: BoardFile,
  boardName: (id: string) => string | undefined,
): { file: BoardFile; unlinked: number } {
  let unlinked = 0;
  const elements: BoardFile["elements"] = {};
  for (const [id, element] of Object.entries(file.elements)) {
    if (element.kind === "marker" && element.boardId) {
      const { boardId, ...marker } = element;
      const name = boardName(boardId);
      elements[id] = name ? { ...marker, label: { text: name, style: "box" } } : marker;
      unlinked++;
    } else {
      elements[id] = element;
    }
  }
  return { file: { ...file, elements }, unlinked };
}
