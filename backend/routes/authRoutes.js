const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Public Google OAuth exchange endpoint
router.post("/google", authController.googleAuth);

// Protected endpoint to fetch current user profile
router.get("/me", protect, authController.getMe);

// Protected endpoint to delete current user and cascade delete problems
router.delete("/me", protect, authController.deleteMe);

module.exports = router;
