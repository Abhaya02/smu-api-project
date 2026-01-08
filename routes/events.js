const express = require("express");
const router = express.Router();
const store = require("../data/store");
const { requireAuth, requireRole } = require("../middleware/auth");


// GET /events
router.get("/", (req, res) => {
  res.json(store.events);
});

// POST /events  (create event)
router.post("/", requireAuth, requireRole("staff"), (req, res) => {

  const { name, capacity } = req.body;

  if (!name || !Number.isInteger(capacity) || capacity <= 0) {
    return res.status(400).json({ error: "name and capacity (positive integer) required" });
  }

  const newId = store.events.length ? Math.max(...store.events.map(e => e.id)) + 1 : 1;

  const newEvent = { id: newId, name, capacity, booked: 0 };
  store.events.push(newEvent);

  res.status(201).json(newEvent);
});

module.exports = router;
