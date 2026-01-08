const base = "http://localhost:3001";
const headers = {
  "Authorization": "Bearer student-token",
  "Content-Type": "application/json"
};

async function run() {
  // 01 Debug
  let res = await fetch(`${base}/__debug`);
  console.log("01 Debug:", res.status);

  // 02 List events
  res = await fetch(`${base}/events`);
  console.log("02 List events:", res.status);

  // 03 Create booking
  res = await fetch(`${base}/bookings`, {
    method: "POST",
    headers,
    body: JSON.stringify({ eventId: 1, userEmail: "q2a@test.com" })
  });
  console.log("03 Create booking:", res.status);
  const createJson = await res.json().catch(() => ({}));
  const bookingId = createJson?.booking?.id;
  console.log("   bookingId:", bookingId);

  // 04 Duplicate booking (expect 409)
  res = await fetch(`${base}/bookings`, {
    method: "POST",
    headers,
    body: JSON.stringify({ eventId: 1, userEmail: "q2a@test.com" })
  });
  console.log("04 Duplicate booking:", res.status);

  // 05 Cancel booking (expect 200)
  if (bookingId) {
    res = await fetch(`${base}/bookings/${bookingId}/cancel`, {
      method: "POST",
      headers: { "Authorization": "Bearer student-token" }
    });
    console.log("05 Cancel booking:", res.status);
  } else {
    console.log("05 Cancel booking: skipped (no bookingId)");
  }
}

run().catch(err => {
  console.error("Error running Q2 checks:", err);
  process.exit(1);
});
