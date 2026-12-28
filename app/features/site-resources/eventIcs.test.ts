import { expect, it } from "vitest";
import { eventIcsFile } from "./eventIcs.ts";

it("イベントの ICS はファイル名を保持し、公開 URL のパスだけをエンコードする", () => {
  const file = eventIcsFile("2025-07-10_日本語 #100%");

  expect(file).toEqual({
    filename: "2025-07-10_日本語 #100%.ics",
    href: "/ics/2025-07-10_%E6%97%A5%E6%9C%AC%E8%AA%9E%20%23100%25.ics",
  });
});
