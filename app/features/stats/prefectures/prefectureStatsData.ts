import { z } from "zod/v4";

export const PrefectureStatsData = z.array(
  z.object({
    name: z.string(),
    count: z.number().int().nonnegative(),
  }),
);

export type PrefectureStatsData = z.infer<typeof PrefectureStatsData>;
