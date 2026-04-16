const express = require("express");
const router = express.Router();

const controller = require("./workers.controller");

/* BASIC CRUD */
router.get("/", controller.getWorkers);
router.post("/", controller.createWorker);
router.put("/:id", controller.updateWorker);
router.delete("/:id", controller.deleteWorker);

/* PROFILE & TASKS */
router.get("/profile/:id", controller.getWorkerProfile);
router.get("/:id/tasks", controller.getWorkerTasks);

/* SUPERVISOR ROUTE (IMPORTANT: ABOVE dynamic route) */
router.get("/supervisor/:supervisor_id/workers", controller.getWorkersBySupervisor);

/* LOCATION */
router.post("/location", controller.updateLocation);

/* ⚠️ KEEP THIS LAST */
router.get("/:emp_id", controller.getLocation);

module.exports = router;