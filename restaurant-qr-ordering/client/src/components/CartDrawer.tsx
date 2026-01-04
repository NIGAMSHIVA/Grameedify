import { CartItem } from "../api/types";

export default function CartDrawer({
  open,
  items,
  onClose,
  onInc,
  onDec,
  onNote,
  onSubmit,
  submitting
}: {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onInc: (id: string) => void;
  onDec: (id: string) => void;
  onNote: (id: string, note: string) => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  if (!open) return null;

  const total = items.reduce((s, x) => s + x.price * x.qty, 0);

  return (
    <div className="drawerOverlay" onClick={onClose}>
      <div className="drawerPanel" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <div>
            <div className="h1">Your Cart</div>
            <div className="muted">{items.length} items</div>
          </div>
          <button className="btn btnGhost" onClick={onClose}>Close</button>
        </div>

        {items.length === 0 ? (
          <div className="muted" style={{ marginTop: 10 }}>Cart is empty</div>
        ) : (
          <>
            <div className="hr" />
            <div className="cartList">
              {items.map((it) => (
                <div key={it.itemId} className="cartItem">
                  <div className="cartItemHeader">
                    <div>
                      <div className="cartItemTitle">{it.name}</div>
                      <div className="muted">Rs {it.price} x {it.qty}</div>
                    </div>
                    <div className="qtyControls">
                      <button className="btn btnGhost" onClick={() => onDec(it.itemId)}>-</button>
                      <div className="qtyValue">{it.qty}</div>
                      <button className="btn btnGhost" onClick={() => onInc(it.itemId)}>+</button>
                    </div>
                  </div>

                  <div className="cartNote">
                    <input
                      className="input"
                      placeholder="Note (e.g., less spicy, no onion)"
                      value={it.note || ""}
                      onChange={(e) => onNote(it.itemId, e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="cartSummary">
              <div>
                <div className="small">Total</div>
                <div className="summaryValue">Rs {total}</div>
              </div>
              <button className="btn btnSolid" disabled={submitting} onClick={onSubmit}>
                {submitting ? "Placing order..." : "Place order"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}