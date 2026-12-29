import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { buildEventSeriesYears } from "~/features/event-indexes/buildEventSeriesYears.ts";
import { buildLivesForSongs } from "~/features/event-indexes/buildLivesForSongs.ts";
import { buildSetlistEvents } from "~/features/event-indexes/buildSetlistEvents.ts";
import { makeLivesForCostumes } from "~/features/event-indexes/costumeActivities.ts";
import { buildLiveStatsData } from "~/features/event-indexes/liveStats.ts";
import { buildPrefectureStatsData } from "~/features/event-indexes/prefectureStats.ts";
import { makeSongPerformedList } from "~/features/event-indexes/songPerformanceStats.ts";
import { EventModule } from "~/features/events/eventModule.ts";
import { eventSeries, eventTours } from "~/features/events/series/eventSeries.ts";
import { ALL_SONGS } from "~/features/songs/songs.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { Events } from "./lib/events.ts";
import { registerMdx } from "./lib/registerMdx.ts";

const main = async () => {
  registerMdx();
  const today = NaiveDate.todayInJapan();
  const events = await Events.importAllEventModules();
  buildSongToLiveMap(events, today);
  buildSongPerformedList(events, today);
  buildCostumeToLiveIndex(events, today);
  buildSetlistEventIndex(events, today);
  buildLiveStats(events, today);
  buildPrefectureStats(events, today);
  buildEventSeriesIndexes(events);
};

const buildSongToLiveMap = (events: EventModule[], today: NaiveDate) => {
  const livesForSongs = buildLivesForSongs(events, today);

  livesForSongs.forEach((livesToSong) => {
    const slug = livesToSong.slug;
    const json = JSON.stringify(livesToSong);

    const outputPath = `./public/data/songs/${slug}/lives.json`;
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, json);
  });
};

const buildSongPerformedList = (events: EventModule[], today: NaiveDate) => {
  const list = makeSongPerformedList(events, ALL_SONGS, today);

  const outputPath = `./public/data/stats/songs.json`;
  const json = JSON.stringify(list);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, json);
};

const buildCostumeToLiveIndex = (events: EventModule[], today: NaiveDate) => {
  const livesForCostumes = makeLivesForCostumes(events, today);

  livesForCostumes.forEach((livesForCostume) => {
    const slug = livesForCostume.costumeSlug;
    const json = JSON.stringify(livesForCostume);

    const outputPath = `./public/data/costumes/${slug}/lives.json`;
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, json);
  });
};

const buildSetlistEventIndex = (events: EventModule[], today: NaiveDate) => {
  const setlistEvents = buildSetlistEvents(events, today);

  const outputPath = "./public/data/setlists/lives.json";
  const json = JSON.stringify(setlistEvents);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, json);
};

const buildLiveStats = (events: EventModule[], today: NaiveDate) => {
  const stats = buildLiveStatsData(
    events.map((event) => event.meta),
    today.toString(),
  );
  const outputPath = "./public/data/stats/lives.json";
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(stats));
};

const buildPrefectureStats = (events: EventModule[], today: NaiveDate) => {
  const stats = buildPrefectureStatsData(
    events.map((event) => event.meta),
    today.toString(),
  );
  const outputPath = "./public/data/stats/prefectures.json";
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(stats));
};

const buildEventSeriesIndexes = (events: EventModule[]) => {
  [...eventSeries, ...eventTours].forEach(({ slug, keyword }) => {
    const years = buildEventSeriesYears(events, keyword);
    const outputPath = `./public/data/events/series/${slug}.json`;
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, JSON.stringify(years));
  });
};

await main();
