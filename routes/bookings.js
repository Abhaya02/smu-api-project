const express = require("express");
const router = express.Router();
const store = require("../data/store");
const auth = require("../middleware/auth");
const requireAuth = auth.requireAuth;





function getEvent(eventId) {
  return store.events.find(e => e.id === Number(eventId));
}

router.post("/", requireAuth, (req, res) => {
  // Manual JSON parse fallback (handles clients that send charset=UTF-8)
  if (typeof req.body === "string") {
    try { req.body = JSON.parse(req.body); } catch (e) {}
  }

  const { eventId, userEmail } = req.body || {};

  if (!eventId || !userEmail) {
    return res.status(400).json({ error: "eventId and userEmail are required" });
  }

  const event = getEvent(eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

// Prevent duplicate active bookings for same user + event
const existing = store.bookings.find(
  b =>
    b.eventId === event.id &&
    b.userEmail === userEmail &&
    (b.status === "confirmed" || b.status === "waitlist")
);

if (existing) {
  return res.status(409).json({
    error: "User already has a booking for this event",
    existing
  });
}


  const hasSeat = event.booked < event.capacity;

  const booking = {
    id: store.nextBookingId++,
    eventId: event.id,
    userEmail,
    status: hasSeat ? "confirmed" : "waitlist",
    createdAt: new Date().toISOString()
  };

  store.bookings.push(booking);
  if (hasSeat) event.booked += 1;

  res.status(201).json({
    message: hasSeat ? "Booking confirmed" : "Added to waitlist",
    booking
  });
});

// POST /bookings/:id/cancel  (cancel + promote)
router.post("/:id/cancel", requireAuth, (req, res) => {

  const bookingId = Number(req.params.id);
  const booking = store.bookings.find(b => b.id === bookingId);

  if (!booking) return res.status(404).json({ error: "Booking not found" });
  if (booking.status === "cancelled") return res.status(409).json({ error: "Already cancelled" });

  const event = getEvent(booking.eventId);
  if (!event) return res.status(500).json({ error: "Event missing for booking" });

  const wasConfirmed = booking.status === "confirmed";
  booking.status = "cancelled";
  booking.cancelledAt = new Date().toISOString();

  let promoted = null;

  if (wasConfirmed) {
    event.booked = Math.max(0, event.booked - 1);

    const nextWait = store.bookings.find(b => b.eventId === event.id && b.status === "waitlist");
    if (nextWait) {
      nextWait.status = "confirmed";
      nextWait.promotedAt = new Date().toISOString();
      event.booked += 1;
      promoted = nextWait;
    }
  }

  res.json({ message: "Cancelled", cancelled: booking, promoted });
});

// GET /bookings
router.get("/", (req, res) => {
  res.json(store.bookings);
});

module.exports = router;
