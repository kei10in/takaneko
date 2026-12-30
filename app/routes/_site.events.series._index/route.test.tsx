import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import EventSeriesIndex from "./route.tsx";

afterEach(cleanup);

const seriesLinks = (section: string) =>
  within(screen.getByRole("region", { name: section }))
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);

it("ツアーの次にリリースイベント、その次にフェス・対バンを表示する", () => {
  render(
    <MemoryRouter initialEntries={["/events/series"]}>
      <EventSeriesIndex />
    </MemoryRouter>,
  );

  expect(
    screen.getByRole("heading", { name: "ライブ・イベントまとめ (β)", level: 1 }),
  ).toBeTruthy();
  const headings = screen.getAllByRole("heading", { level: 2 });
  expect(headings.map((heading) => heading.textContent)).toEqual([
    "ツアー",
    "リリースイベント",
    "フェス・対バン",
  ]);

  expect(seriesLinks("ツアー")).toEqual([
    ["Live Tour - Bouquet of 9 Flowers -", "/events/series/bouquet-of-9-flowers"],
    ["Spring Ride", "/events/series/spring-ride"],
    ["2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」", "/events/series/mabataki-sae-wasureru"],
    ["全国ツアー2024 “わたし色に染まれ”", "/events/series/watashi-iro-ni-somare"],
    ["全国お招きツアー2023 〜First trip〜", "/events/series/first-trip"],
  ]);
  expect(seriesLinks("リリースイベント")).toEqual([
    ["A World in Our Colors", "/events/series/a-world-in-our-colors"],
    ["見上げるたびに、恋をする。", "/events/series/miageru-tabi-ni-koi-o-suru"],
    ["I’M YOUR IDOL / アドレナリンゲーム", "/events/series/im-your-idol"],
    ["美しく生きろ / 恋を知った世界", "/events/series/utsukushiku-ikiro"],
    ["アンチファン", "/events/series/anti-fan"],
  ]);
  expect(seriesLinks("フェス・対バン")).toEqual([
    ["TIF", "/events/series/tif"],
    ["たかねこフェス", "/events/series/takaneko-fes"],
    ["@JAM EXPO", "/events/series/jam-expo"],
    ["超NATSUZOME", "/events/series/cho-natsuzome"],
    ["六本木アイドルフェスティバル", "/events/series/roppongi-idol-festival"],
    ["IDORISE!! FESTIVAL", "/events/series/idorise-festival"],
    ["SPARK", "/events/series/spark"],
    ["歌舞伎町UP GATE↑↑", "/events/series/kabukicho-up-gate"],
    ["NIG FES", "/events/series/nig-fes"],
  ]);
});
