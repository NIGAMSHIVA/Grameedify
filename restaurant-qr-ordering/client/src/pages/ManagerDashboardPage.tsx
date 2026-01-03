import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { apiGet, apiPatch } from "../api/http";
import { Order } from "../api/types";
import OrderCard from "../components/OrderCard";

export default function ManagerDashboardPage() {
  const nav = useNavigate();
  const token = localStorage.getItem("manager_token") || "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"ALL" | Order["status"]>("ALL");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) nav("/manager/login");
  }, [token, nav]);

  useEffect(() => {
    let alive = true;

    apiGet<{ orders: Order[] }>("/api/orders", token)
      .then((r) => alive && setOrders(r.orders))
      .catch(() => {
        alive && setMsg("❌ Not authorized / server issue. Please login again.");
      });

    // Real-time updates
    const socket = io("/", {
      auth: { token }
    });

    socket.on("connect", () => setMsg("🟢 Live updates connected"));
    socket.on("disconnect", () => setMsg("🔴 Live updates disconnected"));

    socket.on("order.created", (payload: any) => {
      setOrders((prev) => [
        {
          _id: payload.id,
          tableNo: payload.tableNo,
          status: payload.status,
          items: payload.items,
          orderNote: payload.orderNote,
          createdAt: payload.createdAt
        } as Order,
        ...prev
      ]);
      setMsg("🔔 New order received!");
      setTimeout(() => setMsg(""), 1200);
    });

    socket.on("order.updated", (payload: any) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === payload.id ? { ...o, status: payload.status } : o))
      );
    });

    return () => {
      alive = false;
      socket.close();
    };
  }, [token]);

  const filtered = useMemo(() => {
    if (filter === "ALL") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  async function updateStatus(id: string, status: Order["status"]) {
    try {
      await apiPatch(`/api/orders/${id}/status`, { status }, token);
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    } catch {
      setMsg("❌ Failed to update status");
      setTimeout(() => setMsg(""), 1200);
    }
  }

  function logout() {
    localStorage.removeItem("manager_token");
    nav("/manager/login");
  }

  return (
    <div className="container">
      <div className="row" style={{ marginBottom: 12 }}>
        <div>
          <div className="h1">📥 Incoming Orders (Manager)</div>
          <div className="muted">Orders placed from tables (15 tables setup)</div>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <select
            className="input"
            style={{ width: 180 }}
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
          >
            <option value="ALL">All</option>
            <option value="PLACED">PLACED</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
          <button className="btn" onClick={logout}>Logout</button>
        </div>
      </div>

      {msg ? <div className="card" style={{ marginBottom: 12 }}>{msg}</div> : null}

      {filtered.length === 0 ? (
        <div className="card">No orders right now.</div>
      ) : (
        <div className="grid">
          {filtered.map((o) => (
            <OrderCard key={o._id} order={o} onStatus={updateStatus} />
          ))}
        </div>
      )}
    </div>
  );
}