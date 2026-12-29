import { cleanup, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { eventSeriesTestContext } from "~/utils/tests/eventSeries.ts";
import TifPage, { loader } from "./route.tsx";

afterEach(cleanup);

it("TIF の出演記録を新しい年から並べ、複数日の詳細に移動できる", async () => {
  const path = "/events/series/tif";
  const getContext = await eventSeriesTestContext("tif", [
    "2026-08-02_TOKYO IDOL FESTIVAL 2026",
    "2022-08-07_TOKYO IDOL FESTIVAL 2022",
    "2026-07-31_TOKYO IDOL FESTIVAL 2026",
    "2023-08-01_TIF2023 “超”決起集会",
    "2024-08-04_TOKYO IDOL FESTIVAL 2024",
    "2026-08-01_TOKYO IDOL FESTIVAL 2026",
  ]);

  const router = createMemoryRouter(
    [{ path, Component: TifPage, loader, HydrateFallback: () => null }],
    { initialEntries: [path], getContext },
  );
  render(<RouterProvider router={router} />);

  await screen.findByRole("heading", { name: "TOKYO IDOL FESTIVAL (TIF)", level: 1 });
  const years = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
  expect(years).toEqual(["2026年", "2024年", "2022年"]);

  const latestEdition = screen.getByRole("region", { name: "2026年" });
  const links = within(latestEdition).getAllByRole("link");
  expect(links.map((link) => link.querySelector("time")?.dateTime)).toEqual([
    "2026-08-02",
    "2026-08-01",
    "2026-07-31",
  ]);
  expect(links[1].getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2026-08-01_TOKYO IDOL FESTIVAL 2026")}`,
  );

  const thumbnail = links[1].querySelector("img");
  expect(decodeURIComponent(thumbnail?.getAttribute("src") ?? "")).toContain(
    "/events/2026/2026-08-01_TOKYO IDOL FESTIVAL 2026_高嶺のなでしこ出演タイムテーブル.jpg",
  );
  expect(thumbnail?.getAttribute("loading")).toBe("lazy");
  expect(thumbnail?.getAttribute("alt")).toBe("");

  const linkWithoutImage = screen.getByRole("link", { name: /TOKYO IDOL FESTIVAL 2024/u });
  expect(linkWithoutImage.getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2024-08-04_TOKYO IDOL FESTIVAL 2024")}`,
  );
  expect(linkWithoutImage.querySelector("time")?.dateTime).toBe("2024-08-04");
  expect(within(linkWithoutImage).getByText("お台場・青海周辺エリア")).toBeTruthy();
  expect(linkWithoutImage.querySelector("img")).toBeNull();

  const imageFrame = links[1].querySelector("time")?.parentElement?.previousElementSibling;
  const iconFrame = linkWithoutImage.querySelector("time")?.parentElement?.previousElementSibling;
  expect(imageFrame?.contains(thumbnail)).toBe(true);
  expect(imageFrame?.querySelector("svg")).toBeNull();
  expect(iconFrame?.querySelector("svg")).toBeTruthy();
  expect(iconFrame?.getAttribute("aria-hidden")).toBe("true");
  expect(iconFrame?.className).toBe(imageFrame?.className);
});
