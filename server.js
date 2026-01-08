const express = require("express");
const app = express();

// Parse JSON (including charset) safely by reading as text first
app.use(express.text({
  type: (req) => {
    const ct = req.headers["content-type"] || "";
    return ct.toLowerCase().startsWith("application/json") || ct.toLowerCase().includes("+json");
  }
}));

app.use((req, res, next) => {
  if (typeof req.body === "string" && req.body.length > 0) {
    try {
      req.body = JSON.parse(req.body);
    } catch (e) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }
  next();
});

const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/events");
const bookingRoutes = require("./routes/bookings");

// Debug route (helps prove which server is running)
app.get("/__debug", (req, res) => {
  res.json({
    ok: true,
    cwd: process.cwd(),
    serverFile: __filename,
    time: new Date().toISOString(),
  });
});

// Mount routes
app.use("/auth", authRoutes);
app.use("/events", eventRoutes);
app.use("/bookings", bookingRoutes);

const PORT = process.env.PORT || 3001;

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
