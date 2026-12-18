export type UserRole = "customer" | "manager" | "admin";

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Cancelled";

export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon?: string;
  packageCount?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: "Appetizer" | "Main Course" | "Dessert" | "Beverage" | "Side Dish";
  image?: string;
}

export interface CateringPackage {
  _id: string;
  managerId: string;
  managerName: string;
  businessName: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isHiddenByAdmin?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  bookingId: string;
  packageId: string;
  packageName: string;
  managerId: string;
  customerId: string;
  customerName: string;
  customerImage?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Booking {
  _id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  managerId: string;
  businessName: string;
  packageId: string;
  packageName: string;
  packageImage: string;
  categoryName: string;
  menuSnapshot: MenuItem[];
  pricePerPerson: number;
  guestCount: number;
  totalAmount: number;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  specialInstructions?: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  isFlagged?: boolean;
  adminNote?: string;
  statusHistory: {
    status: BookingStatus;
    updatedAt: string;
    updatedBy: string;
    note?: string;
  }[];
  transaction?: Transaction | null;
  review?: Review | null;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  bookingId: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  businessName: string;
  amount: number;
  currency: string;
  paymentMethod: "Stripe";
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface UserProfile {
  _id: string;
  id?: string;
  resolvedId?: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  address?: string;
  isActive: boolean;
  businessName?: string;
  businessDescription?: string;
  businessImage?: string;
  managerApproved?: boolean;
  packageCount?: number;
  bookingCount?: number;
  totalRevenue?: number;
  createdAt: string;
}
