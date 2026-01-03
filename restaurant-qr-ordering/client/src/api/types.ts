export type MenuItem = {
  _id: string;
  name: string;
  category: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  imageUrl?: string;
};

export type CartItem = {
  itemId: string;
  name: string;
  price: number;
  qty: number;
  note?: string;
};

export type Order = {
  _id: string;
  tableNo: number;
  status: "PLACED" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  items: Array<{
    itemId: string;
    nameSnapshot: string;
    priceSnapshot: number;
    qty: number;
    note?: string;
  }>;
  orderNote?: string;
  createdAt: string;
};