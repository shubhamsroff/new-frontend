export interface User {
  id?: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'CUSTOMER';
  phone?: string;
  address?: string;
  password?: string;
  createdAt?: string;
}

export interface Category {
  id?: number;
  name: string;
}

export interface Product {
  id?: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: Category;
}

export interface CartItem {
  id?: number;
  userId: number;
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id?: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id?: number;
  userId: number;
  amount: number;
  paymentMethod: string;
  transactionId?: string;
  paymentStatus: string;
  orderStatus: string;
  paymentDate?: string;
  deliveryAddress: string;
  contactPhone: string;
  items: OrderItem[];
}
