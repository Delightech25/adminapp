const db = require("../config/db");
const service = require("./tasks.service");

/* ================= GET TASKS ================= */
const getTasks = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        t.*,
        COUNT(tw.worker_id) AS worker_count
      FROM tasks t
      LEFT JOIN task_workers tw ON t.task_id = tw.task_id
      GROUP BY t.task_id
      ORDER BY t.created_at DESC
    `);

    res.json({ success: true, data: result.rows });

  } catch (err) {
    console.error("GET TASKS ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= CREATE TASK ================= */
const createTask = async (req, res) => {
  const {
    title,
    description,
    priority,
    status,
    scheduled_datetime,
    location_id,
    assigned_to_emp_id,
  } = req.body;

  const priorityMap = {
    Low: 1,
    Medium: 2,
    High: 3,
  };

  try {
    const result = await db.query(
      `
      INSERT INTO tasks
      (title, description, priority, status, scheduled_datetime, location_id, assigned_to_emp_id, created_by_emp_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *
      `,
      [
        title,
        description || title,
        priorityMap[priority] || 1,
        status || "Pending",
        scheduled_datetime,
        location_id,
        assigned_to_emp_id,
        "EMP001",
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (err) {
    console.error("CREATE TASK ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= UPDATE TASK ================= */
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, priority, status, scheduled_datetime } = req.body;

  const priorityMap = {
    Low: 1,
    Medium: 2,
    High: 3,
  };

  try {
    await db.query(
      `
      UPDATE tasks
      SET title=$1,
          priority=$2,
          status=$3,
          scheduled_datetime=$4
      WHERE task_id=$5
      `,
      [
        title,
        priorityMap[priority] || priority,
        status,
        scheduled_datetime,
        id,
      ]
    );

    res.json({ success: true });
  } catch (err) {
    console.error("UPDATE TASK ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= DELETE TASK ================= */
const deleteTask = async (req, res) => {
  try {
    await db.query(
      `DELETE FROM tasks WHERE task_id=$1`,
      [req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE TASK ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= TASK SUMMARY ================= */
const getTaskSummary = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        task_id,
        title,
        priority,
        status,
        created_at,
        scheduled_datetime,
        location_id,
        assigned_to_emp_id
      FROM tasks
      ORDER BY created_at DESC
    `);

    const stats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
    };

    result.rows.forEach((t) => {
      stats.total++;
      if (t.status === "Pending") stats.pending++;
      if (t.status === "In_Progress") stats.inProgress++;
      if (t.status === "Completed") stats.completed++;
    });

    res.json({
      success: true,
      stats,
      tasks: result.rows,
    });
  } catch (err) {
    console.error("TASK SUMMARY ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= UPDATE TASK STATUS ================= */
const updateTaskStatus = async (req, res) => {
  try {
    const taskId = req.params.id;
    const { status } = req.body;

    const updatedTask = await service.updateTaskStatus(taskId, status);

    res.json({
      success: true,
      data: updatedTask,
    });

  } catch (err) {
    console.error("UPDATE STATUS ERROR:", err.message);

    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
};

/* ================= GET TASKS BY WORKER ================= */
const getTasksByWorker = async (req, res) => {
  try {
    const workerId = req.params.emp_id;

    const result = await db.query(
      `
      SELECT *
      FROM tasks
      WHERE assigned_to_emp_id = $1
      ORDER BY created_at DESC
      `,
      [workerId]
    );

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (err) {
    console.error("WORKER TASK ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= ASSIGN WORKERS ================= */
const assignWorkers = async (req, res) => {
  const { task_id, worker_ids } = req.body;

  try {
    await db.query(
      "DELETE FROM task_workers WHERE task_id = $1",
      [task_id]
    );

    for (let workerId of worker_ids) {
      await db.query(
        "INSERT INTO task_workers (task_id, worker_id) VALUES ($1, $2)",
        [task_id, workerId]
      );
    }

    res.json({ success: true });

  } catch (err) {
    console.error("ASSIGN WORKERS ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= GET ALL WORKERS ================= */
const getWorkers = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT emp_id, username FROM users WHERE role = 'worker'"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ================= GET TASK WORKERS (NEW) ================= */
const getTaskWorkers = async (req, res) => {
  try {
    const taskId = req.params.id;

    const result = await db.query(
      `
      SELECT u.emp_id, u.username
      FROM task_workers tw
      JOIN users u ON tw.worker_id = u.emp_id
      WHERE tw.task_id = $1
      `,
      [taskId]
    );

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (err) {
    console.error("GET TASK WORKERS ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};
const getTaskDetails = async (req, res) => {
  try {
    const taskId = req.params.id;

    const task = await db.query(
      "SELECT * FROM tasks WHERE task_id = $1",
      [taskId]
    );

    const workers = await db.query(
      `SELECT u.emp_id, u.username, tw.status
       FROM task_workers tw
       JOIN users u ON tw.worker_id = u.emp_id
       WHERE tw.task_id = $1`,
      [taskId]
    );

    const checklist = await db.query(
      "SELECT item FROM task_checklist WHERE task_id = $1",
      [taskId]
    );

    const gps = await db.query(
      "SELECT lat, lng FROM task_location WHERE task_id = $1",
      [taskId]
    );

    res.json({
      success: true,
      data: {
        task: task.rows[0],
        workers: workers.rows,
        checklist: checklist.rows,
        gps: gps.rows[0] || null,
      },
    });

  } catch (err) {
    console.error("TASK DETAILS ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ================= EXPORTS ================= */
module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskSummary,
  updateTaskStatus,
  getTasksByWorker,
  assignWorkers,
  getWorkers,
  getTaskWorkers, // ✅ added
  getTaskDetails, // ✅ added
};