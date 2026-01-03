import { MenuItem } from "../api/types";

export default function MenuItemCard({
  item,
  onAdd
}: {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
}) {
  return (
    <div className="card">
      <div className="row">
        <div>
          <div style={{ fontWeight: 800 }}>{item.name}</div>
          <div className="muted">₹ {item.price}</div>
        </div>

        <div className={`pill ${item.isVeg ? "pillVeg" : "pillNonVeg"}`}>
          {item.isVeg ? "🥬 Veg" : "🍗 Non-Veg"}
        </div>
      </div>

      <div className="hr" />

      <div className="row">
        <div className="small">{item.category}</div>
        <button className="btn btnSolid" disabled={!item.isAvailable} onClick={() => onAdd(item)}>
          {item.isAvailable ? "➕ Add" : "Sold out"}
        </button>
      </div>
    </div>
  );
}