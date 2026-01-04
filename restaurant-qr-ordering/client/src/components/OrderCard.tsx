import { Order } from "../api/types";

function statusBadge(status: Order["status"]) {
  const map: Record<string, string> = {
    PLACED: "Placed",
    CONFIRMED: "Confirmed",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled"
  };
  return map[status] || status;
}

export default function OrderCard({
  order,
  onStatus
}: {
  order: Order;
  onStatus: (id: string, status: Order["status"]) => void;
}) {
  const total = order.items.reduce((s, x) => s + x.priceSnapshot * x.qty, 0);

  return (
    <div className="card">
      <div className="row">
        <div>
          <div style={{ fontWeight: 900, fontSize: 16 }}>Table {order.tableNo}</div>
          <div className="muted">
            {new Date(order.createdAt).toLocaleString()}
          </div>
        </div>
        <div className="badge badgeStatus" data-status={order.status}>
          {statusBadge(order.status)}
        </div>
      </div>

      <div className="hr" />

      <div className="small" style={{ marginBottom: 8 }}>Items:</div>
      {order.items.map((it, idx) => (
        <div key={idx} className="row" style={{ marginBottom: 6 }}>
          <div>
            <div style={{ fontWeight: 800 }}>{it.nameSnapshot} x {it.qty}</div>
            {it.note ? <div className="muted">Note: {it.note}</div> : null}
          </div>
          <div className="muted">Rs {it.priceSnapshot * it.qty}</div>
        </div>
      ))}

      <div className="hr" />

      <div className="row">
        <div style={{ fontWeight: 900 }}>Total: Rs {total}</div>
        <div className="row" style={{ gap: 8 }}>
          {order.status !== "CONFIRMED" ? (
            <button className="btn" onClick={() => onStatus(order._id, "CONFIRMED")}>
              Confirm
            </button>
          ) : null}
          {order.status !== "COMPLETED" ? (
            <button className="btn btnSolid" onClick={() => onStatus(order._id, "COMPLETED")}>
              Complete
            </button>
          ) : null}
          {order.status !== "CANCELLED" ? (
            <button className="btn" onClick={() => onStatus(order._id, "CANCELLED")}>
              Cancel
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}