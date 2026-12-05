import { z } from "zod/v4";
import { EventTypeEnum, LiveTypeEnum } from "~/features/events/EventType.ts";

/**
 * 特定の衣装が着用された公演の概要情報を表します。
 */
export const SimpleCostumeActivity = z.object({
  event: z.object({
    slug: z.string(),
    summary: z.string(),
    title: z.string(),
    category: EventTypeEnum,
    liveType: LiveTypeEnum.optional(),
    date: z.string(),
    region: z.string().optional(),
    location: z.string().optional(),
  }),
  acts: z.array(
    z.object({
      // 一公演しかない場合、actTitle が undefined になります。
      actTitle: z.string().optional(),
      // TODO: section に対応する。セットリストのパースから変える必要がある。
      // section: z.enum(["main", "encore"]),
    }),
  ),
});

export type SimpleCostumeActivity = z.output<typeof SimpleCostumeActivity>;

export const LivesForCostume = z.object({
  costumeSlug: z.string(),
  costumeName: z.string(),
  count: z.int(),
  lives: z.array(SimpleCostumeActivity),
  meetAndGreets: z.array(SimpleCostumeActivity),
});

export type LivesForCostume = z.output<typeof LivesForCostume>;
