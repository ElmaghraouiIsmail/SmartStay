import type {
  Room,
  Reservation,
  Notification,
  CreateReservationRequest,
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  AuthUser
} from "./types";

export const AUTH_TOKEN_KEY = "smartstay_access_token";
export const AUTH_USER_KEY = "smartstay_user";

const API = {
  auth: "http://localhost:8080/api/auth",
  rooms: "http://localhost:8080/api/rooms",
  reservations: "http://localhost:8080/api/reservations",
  notifications: "http://localhost:8080/api/notifications"
};

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  const method = (options.method ?? "GET").toUpperCase();

  const requiresAuthentication =
    url.includes("/api/reservations") ||
    url.includes("/api/notifications") ||
    (url.includes("/api/rooms") && method !== "GET");

  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  // Attach JWT only to protected API requests.
  if (requiresAuthentication) {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  try {
    response = await fetch(url, {
      ...options,
      headers
    });
  } catch {
    throw new Error(
      "Cannot connect to SmartStay services. Please check that all backend services are running."
    );
  }

  if (!response.ok) {
    if (response.status === 401 && requiresAuthentication) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      window.dispatchEvent(new Event("smartstay:unauthorized"));
    }

    let message = `Request failed (${response.status})`;

    try {
      const body = await response.json();
      message =
        body.detail ||
        body.message ||
        body.title ||
        message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  register: (data: RegisterRequest) =>
    request<AuthUser>(`${API.auth}/register`, {
      method: "POST",
      body: JSON.stringify(data)
    }),

  login: (data: LoginRequest) =>
    request<AuthResponse>(`${API.auth}/login`, {
      method: "POST",
      body: JSON.stringify(data)
    }),

  getRooms: () =>
    request<Room[]>(API.rooms),

  getRoom: (id: number) =>
    request<Room>(`${API.rooms}/${id}`),

  getReservations: (email: string) =>
    request<Reservation[]>(
      `${API.reservations}?email=${encodeURIComponent(email)}`
    ),

  createReservation: (data: CreateReservationRequest) =>
    request<Reservation>(API.reservations, {
      method: "POST",
      body: JSON.stringify(data)
    }),

  cancelReservation: (id: number) =>
    request<Reservation>(`${API.reservations}/${id}/cancel`, {
      method: "PATCH"
    }),

  getNotifications: (email: string) =>
    request<Notification[]>(
      `${API.notifications}?email=${encodeURIComponent(email)}`
    )
};