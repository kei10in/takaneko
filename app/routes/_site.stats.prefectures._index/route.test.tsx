import { cleanup, render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { afterEach, expect, it } from "vitest";
import Component from "./route.tsx";

afterEach(cleanup);

it("集計済みデータから東京を除いた開催数をグラフに表示する", async () => {
  const Stub = createRoutesStub([
    {
      path: "/stats/prefectures",
      Component,
      loader: () => ({
        data: [
          { name: "東京", count: 42 },
          { name: "大阪", count: 7 },
        ],
      }),
    },
  ]);
  render(<Stub initialEntries={["/stats/prefectures"]} />);

  expect(await screen.findByText("大阪")).toBeTruthy();
  expect(screen.getByText("7")).toBeTruthy();
  expect(screen.queryByText("東京")).toBeNull();
});
