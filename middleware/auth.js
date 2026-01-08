// middleware/auth.js

function requireAuth(req, res, next) {
      
    
  const header = req.headers.authorization;

  // Must be: Authorization: Bearer <token>
  if (!header) {
    return res.status(401).json({ error: "Missing Authorization header" });
  }

  const parts = header.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ error: "Invalid Authorization format. Use: Bearer <token>" });
  }

  const token = parts[1];

  if (token === "staff-token") {
    req.user = { role: "staff" };
    return next();
  }

  if (token === "student-token") {
    req.user = { role: "student" };
    return next();
  }

  return res.status(401).json({ error: "Invalid token" });
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ error: `Forbidden: ${role} only` });
    }
    return next();
  };
}

module.exports = { requireAuth, requireRole };
