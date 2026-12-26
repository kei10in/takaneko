import { ImageDescriptionWithOffset } from "~/utils/types/ImageDescription.ts";
import { LinkDescription } from "~/utils/types/LinkDescription.ts";
import {
  MvCostumeName,
  SpecialCostumeName,
  StageCostumeName,
  TShirtCostumeName,
} from "./costumeNames.ts";

export type PhotoType = "artist" | "press" | "none";

/**
 * ステージ衣装です。
 * ワンマンライブやイベントで着用される衣装です。
 * ステージ衣装は、写真撮影の際に、アーティスト写真として撮影されることが多いです。
 * ステージ衣装にはその使われ方から主に 3 つのタイプがあります。
 *   - アーティスト写真に加えてメディア掲載用にも使われるもの
 *   - アーティスト写真として使用されるもの
 *   - 写真撮影されないもの
 */
export interface StageCostume {
  kind: "stage";
  name: StageCostumeName;
  slug: string;

  photoType: PhotoType;
  liveDebut: string;

  stylist?: string;

  images?: ImageDescriptionWithOffset[];

  links?: LinkDescription[];
}

export interface MvCostume {
  kind: "mv";
  name: MvCostumeName;
  slug: string;

  images?: ImageDescriptionWithOffset[];

  links?: LinkDescription[];
}

/**
 * 高野のなでしこの T シャツです。
 * 販売されていないものも含まれています。
 */
export interface TShirtCostume {
  kind: "tshirt";
  name: TShirtCostumeName;
  slug: string;

  images?: ImageDescriptionWithOffset[];
}

export interface SpecialCostume {
  kind: "special";
  name: SpecialCostumeName;
  slug: string;

  images?: ImageDescriptionWithOffset[];
  links?: string[];
}

export type Costume = StageCostume | MvCostume | TShirtCostume | SpecialCostume;
