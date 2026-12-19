/** Entry point of the study page. The build generates a small file that imports this and the subject's figures. */
import { render } from "preact";
import type { FigureDef } from "./figures/kit.ts";
import { registerFigures } from "./figures/player.tsx";
import type { CData } from "./types.ts";
import { App } from "./ui/app.tsx";
import { applyTheme, setData } from "./ui/state.ts";

export function boot(figures: FigureDef[]) {
  const node = document.getElementById("data");
  if (!node) throw new Error("no embedded data");
  setData(JSON.parse(node.textContent || "{}") as CData);
  registerFigures(figures);
  applyTheme();
  render(<App />, document.getElementById("app")!);
}
