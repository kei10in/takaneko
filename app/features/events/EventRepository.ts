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
    const y = date.year.toString().padStart(4, "0");
    const m = date.month.toString().padStart(2, "0");
    const prefix = `./${y}/${m}/${date.toString()}_`;

    const result = Object.entries(this.modules).flatMap(([filename, module]) => {
      if (!filename.startsWith(prefix)) {
        return [];
      }

      return [{ filename, module }];
    });

    return result;
  };

  importAdjacentEvents = async (
    event: EventModule,
  ): Promise<{ previous: EventModule | undefined; next: EventModule | undefined }> => {
    const eventsInCalendarOrder = async (date: NaiveDate) => {
      const events = await this.importEventModulesByDate(date);
      return events.toSorted((a, b) => compareEventMeta(a.meta, b.meta));
    };

    const date = NaiveDate.parseUnsafe(event.meta.date);
    const sameDay = await eventsInCalendarOrder(date);
    const index = sameDay.findIndex((item) => item.filename === event.filename);
    if (index === -1) {
      return { previous: undefined, next: undefined };
    }

    const previous = sameDay[index - 1];
    const next = sameDay[index + 1];
    if (previous != undefined && next != undefined) {
      return { previous, next };
    }

    // 開催日の一覧はファイル名から作り、候補の日付のイベントだけを読み込む。
    const dates = [
      ...new Set(Object.keys(this.modules).map((name) => stem(name).split("_", 1)[0])),
    ].toSorted();
    const dateIndex = dates.indexOf(date.toString());
    const importEventOnNearbyDate = async (direction: -1 | 1) => {
      for (let i = dateIndex + direction; i >= 0 && i < dates.length; i += direction) {
        const events = await eventsInCalendarOrder(NaiveDate.parseUnsafe(dates[i]));
        const closest = direction === -1 ? events.at(-1) : events[0];
        if (closest != undefined) {
          return closest;
        }
      }
      return undefined;
    };

    const [previousEvent, nextEvent] = await Promise.all([
      Promise.resolve(previous ?? importEventOnNearbyDate(-1)),
      Promise.resolve(next ?? importEventOnNearbyDate(1)),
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
