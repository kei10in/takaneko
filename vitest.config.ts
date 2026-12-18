import mdx from "@mdx-js/rollup";
import gfm from "remark-gfm";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    mdx({
      remarkPlugins: [gfm],
    }),
  ],
  test: {
    environment: "happy-dom",
    environmentOptions: {
      happyDOM: {
        settings: {
          // 埋め込み URL は DOM 上で検証し、iframe のページは取得しない。
          enableIframePageLoading: true,
          navigation: { disableChildFrameNavigation: true },
        },
      },
    },
  },
});
