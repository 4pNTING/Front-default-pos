export interface PublicZone {
  _id: string;
  name: string;
}

export interface PublicTable {
  _id: string;
  number: string;
  zoneId?: string;
  capacity?: number;
  status: string;
  zone?: PublicZone | null;
}

export type PublicItemType = "food" | "drink" | "other";

export interface PublicCategory {
  _id: string;
  name: string;
  type?: PublicItemType;
  description?: string | null;
  photo?: string | null;
}

export interface PublicMenuOption {
  _id: string;
  menuItemId: string;
  name: string;
  extraPrice: number;
}

export interface PublicMenuItem {
  _id: string;
  name: string;
  description?: string | null;
  photo?: string | null;
  price: number;
  categoryId: string;
  categoryType?: PublicItemType;
  isAvailable: boolean;
  options?: PublicMenuOption[];
}

export interface PublicOrderItem {
  _id: string;
  menuItemId: string;
  menuItemName: string;
  categoryId?: string;
  itemType?: PublicItemType;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status?: string;
  note?: string | null;
  createdAt?: string;
}

export interface PublicOrder {
  _id: string;
  orderNumber: string;
  status: string;
  source?: string;
  note?: string | null;
  subTotal: number;
  discount: number;
  total: number;
  createdAt?: string;
  items: PublicOrderItem[];
}

export interface LoadPublicMenuResponse {
  table: PublicTable;
  categories: PublicCategory[];
  menuItems: PublicMenuItem[];
}

export interface LoadPublicTableOrderResponse {
  table: PublicTable;
  order: PublicOrder | null;
}

export interface CreatePublicOrderResponse {
  isNewOrder: boolean;
  addedItems: PublicOrderItem[];
  order: PublicOrder;
}

export interface QrCartItem {
  cartKey: string;
  menuItem: PublicMenuItem;
  quantity: number;
  selectedOptions: PublicMenuOption[];
  note: string;
  unitPriceWithOptions: number;
}
