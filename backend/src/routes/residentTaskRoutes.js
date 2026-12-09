const express = require("express");
const router = express.Router();

const {
  createResidentTask,
  getResidentTasks,
  updateResidentTask,
} = require("../controllers/residentTaskController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/", authMiddleware, roleMiddleware("Resident"), createResidentTask);
router.get(
  "/",
  authMiddleware,
  roleMiddleware("Resident", "Manager"),
  getResidentTasks,
);
router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("Manager"),
  updateResidentTask,
);

module.exports = router;
