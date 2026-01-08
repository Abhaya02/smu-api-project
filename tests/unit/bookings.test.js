const request = require("supertest");
const app = require("../../server");
const resetStore = require("../helpers/resetStore");

// CHANGE THESE 2 LINES once you confirm your auth middleware:
const AUTH_HEADER = "Authorization";
const AUTH_VALUE = "Bearer student-token";

function auth(req) {
  return req.set(AUTH_HEADER, AUTH_VALUE);
}

describe("Bookings critical logic", () => {
  beforeEach(() => {
    resetStore();
  });

  test("POST /bookings returns 400 if eventId or userEmail missing", async () => {
    const res = await auth(request(app).post("/bookings")).send({ eventId: 1 });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("POST /bookings creates confirmed booking when capacity available", async () => {
    const res = await auth(request(app).post("/bookings")).send({
      eventId: 1,
      userEmail: "a@test.com"
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.booking.status).toBe("confirmed");
    expect(res.body.booking.eventId).toBe(1);
  });

  test("POST /bookings creates waitlist booking when capacity full", async () => {
    // First booking takes the only seat (capacity=1)
    await auth(request(app).post("/bookings")).send({
      eventId: 1,
      userEmail: "a@test.com"
    });

    // Second booking should be waitlisted
    const res2 = await auth(request(app).post("/bookings")).send({
      eventId: 1,
      userEmail: "b@test.com"
    });

    expect(res2.statusCode).toBe(201);
    expect(res2.body.booking.status).toBe("waitlist");
  });

  test("POST /bookings prevents duplicate active booking (409)", async () => {
    await auth(request(app).post("/bookings")).send({
      eventId: 1,
      userEmail: "dup@test.com"
    });

    const dup = await auth(request(app).post("/bookings")).send({
      eventId: 1,
      userEmail: "dup@test.com"
    });

    expect(dup.statusCode).toBe(409);
    expect(dup.body).toHaveProperty("error");
    expect(dup.body.error).toMatch(/already has a booking/i);
  });

  test("Cancelling a confirmed booking promotes the next waitlist booking", async () => {
    // Seat holder
    const confirmed = await auth(request(app).post("/bookings")).send({
      eventId: 1,
      userEmail: "seat@test.com"
    });
    expect(confirmed.body.booking.status).toBe("confirmed");

    // Waitlist
    const waitlisted = await auth(request(app).post("/bookings")).send({
      eventId: 1,
      userEmail: "wait@test.com"
    });
    expect(waitlisted.body.booking.status).toBe("waitlist");

    // Cancel confirmed booking -> should promote waitlisted
    const cancelRes = await auth(
      request(app).post(`/bookings/${confirmed.body.booking.id}/cancel`)
    ).send({});

    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.body).toHaveProperty("promoted");
    expect(cancelRes.body.promoted.userEmail).toBe("wait@test.com");
    expect(cancelRes.body.promoted.status).toBe("confirmed");
  });
});
