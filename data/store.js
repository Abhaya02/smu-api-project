const store = {
  events: [
    { id: 1, name: "Cyber Security Workshop", capacity: 2, booked: 0 },
    { id: 2, name: "AI Guest Lecture", capacity: 1, booked: 0 }
  ],

  bookings: [],
  nextBookingId: 1
};

module.exports = store;
