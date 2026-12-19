import { RouterContextProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { cloudflareContext } from "../app/cloudflare-context.ts";
import { createCloudflareLoadContext } from "./context.ts";

describe("createCloudflareLoadContext", () => {
  it("creates a RouterContextProvider with Cloudflare bindings", () => {
    const env = {
      ASSETS: {
        fetch: vi.fn<Fetcher["fetch"]>(),
        connect: vi.fn<Fetcher["connect"]>(),
      },
    } satisfies Env;
    const executionContext = {
      waitUntil: vi.fn<ExecutionContext["waitUntil"]>(),
      passThroughOnException: vi.fn<ExecutionContext["passThroughOnException"]>(),
      props: {},
      mapVirtualHost: vi.fn<ExecutionContext["mapVirtualHost"]>(),
      get tracing(): ExecutionContext["tracing"] {
        throw new Error("Tracing is unavailable outside the Worker runtime");
      },
      abort: vi.fn<ExecutionContext["abort"]>(),
    } satisfies ExecutionContext;

    const context = createCloudflareLoadContext(env, executionContext);

    expect(context).toBeInstanceOf(RouterContextProvider);
    expect(context.get(cloudflareContext)).toEqual({ env, ctx: executionContext });
  });
});
