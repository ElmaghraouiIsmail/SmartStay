export interface Room {
  id: number;
  roomNumber: string;
  type: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  active: boolean;
}

export type ReservationStatus = "CONFIRMED" | "CANCELLED";

export interface Reservation {
  id: number;
  roomId: number;
  guestName: string;
  guestEmail: string;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: ReservationStatus;
  createdAt: string;
}

export type NotificationType =
  | "BOOKING_CONFIRMED"
  | "BOOKING_CANCELLED";

export interface Notification {
  id: number;
  reservationId: number;
  guestEmail: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  read: boolean;
}

export interface CreateReservationRequest {
  roomId: number;
  guestName: string;
  guestEmail: string;
  checkInDate: string;
  checkOutDate: string;
}

export type UserRole = "CUSTOMER" | "ADMIN";

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}