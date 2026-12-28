import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { NaiveMonth } from "~/utils/datetime/NaiveMonth.ts";
import { stem } from "~/utils/string.ts";
import { compareEventMeta } from "./eventMeta.ts";
import {
  EventModule,
  importEventModule,
  importEventModules,
  ImportingModule,
} from "./eventModule.ts";

export class EventRepository {
  private readonly modules: Record<string, () => Promise<unknown>>;

  constructor(modules: Record<string, () => Promise<unknown>>) {
    this.modules = modules;
  }

  importAllEventModules = async (): Promise<EventModule[]> => {
    const m = this.selectAllEventModules();
    return await importEventModules(m);
  };

  selectAllEventModules = (): ImportingModule[] => {
    const result = Object.entries(this.modules).map(([filename, module]) => ({ filename, module }));
    return result;
  };

  importEventModulesByMonth = async (month: NaiveMonth): Promise<EventModule[]> => {
    const m = this.selectEventModulesByMonth(month);
    return await importEventModules(m);
  };

  selectEventModulesByMonth = (month: NaiveMonth): ImportingModule[] => {
    const result = Object.entries(this.modules).flatMap(([filename, module]) => {
      const y = month.year.toString().padStart(4, "0");
      const m = month.month.toString().padStart(2, "0");
      if (!filename.startsWith(`./${y}/${m}/`)) {
        return [];
      }

      return [{ filename, module }];
    });

    return result;
  };

  importEventModulesByDate = async (date: NaiveDate): Promise<EventModule[]> => {
    const m = this.selectEventModulesByDate(date);
    return await importEventModules(m);
  };

  selectEventModulesByDate = (date: NaiveDate): ImportingModule[] => {
    const result = Object.entries(this.modules).flatMap(([filename, module]) => {
      const y = date.year.toString().padStart(4, "0");
      const m = date.month.toString().padStart(2, "0");
      if (!filename.startsWith(`./${y}/${m}/${date.toString()}_`)) {
        return [];
      }

      return [{ filename, module }];
    });

    return result;
  };

  importAdjacentEventModules = async (
    event: EventModule,
  ): Promise<{ previous: EventModule | undefined; next: EventModule | undefined }> => {
    const importInCalendarOrder = async (date: string) => {
      const events = await this.importEventModulesByDate(NaiveDate.parseUnsafe(date));
      return events.toSorted((a, b) => compareEventMeta(a.meta, b.meta));
    };

    const date = event.meta.date;
    const sameDay = await importInCalendarOrder(date);
    const eventIndex = sameDay.findIndex(({ slug }) => slug === event.slug);
    const previous = eventIndex > 0 ? sameDay.at(eventIndex - 1) : undefined;
    const next = sameDay.at(eventIndex + 1);
    if (previous != undefined && next != undefined) {
      return { previous, next };
    }

    // ファイル名と開催日が一致するため、イベントがない日を読み込まずに飛ばせる。
    const dates = [
      ...new Set(Object.keys(this.modules).map((filename) => stem(filename).split("_", 1)[0])),
    ].toSorted();
    const dateIndex = dates.indexOf(date);

    const findNeighbor = async (
      sameDayNeighbor: EventModule | undefined,
      days: string[],
      index: number,
    ) => {
      if (sameDayNeighbor != undefined) {
        return sameDayNeighbor;
      }

      // 候補日に有効なイベントがなければ、その次の候補日を調べる。
      for (const day of days) {
        const neighbor = (await importInCalendarOrder(day)).at(index);
        if (neighbor != undefined) {
          return neighbor;
        }
      }
    };

    const [previousEvent, nextEvent] = await Promise.all([
      findNeighbor(previous, dates.slice(0, dateIndex).toReversed(), -1),
      findNeighbor(next, dates.slice(dateIndex + 1), 0),
    ]);
    return { previous: previousEvent, next: nextEvent };
  };

  importEventModuleBySlug = async (slug: string): Promise<EventModule | undefined> => {
    const im = this.selectEventModuleBySlug(slug);

    if (im === undefined) {
      return undefined;
    }

    return await importEventModule(im);
  };

  selectEventModuleBySlug = (slug: string): ImportingModule | undefined => {
    // Validate slug format: YYYY-MM-DD_title
    const match = /^(\d{4})-(\d{2})-\d{2}_.+/u.exec(slug);
    if (!match) {
      return undefined;
    }
    const y = match[1];
    const m = match[2];

    const key1 = `./${y}/${m}/${slug}.mdx`;
    const key2 = `./${y}/${m}/${slug}.tsx`;
    const key3 = `./${y}/${m}/${slug}.ts`;

    if (this.modules[key1]) {
      return { filename: key1, module: this.modules[key1] };
    } else if (this.modules[key2]) {
      return { filename: key2, module: this.modules[key2] };
    } else if (this.modules[key3]) {
      return { filename: key3, module: this.modules[key3] };
    } else {
      return undefined;
    }
  };
}
