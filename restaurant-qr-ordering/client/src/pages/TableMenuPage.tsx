import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet, apiPost } from "../api/http";
import { CartItem, MenuItem } from "../api/types";
import MenuItemCard from "../components/MenuItemCard";
import CartDrawer from "../components/CartDrawer";

function groupByCategory(items: MenuItem[]) {
  const map = new Map<string, MenuItem[]>();
  for (const it of items) {
    const arr = map.get(it.category) || [];
    arr.push(it);
    map.set(it.category, arr);
  }
  return Array.from(map.entries());
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeClientOrderKey() {
  const cryptoObj = typeof crypto !== "undefined" ? crypto : null;
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID();
  if (cryptoObj?.getRandomValues) {
    const bytes = new Uint8Array(16);
    cryptoObj.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function TableMenuPage() {
  const { tableNo } = useParams();
  const table = Number(tableNo || 0);

  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [toast, setToast] = useState<string>("");

  useEffect(() => {
    let alive = true;
    setLoading(true);

    apiGet<{ items: MenuItem[] }>("/api/menu")
      .then((r) => alive && setMenu(r.items))
      .catch(() => alive && setToast("Failed to load menu"))
      .finally(() => alive && setLoading(false));

    return () => { alive = false; };
  }, []);

  const categories = useMemo(() => groupByCategory(menu), [menu]);
  const categoryLinks = useMemo(
    () =>
      categories.map(([cat]) => ({
        name: cat,
        id: `cat-${slugify(cat)}`
      })),
    [categories]
  );

  const count = cart.reduce((s, x) => s + x.qty, 0);
  const total = cart.reduce((s, x) => s + x.price * x.qty, 0);

  function addToCart(item: MenuItem) {
    setCart((prev) => {
      const i = prev.findIndex((x) => x.itemId === item._id);
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], qty: copy[i].qty + 1 };
        return copy;
      }
      return [...prev, { itemId: item._id, name: item.name, price: item.price, qty: 1 }];
    });
    setToast("Added to cart");
    setTimeout(() => setToast(""), 900);
  }

  function inc(id: string) {
    setCart((prev) => prev.map((x) => (x.itemId === id ? { ...x, qty: x.qty + 1 } : x)));
  }

  function dec(id: string) {
    setCart((prev) =>
      prev
        .map((x) => (x.itemId === id ? { ...x, qty: x.qty - 1 } : x))
        .filter((x) => x.qty > 0)
    );
  }

  function note(id: string, n: string) {
    setCart((prev) => prev.map((x) => (x.itemId === id ? { ...x, note: n } : x)));
  }

  function scrollToCategory(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function submitOrder() {
    if (cart.length === 0) return;
    setSubmitting(true);

    const clientOrderKey = makeClientOrderKey(); // prevents duplicates

    try {
      const payload = {
        tableNo: table,
        clientOrderKey,
        items: cart.map((c) => ({ itemId: c.itemId, qty: c.qty, note: c.note || "" }))
      };

      await apiPost<{ orderId: string; status: string }>("/api/orders", payload);

      setCart([]);
      setCartOpen(false);
      setToast("Order placed. Manager received it.");
      setTimeout(() => setToast(""), 1500);
    } catch {
      setToast("Order failed. Please try again.");
      setTimeout(() => setToast(""), 1500);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page">
      <div className="hero">
        <div className="heroText">
          <div className="eyebrow">Table {table || "?"}</div>
          <div className="heroTitle">Gramin family restaurant</div>
          <div className="heroSub">
            Pure veg kitchen. Tap items to add them to your cart and place your order.
          </div>
          <div className="heroMeta">
            <span className="badge badgeSoft">Pure Veg</span>
            <span className="muted">{menu.length} items</span>
          </div>
        </div>
        <div className="heroCard">
          <div className="heroCardTitle">How it works</div>
          <div className="heroCardBody">
            Select items, review your cart, and place the order. The manager receives it instantly.
          </div>
        </div>
      </div>

      {toast ? <div className="toast">{toast}</div> : null}

      {loading ? (
        <div className="card">Loading menu...</div>
      ) : (
        <>
          {categoryLinks.length > 0 ? (
            <div className="categoryNav" role="navigation" aria-label="Menu categories">
              <div className="categoryNavTitle">Jump to section</div>
              <div className="categoryNavList">
                {categoryLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    className="categoryNavBtn"
                    onClick={() => scrollToCategory(link.id)}
                  >
                    {link.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {categories.map(([cat, items]) => (
            <div key={cat} id={`cat-${slugify(cat)}`} className="categoryBlock">
              <div className="categoryHeader">
                <div className="categoryTitle">{cat}</div>
                <div className="categoryCount">{items.length} items</div>
              </div>

              <div className="grid">
                {items.map((it, idx) => (
                  <MenuItemCard key={it._id} item={it} index={idx} onAdd={addToCart} />
                ))}
              </div>
            </div>
          ))}

          <div className="stickyCart">
            <div>
              <div className="stickyTitle">Cart: {count} items</div>
              <div className="muted">Total Rs {total}</div>
            </div>
            <button
              className="btn btnSolid"
              disabled={cart.length === 0}
              onClick={() => setCartOpen(true)}
            >
              Review cart
            </button>
          </div>

          <CartDrawer
            open={cartOpen}
            items={cart}
            onClose={() => setCartOpen(false)}
            onInc={inc}
            onDec={dec}
            onNote={note}
            onSubmit={submitOrder}
            submitting={submitting}
          />
        </>
      )}
    </div>
  );
}
