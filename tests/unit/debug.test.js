const request = require("supertest");
const app = require("../../server");

test("Debug route works", async () => {
  const res = await request(app).get("/__debug");
  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveProperty("ok", true);
  expect(res.body).toHaveProperty("serverFile");
});
