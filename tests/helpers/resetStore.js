const store = require("../../data/store");

function resetStore() {
  // reset counters
  store.nextBookingId = 1;

  // reset data
  store.bookings.length = 0;

  // reset events (make at least 1 predictable event)
  store.events.length = 0;
  store.events.push({
    id: 1,
    title: "Test Event",
    capacity: 1,
    booked: 0
  });
}

module.exports = resetStore;
