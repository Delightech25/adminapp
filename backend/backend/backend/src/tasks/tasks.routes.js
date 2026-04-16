const express = require("express");
const router = express.Router();

const controller = require("./tasks.controller");

/* TASK ROUTES */
router.get("/", controller.getTasks);
router.post("/", controller.createTask);
router.put("/:id", controller.updateTask);
router.delete("/:id", controller.deleteTask);
router.get("/worker/:emp_id", controller.getTasksByWorker);
router.post("/assign-workers", controller.assignWorkers);
router.get("/:id/workers", controller.getTaskWorkers);
router.get("/summary", controller.getTaskSummary);
router.get("/:id/details", controller.getTaskDetails);

/* UPDATE TASK STATUS (GPS BLOCKED COMPLETION) */
router.put("/:id/status", controller.updateTaskStatus);

/* TASK SUMMARY */
router.get("/summary", controller.getTaskSummary);

module.exports = router;
