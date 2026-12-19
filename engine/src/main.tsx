/**
 * Entry point. The page embeds its public shell data (photos, study summary). When the content is embedded too
 * (a local build with --root), the app opens at once; on the public build it opens behind the sign-in gate,
 * which loads the content from daro-db.
 */
import { render } from "preact";
import type { CData, CRemote } from "./types.ts";
import { App } from "./ui/app.tsx";
import { Gate } from "./ui/signin.tsx";
import { setData } from "./ui/state.ts";

const node = document.getElementById("data");
const shell = JSON.parse(node?.textContent || "{}") as CData;
const root = document.getElementById("app")!;
if (shell.remote) render(<Gate shell={shell as CData & { remote: CRemote }} />, root);
else { setData(shell); render(<App />, root); }
