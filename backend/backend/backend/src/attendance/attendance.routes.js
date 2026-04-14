const express = require("express");
const router = express.Router();

const {
  getAttendance,
  uploadCheckInPhoto,
  uploadCheckOutPhoto,
} = require("./attendance.controller");

router.get("/", getAttendance);

// 📸 Photo upload routes
router.post("/:id/check-in-photo", uploadCheckInPhoto);
router.post("/:id/check-out-photo", uploadCheckOutPhoto);

module.exports = router;
