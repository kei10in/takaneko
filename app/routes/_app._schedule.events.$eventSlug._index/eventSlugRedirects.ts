// URL エンコード前の [旧 slug, 現在の slug] を旧 slug の文字列昇順で登録します。
// 再度変更したときは、過去の slug からも最新の slug を直接指定します。
export const eventSlugRedirects: ReadonlyArray<readonly [oldSlug: string, currentSlug: string]> = [
  [
    "2024-10-23_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」発売記念オンライントーク会",
    "2024-10-23_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」発売記念オンラインサイン会",
  ],
];
