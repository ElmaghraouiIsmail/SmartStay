import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./services/api";
import type { Room, Reservation, Notification } from "./services/types";

type Page = "home" | "rooms" | "reservations" | "notifications";

const money = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "MAD",
    maximumFractionDigits: 0
  }).format(amount);

function App() {
  const [page, setPage] = useState<Page>("home");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [email, setEmail] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRooms = useCallback(async () => {
    setLoadingRooms(true);
    try {
      setRooms(await api.getRooms());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load rooms.");
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  const loadReservations = useCallback(async () => {
    if (!email.trim()) {
      setError("Please enter your email address first.");
      return;
    }

    setLoadingReservations(true);
    setError("");

    try {
      setReservations(await api.getReservations(email.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load reservations.");
    } finally {
      setLoadingReservations(false);
    }
  }, [email]);

  const loadNotifications = useCallback(async () => {
    if (!email.trim()) {
      setError("Please enter your email address first.");
      return;
    }

    setLoadingNotifications(true);
    setError("");

    try {
      setNotifications(await api.getNotifications(email.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load notifications.");
    } finally {
      setLoadingNotifications(false);
    }
  }, [email]);

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  const filteredRooms = useMemo(
    () => filter === "ALL"
      ? rooms
      : rooms.filter(room => room.type.toUpperCase() === filter),
    [rooms, filter]
  );

  const unreadCount = notifications.filter(item => !item.read).length;

  const showPage = (next: Page) => {
    setPage(next);
    setError("");
    setSuccess("");

    if (next === "reservations") void loadReservations();
    if (next === "notifications") void loadNotifications();
  };

  const openBooking = (room: Room) => {
    setSelectedRoom(room);
    setGuestEmail(email);
    setCheckIn("");
    setCheckOut("");
    setGuestName("");
    setError("");
    setSuccess("");
  };

  const closeBooking = () => {
    setSelectedRoom(null);
    setError("");
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const difference =
      new Date(checkOut).getTime() - new Date(checkIn).getTime();
    return Math.max(0, Math.round(difference / 86400000));
  };

  const submitBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRoom) return;

    if (checkIn >= checkOut) {
      setError("Check-out must be after check-in.");
      return;
    }

    if (checkIn < new Date().toISOString().slice(0, 10)) {
      setError("Check-in cannot be in the past.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const reservation = await api.createReservation({
        roomId: selectedRoom.id,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        checkInDate: checkIn,
        checkOutDate: checkOut
      });

      setEmail(guestEmail.trim());
      setSelectedRoom(null);
      setSuccess(`Reservation #${reservation.id} confirmed successfully!`);
      setPage("reservations");
      setReservations(await api.getReservations(guestEmail.trim()));
      await loadRooms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const cancelReservation = async (id: number) => {
    if (!window.confirm(`Cancel reservation #${id}?`)) return;

    setError("");
    setSuccess("");

    try {
      await api.cancelReservation(id);
      setSuccess(`Reservation #${id} cancelled.`);
      await loadReservations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cancellation failed.");
    }
  };

  const navItems: { id: Page; label: string; icon: string }[] = [
    { id: "home", label: "Overview", icon: "⌂" },
    { id: "rooms", label: "Explore rooms", icon: "▤" },
    { id: "reservations", label: "My reservations", icon: "▣" },
    { id: "notifications", label: "Notifications", icon: "♧" }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="logo" href="#" onClick={() => showPage("home")}>
          <span className="logo-icon">S</span>
          <span>smart<span className="logo-light">stay</span></span>
        </a>

        <div className="side-label">MENU</div>
        <nav className="side-nav">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-link ${page === item.id ? "active" : ""}`}
              onClick={() => showPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.id === "notifications" && unreadCount > 0 && (
                <span className="nav-count">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">✦</span>
            <strong>Make yourself at home.</strong>
            <p>Your next comfortable stay is just a few clicks away.</p>
            <button onClick={() => showPage("rooms")}>Explore rooms →</button>
          </div>
          <div className="sidebar-footer">SMARTSTAY · HOTEL EXPERIENCE</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">SmartStay <span>/</span> {navItems.find(item => item.id === page)?.label}</div>
          <div className="topbar-right">
            <span className="online-dot"></span>
            <span className="service-label">Services connected</span>
            <div className="avatar">G</div>
          </div>
        </header>

        <div className="page-content">
          {error && (
            <div className="alert alert-error">
              <span>!</span> {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <span>✓</span> {success}
              <button onClick={() => setSuccess("")}>×</button>
            </div>
          )}

          {page === "home" && (
            <>
              <section className="hero">
                <div className="hero-content">
                  <span className="eyebrow">A BETTER WAY TO STAY</span>
                  <h1>Find your place.<br /><em>Feel at home.</em></h1>
                  <p>Thoughtfully selected rooms, effortless reservations, and a stay worth remembering.</p>
                  <button className="primary-button" onClick={() => showPage("rooms")}>
                    Discover our rooms <span>→</span>
                  </button>
                </div>
                <div className="hero-decoration">
                  <div className="hero-circle"></div>
                  <div className="hero-caption">YOUR COMFORT<br />IS OUR PRIORITY</div>
                </div>
                <div className="hero-number">01 <span>/ 03</span></div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">▤</span>
                  <div><strong>{rooms.length}</strong><span>Available rooms</span></div>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">▣</span>
                  <div><strong>Easy</strong><span>Online reservations</span></div>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">✧</span>
                  <div><strong>Instant</strong><span>Booking notifications</span></div>
                </div>
              </section>

              <section className="section-block">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">HANDPICKED FOR YOU</span>
                    <h2>Explore our rooms</h2>
                  </div>
                  <button className="text-button" onClick={() => showPage("rooms")}>View all rooms →</button>
                </div>
                <RoomGrid
                  rooms={rooms.slice(0, 3)}
                  loading={loadingRooms}
                  onBook={openBooking}
                />
              </section>
            </>
          )}

          {page === "rooms" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">FIND YOUR COMFORT</span>
                <h1>Explore our rooms</h1>
                <p>Choose the space that makes your stay special.</p>
              </div>

              <div className="filter-row">
                {["ALL", ...Array.from(new Set(rooms.map(room => room.type.toUpperCase())))].map(type => (
                  <button
                    key={type}
                    className={`filter-chip ${filter === type ? "selected" : ""}`}
                    onClick={() => setFilter(type)}
                  >
                    {type === "ALL" ? "All rooms" : type}
                  </button>
                ))}
                <button className="refresh-button" onClick={() => void loadRooms()}>↻ Refresh</button>
              </div>

              <RoomGrid rooms={filteredRooms} loading={loadingRooms} onBook={openBooking} />
            </>
          )}

          {page === "reservations" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">YOUR STAYS</span>
                <h1>My reservations</h1>
                <p>Manage your bookings and keep track of your upcoming stays.</p>
              </div>

              <div className="email-panel">
                <div>
                  <strong>Find your reservations</strong>
                  <p>Enter the email address used when booking.</p>
                </div>
                <form onSubmit={event => { event.preventDefault(); void loadReservations(); }}>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                  />
                  <button className="primary-button small-button" type="submit">Search</button>
                </form>
              </div>

              {loadingReservations ? (
                <div className="empty-state">Loading your reservations...</div>
              ) : reservations.length === 0 ? (
                <div className="empty-state">
                  <span>▣</span>
                  <h3>No reservations found</h3>
                  <p>Enter your booking email or explore our rooms to make a reservation.</p>
                  <button className="primary-button" onClick={() => showPage("rooms")}>Explore rooms</button>
                </div>
              ) : (
                <div className="reservation-list">
                  {reservations.map(reservation => (
                    <article className="reservation-card" key={reservation.id}>
                      <div className="reservation-symbol">S</div>
                      <div className="reservation-main">
                        <span className="reservation-ref">RESERVATION #{reservation.id}</span>
                        <h3>{reservation.guestName}</h3>
                        <p>{reservation.checkInDate} <span>→</span> {reservation.checkOutDate}</p>
                        <span className="reservation-email">{reservation.guestEmail}</span>
                      </div>
                      <div className="reservation-right">
                        <span className={`status-pill ${reservation.status.toLowerCase()}`}>{reservation.status}</span>
                        <strong>{money(reservation.totalPrice)}</strong>
                        {reservation.status === "CONFIRMED" && (
                          <button className="cancel-button" onClick={() => void cancelReservation(reservation.id)}>Cancel booking</button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {page === "notifications" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">STAY INFORMED</span>
                <h1>Notifications</h1>
                <p>Updates and confirmations related to your reservations.</p>
              </div>

              <div className="email-panel">
                <div>
                  <strong>Your notification inbox</strong>
                  <p>Use the email address associated with your bookings.</p>
                </div>
                <form onSubmit={event => { event.preventDefault(); void loadNotifications(); }}>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                  />
                  <button className="primary-button small-button" type="submit">Load</button>
                </form>
              </div>

              {loadingNotifications ? (
                <div className="empty-state">Loading notifications...</div>
              ) : notifications.length === 0 ? (
                <div className="empty-state">
                  <span>♧</span>
                  <h3>You're all caught up</h3>
                  <p>Your booking confirmations and updates will appear here.</p>
                </div>
              ) : (
                <div className="notification-list">
                  {notifications.map(notification => (
                    <article className="notification-card" key={notification.id}>
                      <div className={`notification-symbol ${notification.type === "BOOKING_CANCELLED" ? "cancelled" : ""}`}>
                        {notification.type === "BOOKING_CANCELLED" ? "×" : "✓"}
                      </div>
                      <div className="notification-main">
                        <strong>{notification.type === "BOOKING_CANCELLED" ? "Booking cancelled" : "Booking confirmed"}</strong>
                        <p>{notification.message}</p>
                        <span>Reservation #{notification.reservationId}</span>
                      </div>
                      <time>{notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ""}</time>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <footer className="main-footer">
          <span>© 2026 SmartStay. All rights reserved.</span>
          <span>Designed for a better stay <span className="footer-star">✦</span></span>
        </footer>
      </main>

      {selectedRoom && (
        <div className="modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) closeBooking();
        }}>
          <div className="booking-modal">
            <button className="modal-close" onClick={closeBooking}>×</button>
            <span className="eyebrow">MAKE IT YOURS</span>
            <h2>Reserve your room</h2>
            <p className="modal-subtitle">Complete your details to confirm your stay.</p>

            <div className="selected-room">
              <div className="selected-room-icon">S</div>
              <div>
                <strong>{selectedRoom.type} · Room {selectedRoom.roomNumber}</strong>
                <span>{selectedRoom.capacity} guests maximum</span>
              </div>
              <strong>{money(selectedRoom.pricePerNight)}<small> / night</small></strong>
            </div>

            <form className="booking-form" onSubmit={submitBooking}>
              <label>Guest name
                <input required value={guestName} onChange={event => setGuestName(event.target.value)} placeholder="Your full name" />
              </label>
              <label>Email address
                <input required type="email" value={guestEmail} onChange={event => setGuestEmail(event.target.value)} placeholder="you@example.com" />
              </label>
              <div className="date-fields">
                <label>Check-in
                  <input required type="date" min={new Date().toISOString().slice(0, 10)} value={checkIn} onChange={event => setCheckIn(event.target.value)} />
                </label>
                <label>Check-out
                  <input required type="date" min={checkIn || new Date().toISOString().slice(0, 10)} value={checkOut} onChange={event => setCheckOut(event.target.value)} />
                </label>
              </div>
              <div className="booking-total">
                <span>{calculateNights()} nights × {money(selectedRoom.pricePerNight)}</span>
                <strong>{money(calculateNights() * selectedRoom.pricePerNight)}</strong>
              </div>
              <button className="primary-button confirm-button" disabled={submitting || calculateNights() < 1}>
                {submitting ? "Confirming..." : "Confirm reservation →"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function RoomGrid({
  rooms,
  loading,
  onBook
}: {
  rooms: Room[];
  loading: boolean;
  onBook: (room: Room) => void;
}) {
  if (loading) return <div className="empty-state">Discovering available rooms...</div>;

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <span>▤</span>
        <h3>No rooms available</h3>
        <p>There are no active rooms matching your selection.</p>
      </div>
    );
  }

  return (
    <div className="room-grid">
      {rooms.map((room, index) => (
        <article className="room-card" key={room.id}>
          <div className={`room-visual room-visual-${index % 3}`}>
            <span className="room-category">{room.type}</span>
            <div className="room-illustration">
              <span>✧</span>
              <div className="illustration-window"></div>
              <div className="illustration-bed"><i></i></div>
            </div>
            <span className="room-number">ROOM {room.roomNumber}</span>
          </div>
          <div className="room-info">
            <div className="room-title-row">
              <h3>{room.type} Room</h3>
              <span className="room-capacity">♙ {room.capacity}</span>
            </div>
            <p>{room.description || "A welcoming space designed for your comfort."}</p>
            <div className="room-card-footer">
              <div className="room-price">{money(room.pricePerNight)}<span> / night</span></div>
              <button className="book-button" onClick={() => onBook(room)}>Book now →</button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default App;