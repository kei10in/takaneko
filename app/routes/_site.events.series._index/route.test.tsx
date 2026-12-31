import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import EventSeriesIndex from "./route.tsx";

afterEach(cleanup);

const seriesLinks = (section: string) =>
  within(screen.getByRole("region", { name: section }))
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);

it("ツアー、主催イベント、リリースイベント、フェス・対バンの順に表示する", () => {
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
    "主催イベント",
    "リリースイベント",
    "フェス・対バン",
  ]);

  expect(seriesLinks("ツアー")).toEqual([
    ["Live Tour - Bouquet of 9 Flowers -", "/events/series/bouquet-of-9-flowers"],
    ["東名阪ツアー 2025 – Spring Ride –", "/events/series/spring-ride"],
    ["2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」", "/events/series/mabataki-sae-wasureru"],
    ["全国ツアー2024 “わたし色に染まれ”", "/events/series/watashi-iro-ni-somare"],
    ["全国お招きツアー2023 〜First trip〜", "/events/series/first-trip"],
  ]);
  expect(seriesLinks("主催イベント")).toEqual([
    ["たかねこクリスマスパーティー", "/events/series/christmas-party"],
    ["ファンミーティング", "/events/series/fan-meeting"],
    ["たかねこフェス", "/events/series/takaneko-fes"],
  ]);
  expect(seriesLinks("リリースイベント")).toEqual([
    ["2nd アルバム「A World in Our Colors」", "/events/series/a-world-in-our-colors"],
    ["1st アルバム「見上げるたびに、恋をする。」", "/events/series/miageru-tabi-ni-koi-o-suru"],
    ["2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」", "/events/series/im-your-idol"],
    [
      "メジャーデビューシングル「美しく生きろ / 恋を知った世界」",
      "/events/series/utsukushiku-ikiro",
    ],
    ["1st シングル「アンチファン」", "/events/series/anti-fan"],
  ]);
  expect(seriesLinks("フェス・対バン")).toEqual([
    ["TIF", "/events/series/tif"],
    ["@JAM EXPO", "/events/series/jam-expo"],
    ["超NATSUZOME", "/events/series/cho-natsuzome"],
    ["六本木アイドルフェスティバル", "/events/series/roppongi-idol-festival"],
    ["IDORISE!! FESTIVAL", "/events/series/idorise-festival"],
    ["SPARK", "/events/series/spark"],
    ["歌舞伎町UP GATE↑↑", "/events/series/kabukicho-up-gate"],
    ["NIG FES", "/events/series/nig-fes"],
  ]);
});
