const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authenticateToken = require("../middleware/auth.middleware");

// GET ALL ALERTS
router.get("/", authenticateToken, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        notification_id,
        title,
        message,
        recipient_role,
        joining_id,
        is_read,
        created_at
      FROM notifications
      ORDER BY created_at DESC
      LIMIT 50
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("ALERT FETCH ERROR:", error);
    res.status(500).json({ message: "Failed to fetch alerts" });
  }
});

// MARK ALERT AS READ
router.put("/read/:id", authenticateToken, async (req, res) => {
  try {
    await db.query(
      `UPDATE notifications SET is_read = TRUE WHERE notification_id = $1`,
      [req.params.id]
    );

    res.json({ message: "Alert marked as read" });
  } catch (error) {
    console.error("MARK READ ERROR:", error);
    res.status(500).json({ message: "Failed to mark alert as read" });
  }
});

// SEND ALERT (Worker → Supervisor)
router.post("/send", authenticateToken, async (req, res) => {
  try {
    const { title, message } = req.body;

    const result = await db.query(
      `INSERT INTO notifications 
       (title, message, recipient_role, is_read, created_at) 
       VALUES ($1, $2, 'SUPERVISOR', FALSE, NOW())
       RETURNING *`,
      [title, message]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error("SEND ALERT ERROR:", error); // 👈 IMPORTANT
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
 