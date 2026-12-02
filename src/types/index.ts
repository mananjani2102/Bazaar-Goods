export type UserRole = 'USER' | 'ADMIN';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'RETURN_REQUESTED'
  | 'RETURNED'
  | 'RETURN_REJECTED';

export type PaymentMethod = 'COD';

export type RevenueEntryType = 'SALE' | 'REFUND';

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemSnapshot {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  changedBy: string;
  role: UserRole;
  note?: string;
  changedAt: string;
}

export interface SerializedProduct {
  id: string;
  sourceId?: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedOrderUser {
  id: string;
  name: string;
  email: string;
}

export interface SerializedOrder {
  id: string;
  orderNumber: string;
  user: string | SerializedOrderUser;
  items: OrderItemSnapshot[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedReviewUser {
  id: string;
  name: string;
  image?: string;
}

export interface SerializedReview {
  id: string;
  product: string;
  user: string | SerializedReviewUser;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock?: number;
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
  fieldErrors?: Record<string, string[]>;
}
