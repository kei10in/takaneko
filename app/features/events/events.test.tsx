import { createRoutesStub } from "react-router";
import { assert, describe, expect, it, test } from "vitest";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { allPages } from "~/utils/sitemap/sitemap.ts";
import { allAssetFiles } from "~/utils/tests/asset.ts";
import { extractURLsFromComponent } from "~/utils/tests/react.tsx";
import { EventType } from "./EventType.ts";
import { Events } from "./events.ts";

describe("event module", async () => {
  const allEvents = await Events.importAllEventModules();
  const AllPages = await allPages(NaiveDate.todayInJapan(), allEvents);
  // Path 比較用の文字列は、macOS のファイルシステムの仕様に合わせて NFC で正規化しておく。
  const AllAssets = allAssetFiles().map((x) => x.normalize("NFC"));
  const AllPaths = [...AllAssets, ...AllPages.map((e) => e.path).map((x) => x.normalize("NFC"))];

  test("all events contains all event modules", () => {
    const allModules = Events.selectAllEventModules();

    const filenameFromEvents = new Set(allEvents.map((e) => e.filename));
    const filenameFromModules = new Set(allModules.map((m) => m.filename));

    expect(filenameFromEvents).toEqual(filenameFromModules);
  });

  test("makeupFrom references point to existing events", () => {
    const missingReferences = allEvents.flatMap((event) =>
      (event.meta.makeupFrom ?? [])
        .filter(({ slug }) => Events.selectEventModuleBySlug(slug) == undefined)
        .map(({ slug }) => ({ eventSlug: event.slug, makeupFromSlug: slug })),
    );

    expect(missingReferences).toEqual([]);
  });

  describe.each(allEvents.map((e) => [e.filename, e]))("Event: %s", (filename, event) => {
    it("should have filename compliant with year, month and date", () => {
      const [year, month, slug] = filename.split("/").slice(-3);
      const idDate = NaiveDate.parseUnsafe(slug.split("_")[0]);

      expect(year).toEqual(idDate.year.toString());
      expect(month).toEqual(idDate.month.toString().padStart(2, "0"));
    });

    it("should have matching date in filename and event meta data", () => {
      const slug = filename.split("/").pop();
      assert(slug != undefined);
      const idDate = NaiveDate.parseUnsafe(slug.split("_")[0]);
      const metaDate = NaiveDate.parseUnsafe(event.meta.date);

      expect(idDate.year).toEqual(metaDate.year);
      expect(idDate.month).toEqual(metaDate.month);
      expect(idDate.day).toEqual(metaDate.day);
    });

    it("should contains valid image reference in meta", () => {
      const notFoundImages = event.meta.images
        .map((image) => image.path)
        .filter((path) => !AllAssets.includes(path));

      expect(notFoundImages).toEqual([]);
    });

    it("should have meet and greet types for meet and greet events", () => {
      if (event.meta.category !== EventType.MEET_AND_GREET) {
        return;
      }

      expect(event.meta.meetAndGreetTypes.length).toBeGreaterThan(0);
    });

    it("should contains valid references in content", () => {
      const Content = event.Content;
      const path = `/events/${event.slug}`;
      const Stub = createRoutesStub([{ path, Component: Content }]);

      const urls = extractURLsFromComponent(<Stub initialEntries={[path]} />)
        .filter((url) => !isAbsoluteURL(url))
        .map((url) => decodeURIComponent(url));

      urls.forEach((url) => {
        expect(AllPaths).toContain(url);
      });
    });
  });
});

const isAbsoluteURL = (url: string): boolean => {
  return URL.canParse(url);
};
