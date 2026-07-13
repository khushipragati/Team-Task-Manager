const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify the JWT from the Authorization header and attach the user to req
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user without the password field
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User no longer exists" });
      }

      next();
    } catch (err) {
      return res.status(401).json({ message: "Token invalid or expired" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized — no token provided" });
  }
};

// Gate certain routes to reviewers only (e.g., exporting all evaluations)
const reviewerOnly = (req, res, next) => {
  if (req.user && req.user.role === "reviewer") {
    next();
  } else {
    res.status(403).json({ message: "Access restricted to reviewers" });
  }
};

module.exports = { protect, reviewerOnly };
