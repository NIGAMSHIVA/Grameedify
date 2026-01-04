import { CSSProperties } from "react";
import { MenuItem } from "../api/types";

type Props = {
  item: MenuItem;
  index: number;
  onAdd: (item: MenuItem) => void;
};

export default function MenuItemCard({ item, index, onAdd }: Props) {
  const style = { "--card-index": index } as CSSProperties;

  return (
    <div className="card menuCard" style={style}>
      <div className="menuBody">
        <div className="menuHeader">
          <div className="menuTitle">{item.name}</div>
          <div className="menuPrice">Rs {item.price}</div>
        </div>

        <div className="menuMeta">
          <span className={`pill ${item.isVeg ? "pillVeg" : "pillNonVeg"}`}>
            {item.isVeg ? "Veg" : "Non-veg"}
          </span>
          <span className={`pill ${item.isAvailable ? "pillOk" : "pillBad"}`}>
            {item.isAvailable ? "Available" : "Sold out"}
          </span>
        </div>

        <div className="menuActions">
          <button
            className="btn btnSolid"
            disabled={!item.isAvailable}
            onClick={() => onAdd(item)}
          >
            {item.isAvailable ? "Add to cart" : "Unavailable"}
          </button>
        </div>
      </div>
    </div>
  );
}
