// URL エンコード前の [旧 slug, 現在の slug] を旧 slug の文字列昇順で登録します。
// 再度変更したときは、過去の slug からも最新の slug を直接指定します。
export const eventSlugRedirects: ReadonlyArray<readonly [oldSlug: string, currentSlug: string]> = [
  [
    "2024-10-23_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」発売記念オンライントーク会",
    "2024-10-23_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」発売記念オンラインサイン会",
  ],
  [
    "2024-12-15_大オンライントーク会",
    "2024-12-15_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」リリースイベント ファン大感謝祭",
  ],
  [
    "2024-12-15_大抽選会 YouTuve Live",
    "2024-12-15_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」リリースイベント ファン大感謝祭",
  ],
  [
    "2024-12-21_大オンライントーク会 振替日",
    "2024-12-21_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」リリースイベント ファン大感謝祭 振替日",
  ],
];
