import * as csv from "@fast-csv/format";
import fs, { writeFileSync } from "node:fs";
import { register } from "node:module";
import {
  buildSetlistRecords,
  type SetlistRecord,
} from "~/features/setlists/buildSetlistRecords.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { Events } from "./lib/events.ts";

register("@mdx-js/node-loader", import.meta.url);

const main = async () => {
  const today = NaiveDate.todayInJapan();
  const events = await Events.importAllEventModules();
  const records = buildSetlistRecords(events, today);

  fs.mkdirSync("public/data", { recursive: true });

  const size1 = await writeAsCsv("public/data/setlists.csv", records);
  const size2 = await writeAsCsvUtf8WithBOM("public/data/setlists_utf8-with-bom.csv", records);
  const size3 = await writeAsJson("public/data/setlists.json", records);

  fs.writeFileSync(
    "public/data/meta.json",
    JSON.stringify({
      "/data/setlists.csv": {
        size: size1,
      },
      "/data/setlists_utf8-with-bom.csv": {
        size: size2,
      },
      "/data/setlists.json": {
        size: size3,
      },
    }),
  );
};

/**
 * writeAsCsv は指定したファイルに CSV 形式でレコードを出力します。
 */
const writeAsCsv = async (filepath: string, records: SetlistRecord[]): Promise<number> => {
  const buffer = await writeCsv(records);
  const size = buffer.byteLength;

  writeFileSync(filepath, buffer);
  return size;
};

/**
 * writeAsCsv は指定したファイルに CSV 形式でレコードを出力します。
 */
const writeAsCsvUtf8WithBOM = async (filepath: string, records: SetlistRecord[]) => {
  const bom = Buffer.from([0xef, 0xbb, 0xbf]); // UTF-8 BOM
  const buffer = await writeCsv(records);
  const resultBuffer = Buffer.concat([bom, buffer]);
  const size = resultBuffer.byteLength;

  writeFileSync(filepath, resultBuffer);
  return size;
};

const writeCsv = async (records: SetlistRecord[]): Promise<Buffer> => {
  return await csv.writeToBuffer(records, { headers: true });
};

const writeAsJson = async (filepath: string, records: SetlistRecord[]): Promise<number> => {
  const json = JSON.stringify(records, null, 2);
  const buffer = Buffer.from(json);
  const size = buffer.byteLength;
  writeFileSync(filepath, buffer);
  return size;
};

await main();
