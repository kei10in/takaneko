import { compileSync } from "@mdx-js/mdx";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { SourceMapGenerator } from "source-map";

export const registerMdx = () => {
  registerHooks({
    load(href, context, nextLoad) {
      const url = new URL(href);
      if (url.protocol !== "file:" || !url.pathname.endsWith(".mdx")) {
        return nextLoad(href, context);
      }

      const compiled = compileSync({ path: url, value: readFileSync(url) }, { SourceMapGenerator });
      const sourceMap = Buffer.from(JSON.stringify(compiled.map)).toString("base64");

      return {
        format: "module",
        shortCircuit: true,
        source: `${String(compiled)}\n//# sourceMappingURL=data:application/json;base64,${sourceMap}\n`,
      };
    },
  });
};
