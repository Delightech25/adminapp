module.exports = (req, res, next) => {
  // TEMP mock user
  req.user = {
    emp_id: "EMP001",
    role: "Admin" // change to test access
  };
  next();
};

const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "secret123"); // same as login
    req.user = decoded; // { id, role }
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid token" });
  }
};

module.exports = verifyToken;
// const authorizeRoles = (...allowedRoles) => {
//   return (req, res, next) => {
//     if (!req.user || !allowedRoles.includes(req.user.role)) {
//       return res.status(403).json({
//         message: "Access denied. Insufficient permissions."
//       });
//     }
//     next();
//   };
// };

// module.exports = authorizeRoles;
