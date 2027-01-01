import { NavLink } from "react-router";
import { ThumbnailImage } from "~/components/thumbnail-image/ThumbnailImage.tsx";
import { RandomGoods } from "~/features/products/product.ts";
import { RandomGoodsCardTexts } from "~/features/products/productImages.ts";

interface Props {
  item: RandomGoods;
  onClick?: (() => void) | undefined;
}

export function RandomGoodsCardLink(props: Props) {
  const { item, onClick } = props;

  return (
    <NavLink to={`/trade/${item.slug}`} onClick={onClick} className="block">
      <div className="group overflow-hidden rounded-2xl border border-zinc-100 shadow-md outline-nadeshiko-800 data-selected:outline-2">
        <div className="m-2 h-48 overflow-hidden rounded-lg bg-zinc-100 p-4">
          <ThumbnailImage src={item.url} alt="product" className="h-full w-full object-contain" />
        </div>
        <div className="flex flex-col space-y-0.5 px-2 pt-2 pb-6">
          <p className="line-clamp-3 text-sm leading-tight">{RandomGoodsCardTexts.title(item)}</p>
          <p className="line-clamp-1 text-xs leading-none text-gray-400">
            {RandomGoodsCardTexts.subtitle(item)}
          </p>
          <p className="w-fit border border-nadeshiko-800 px-1 py-px text-xs leading-none text-nadeshiko-800">
            {item.year}
          </p>
        </div>
      </div>
    </NavLink>
  );
}
