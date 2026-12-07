import { describe, expect, it } from "vitest";
import { makeAct, sourceEvent } from "~/features/setlists/testFixtures.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { makeSongPerformedList } from "./songPerformanceStats.ts";

describe("makeSongPerformedList", () => {
  it("実施されたライブ枠でのカバー以外の単独披露日を1曲の披露ごとに記録する", () => {
    const song = { slug: "song-a", name: "Song A", lyricsBy: "", composedBy: "", arrangedBy: "" };
    const result = makeSongPerformedList(
      [
        sourceEvent({
          slug: "held-live",
          date: "2026-01-01",
          liveType: "SOLO",
          acts: [
            makeAct(["Song A"]),
            makeAct(["Song A: 葉月紗蘭", "[Cover: Original Artist]Song A"]),
            {
              ...makeAct([]),
              setlist: [
                {
                  kind: "song",
                  index: 0,
                  section: "main",
                  songTitle: "Song A",
                  performers: {
                    kind: "lineup",
                    performers: [
                      { kind: "takaneko", name: "葉月紗蘭" },
                      { kind: "group", name: "TEAM SHACHI" },
                    ],
                  },
                },
              ],
            },
            { ...makeAct(["Song A"]), status: "CANCELED" },
            { ...makeAct(["Song A"]), types: ["MUSIC SESSION"] },
            { ...makeAct(["Song A"]), types: ["COLLABORATION LIVE"] },
          ],
        }),
        sourceEvent({
          slug: "canceled-live",
          date: "2026-01-02",
          liveType: "SOLO",
          status: "CANCELED",
          acts: [makeAct(["Song A"])],
        }),
        sourceEvent({
          slug: "todays-live",
          date: "2026-02-01",
          liveType: "SOLO",
          acts: [makeAct(["Song A"])],
        }),
      ],
      [song],
      new NaiveDate(2026, 2, 1),
    );

    expect(result).toMatchObject({
      songs: [{ title: "Song A", slug: "song-a", lives: ["2026-01-01", "2026-01-01"] }],
    });
  });
});
