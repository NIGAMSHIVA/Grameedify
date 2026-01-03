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
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.6)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        zIndex: 50
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ width: "min(980px, 100%)", margin: 16 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row">
          <div className="h1">🛒 Your Cart</div>
          <button className="btn" onClick={onClose}>Close</button>
        </div>

        {items.length === 0 ? (
          <div className="muted">Cart is empty</div>
        ) : (
          <>
            <div className="hr" />
            {items.map((it) => (
              <div key={it.itemId} className="card" style={{ marginBottom: 10 }}>
                <div className="row">
                  <div>
                    <div style={{ fontWeight: 800 }}>{it.name}</div>
                    <div className="muted">₹ {it.price} × {it.qty}</div>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <button className="btn" onClick={() => onDec(it.itemId)}>-</button>
                    <div style={{ minWidth: 24, textAlign: "center", fontWeight: 800 }}>{it.qty}</div>
                    <button className="btn" onClick={() => onInc(it.itemId)}>+</button>
                  </div>
                </div>

                <div className="hr" />
                <input
                  className="input"
                  placeholder="Note (e.g., less spicy, no onion)"
                  value={it.note || ""}
                  onChange={(e) => onNote(it.itemId, e.target.value)}
                />
              </div>
            ))}

            <div className="row">
              <div style={{ fontWeight: 900 }}>Total: ₹ {total}</div>
              <button className="btn btnSolid" disabled={submitting} onClick={onSubmit}>
                {submitting ? "Placing..." : "✅ Place Order"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}