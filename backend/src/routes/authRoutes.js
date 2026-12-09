const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  getCurrentUser,
  getVolunteers,
  getUsers,
  updateUserRole,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const projectOwnerMiddleware = require("../middleware/projectOwnerMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);

// Require a signed-in user to access their account details.
router.get("/me", authMiddleware, getCurrentUser);
router.get("/users", authMiddleware, projectOwnerMiddleware, getUsers);
router.patch(
  "/users/:userId/role",
  authMiddleware,
  projectOwnerMiddleware,
  updateUserRole,
);

// Only managers can view the volunteer list.
router.get("/volunteers", authMiddleware, roleMiddleware("Manager"), getVolunteers);

module.exports = router;