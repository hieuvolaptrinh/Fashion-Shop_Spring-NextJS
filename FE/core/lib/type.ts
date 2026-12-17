export type ListImages = {
  imageId: string;
  link: string;
};

export type ListTypes = {
  typeId: string;
  typeName: string;
};

export type Product = {
  productId: string;
  productName: string;
  originalPrice: number;
  usageInstructions: string;
  description: string;
  ingredients: string;
  salePrice: number;
  quantity: number;
  manufactureDate: Date;
  listImages: ListImages[];
  listTypes: ListTypes[];
  listCombo?: Combo[];
};
export type Combo = {
  comboId?: number;
  quantityInCombo: number;
  comboPrice: number;
  comboDescription?: string;
};
export type CategoryItem = {
  typeId: number;
  typeName: string;
  imageUrl?: string;
  productCount?: number;
};

export type ProductRequest = {
  productId: number;
  productName: string;
  description: string;
  originalPrice: number;
  usageInstructions?: string;
  ingredients?: string;
  salePrice: number;
  quantity: number;
  manufactureDate?: string;
  listTypes?: number[];
  deletedImageIds?: number[];
  newImageUrls?: string[];
  listCombo?: Combo[];
  deletedComboIds?: number[];
};

export interface ProductFiltersState {
  productName: string;
  minSalePrice: string;
  maxSalePrice: string;
  typeId: number[];
}

// xài cùng được , không thì thôi khỏi kiểu dữ liệu cho khỏe
export enum OrderStatusEnum {
  PENDING = "PENDING",
  SHIPPING = "SHIPPING",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export type OrderDetailProduct = {
  productId: number | string;
  productName: string;
  originalPrice: number;
  salePrice: number;
  listImages?: Array<{ imageId: number | string; link: string }>;
  [key: string]: any;
};

export type OrderDetailResponse = {
  orderDetailId: number;
  product: OrderDetailProduct;
  quantity: number;
  price: number;
};

export const OrderStatusLabels: Record<OrderStatusEnum, string> = {
  [OrderStatusEnum.PENDING]: "Chưa xử lý",
  [OrderStatusEnum.SHIPPING]: "Đang giao",
  [OrderStatusEnum.DELIVERED]: "Đã giao",
  [OrderStatusEnum.CANCELLED]: "Đã hủy",
};

export type OrderResponse = {
  orderId: number;
  createAt: string; // ISO date string
  status: OrderStatusEnum | string;
  totalPrice: number;
  isPay?: boolean;
  isBill?: boolean;
  pay?: boolean;
  bill?: boolean;
  userId: number;
  shippingAddress: string;
  phoneNumber: string;
  items: OrderDetailResponse[];
};

// Aliases for clean semantic usage across feature components
export type Order = OrderResponse;
export type OrderItem = OrderDetailResponse;
export type UserResponse = {
  userId: number;
  isActive?: boolean;
  active?: boolean;
  phoneNumber: string;
  fullName: string;
  roles?: string[];
  oauthProvider?: string | null;
  totalOrders?: number;
  listAddress?: AddressResponse[];
};

export type AdminUserPayload = {
  fullName: string;
  phoneNumber: string;
  password?: string;
  role: "USER" | "ADMIN";
  active: boolean;
};

export type AddressResponse = {
  addressId: number;
  addressName: string;
  districtName: string;
  provinceName: string;
  wardName: string;
  provinceCode?: string;
  wardCode?: string;
};

export type AddressRequest = {
  addressName: string;
  districtName?: string;
  provinceName: string;
  wardName: string;
  provinceCode?: string;
  wardCode?: string;
};

export type JwtTokenPayload = {
  sub: string;
  roles: string[];
  exp: number;
  iat?: number;
  [key: string]: any;
};

export interface CartItem {
  cartDetailId: number;
  quantity: number;
  price: number;
  product: Product;
  combo?: Combo;
}

export interface Province {
  code: string;
  name_with_type: string;
}

export interface ProvinceProps {
  _id: string;
  name: string;
  slug: string;
  type: string;
  name_with_type: string;
  code: string;
  isDeleted: boolean;
}

/**
 * Cấu trúc phản hồi chuẩn từ Backend Spring Boot (FormatRestResponse)
 */
export interface ApiResponse<T = any> {
  statusCode: number;
  error?: string | null;
  message?: string;
  data: T;
}

/**
 * Cấu trúc phân trang chuẩn từ Spring Boot PageResponse
 */
export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last?: boolean;
}

/**
 * Đánh giá & Bình luận sản phẩm (Comments & Reviews)
 */
export interface CommentResponse {
  commentId: number;
  userId: number;
  userName: string;
  productId: number;
  productName: string;
  orderDetailId?: number;
  isPurchased?: boolean;
  purchased?: boolean;
  content: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentRequest {
  productId: number;
  content: string;
  rating: number;
  orderDetailId?: number;
  userId?: number;
}

/**
 * Kiểu dữ liệu AI Chatbot (Gemini Assistant)
 */
export interface ChatHistoryItem {
  role: "user" | "model";
  text: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  products?: Product[];
  timestamp: string;
}

export interface ChatResponseData {
  reply: string;
  products?: Product[];
}



