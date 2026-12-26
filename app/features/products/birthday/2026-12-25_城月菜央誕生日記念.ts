import { dedent } from "ts-dedent";
import { BirthdayGoodsCollection, OfficialGoods } from "../product.ts";

const moonlightRoseUnlock: OfficialGoods = {
  slug: "MOONLIGHT ROSE:UNLOCK",
  name: "MOONLIGHT ROSE:UNLOCK",
  date: "2026-12-25",
  priceWithTax: 2500,
  description: /* md */ dedent`
    ゴシックな世界観に包まれ、<br/>
    月明かりに照らされて咲く一輪の城月菜央。<br/>
    そして、その魅力を解き放つ秘密の鍵は<br/>
    君が持ってて欲しい。<br/>
    想いが詰まった特別なアクスタ。
  `,
  images: [
    {
      path: "/takaneko/birthday-goods/2026-12-25_MOONLIGHT ROSE UNLOCK.webp",
      ref: "https://x.com/takanenofficial/status/2136431765438767593",
    },
  ],
};

const せんしゅ図鑑: OfficialGoods = {
  slug: "せんしゅ図鑑",
  name: "せんしゅ図鑑",
  date: "2026-12-25",
  priceWithTax: 600,
  description: /* md */ dedent`
    ステッカー全10種ありまして、<br/>
    1セットでランダムで3枚が君のところに<br/>
    届きます🫡さらにランダムでサインが<br/>
    入ってるし、ステッカーなので持ち運べるし、<br/>
    貼れるよ✌うぇい
  `,
  images: [
    {
      path: "/takaneko/birthday-goods/2026-12-25_せんしゅ図鑑.webp",
      ref: "https://x.com/takanenofficial/status/2136431765438767593",
    },
  ],
};

const 隠れ菜央T: OfficialGoods = {
  slug: "隠れ菜央 T",
  name: "隠れ菜央 T",
  date: "2026-12-25",
  priceWithTax: 4500,
  description: /* md */ dedent`
    背中にせんしゅがいるので、<br/>
    上着を着たら隠れてくれます！<br/>
    前側にはせんしゅの横顔がついてますが、<br/>
    白黒で、結構着やすいデザインなはず✌
  `,
  images: [
    {
      path: "/takaneko/birthday-goods/2026-12-25_隠れ菜央 T.webp",
      ref: "https://x.com/takanenofficial/status/2136431765438767593",
    },
  ],
};

export const 城月菜央誕生日記念_2026年12月25日: BirthdayGoodsCollection = {
  slug: "城月菜央誕生日記念_2026年12月25日",
  name: "城月菜央誕生日記念 2026年12月25日",
  date: "2026-12-25",
  memberName: "城月菜央",
  lineup: [moonlightRoseUnlock, せんしゅ図鑑, 隠れ菜央T],
  images: [
    {
      path: "/takaneko/birthday-goods/2026-12-25_城月菜央誕生日記念グッズ.jpg",
      ref: "https://x.com/takanenofficial/status/2136431765438767593",
    },
  ],
};
