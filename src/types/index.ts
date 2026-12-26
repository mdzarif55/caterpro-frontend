export type UserRole = "admin" | "manager" | "customer";
export type AccountStatus = "active" | "inactive" | "suspended";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";
export type TransactionStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";
export type FoodCategory = "Appetizer" | "Main Course" | "Dessert" | "Beverage";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  phone?: string;
  address?: string;
  accountStatus: AccountStatus;
  businessName?: string;
  businessDescription?: string;
  businessLogo?: string;
  businessAddress?: string;
  createdAt?: string;
  packageCount?: number;
  bookingCount?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  packageCount?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  image?: string;
  description: string;
  foodCategory: FoodCategory;
}

export interface CateringPackage {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  managerId: string;
  manager: {
    id: string;
    name: string;
    image?: string;
    businessName: string;
    businessDescription?: string;
    businessAddress?: string;
    phone?: string;
  };
  image: string;
  gallery?: string[];
  pricePerPerson: number;
  minimumGuests: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  isFeatured: boolean;
  isPublished: boolean;
  isArchived?: boolean;
  createdAt: string;
  reviews?: Review[];
}

export interface StatusHistoryEntry {
  status: BookingStatus;
  updatedAt: string;
  updatedBy: string;
  note?: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  packageId: string;
  packageSnapshot: {
    name: string;
    description: string;
    image: string;
    categoryName: string;
    pricePerPerson: number;
    minimumGuests: number;
    menuItems: MenuItem[];
    managerName: string;
    businessName?: string;
  };
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions?: string;
  pricePerPerson: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  statusHistory: StatusHistoryEntry[];
  paidTransactionId?: string;
  createdAt: string;
  transactions?: Transaction[];
  review?: Review | null;
}

export interface Transaction {
  id: string;
  transactionId: string;
  bookingId: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  managerId: string;
  amount: number;
  currency: string;
  paymentMethod?: string;
  status: TransactionStatus;
  verificationStatus: "unverified" | "verified" | "failed";
  valId?: string;
  bankTranId?: string;
  verifiedAt?: string;
  createdAt: string;
  booking?: Booking | null;
}

export interface Review {
  id: string;
  customerId: string;
  customerName: string;
  customerImage?: string;
  managerId: string;
  packageId: string;
  packageName: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "booking" | "payment" | "event" | "system";
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}
