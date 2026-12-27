import { AllCostumes } from "~/features/costumes/costumes.ts";
import type { LivesForCostume } from "~/features/stats/costumes/lives.ts";
import type { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { Act } from "../events/act.ts";
import { EventModule } from "../events/eventModule.ts";
import { EventType, LiveType } from "../events/EventType.ts";
import { getPerformedLiveActs } from "../events/performedActs.ts";

export const makeLivesForCostumes = (
  events: EventModule[],
  today: NaiveDate,
): LivesForCostume[] => {
  // Key は costume name
  const result: Record<string, LivesForCostume> = {};
  AllCostumes.forEach((costume) => {
    result[costume.name] = {
      costumeSlug: costume.slug,
      costumeName: costume.name,
      count: 0,
      lives: [],
      meetAndGreets: [],
    };
  });

  const date = today.toString();
  events.forEach((event) => {
    const costumeToActsMap: Record<string, { act: Act }[]> = {};

    getPerformedLiveActs(event.meta, date).forEach((act) => {
      const costumeNames = new Set(
        act.setlist
          .filter((segment) => segment.kind === "costume")
          .flatMap((segment) => segment.costumeNames),
      );
      costumeNames.forEach((costumeName) => {
        if (!costumeToActsMap[costumeName]) {
          costumeToActsMap[costumeName] = [];
        }
        costumeToActsMap[costumeName].push({ act });
      });
    });

    Object.entries(costumeToActsMap).forEach(([costumeName, acts]) => {
      if (!result[costumeName]) {
        return;
      }

      result[costumeName].count += acts.length;
      result[costumeName].lives.push({
        event: {
          slug: event.slug,
          summary: event.meta.summary,
          title: event.meta.title,
          category: event.meta.category,
          liveType: event.meta.liveType,
          date: event.meta.date,
          region: event.meta.region,
          location: event.meta.location,
        },
        acts: acts.map(({ act }) => ({
          actTitle: act.title,
        })),
      });
    });

    if (!isMeetAndGreetEvent(event)) {
      return;
    }

    collectMeetAndGreetCostumes(event).forEach((costumeName) => {
      if (!result[costumeName]) {
        return;
      }

      result[costumeName].meetAndGreets.push({
        event: {
          slug: event.slug,
          summary: event.meta.summary,
          title: event.meta.title,
          category: event.meta.category,
          liveType: event.meta.liveType,
          date: event.meta.date,
          region: event.meta.region,
          location: event.meta.location,
        },
        acts: [],
      });
    });
  });

  return Object.values(result);
};

const isMeetAndGreetEvent = (event: EventModule): boolean => {
  return (
    event.meta.category === EventType.MEET_AND_GREET ||
    (event.meta.meetAndGreetTypes.length > 0 && event.meta.liveType != LiveType.RELEASE_EVENT)
  );
};

const collectMeetAndGreetCostumes = (event: EventModule): Set<string> => {
  const result = new Set<string>();

  const add = (costumeName: string | undefined) => {
    if (costumeName == undefined) {
      return;
    }
    result.add(costumeName);
  };

  add(event.meta.costume);

  event.meta.meetAndGreet?.sessions.forEach((session) => {
    if (typeof session.costume === "string") {
      add(session.costume);
    } else {
      add(session.costume?.name);
    }

    session.lanes.forEach((lane) => {
      if (typeof lane.costume === "string") {
        add(lane.costume);
      } else {
        add(lane.costume?.name);
      }
    });
  });

  event.meta.acts.forEach((act) => {
    add(act.meetAndGreet?.costume);
  });

  return result;
};
