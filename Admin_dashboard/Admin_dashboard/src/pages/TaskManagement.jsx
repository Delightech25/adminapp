// -------------------------------------------
// TASK MANAGEMENT – ADVANCED ADMIN VERSION
// MULTI-WORKER + LOCATION + MAP (MEDIUM + FULLSCREEN)
// -------------------------------------------

import React, { useState, useEffect } from "react";
import api from "../api/api"; // Assume an API module exists for data fetching  
import {
  Box,
  Card,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MapIcon from "@mui/icons-material/Map";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// DEMO TASKS WITH MULTI-WORKER + LOCATION + GPS
// const initialTasks = [
//   {
//     id: "TASK-101",
//     title: "Daily Cleaning - Lobby",
//     assignedTo: [
//       {
//         name: "Ravi Kumar",
//         status: "In Progress",
//         remarks: "",
//         evidence: [],
//       },
//       {
//         name: "Manoj Singh",
//         status: "Pending",
//         remarks: "",
//         evidence: [],
//       },
//     ],
//     colo: "COLO A",
//     hall: "Hall 1",
//     zone: "Zone 3",
//     priority: "High",
//     status: "In Progress",
//     dueDate: "2025-12-05",
//     recurring: "Daily",
//     checklist: [
//       "Sweep the lobby",
//       "Mop the floor",
//       "Clean door handles",
//       "Dust furniture",
//     ],
//     gpsLocation: { lat: "17.4123", lng: "78.4512" },
//   },
//   {
//     id: "TASK-102",
//     title: "Garbage Collection - Floor 2",
//     assignedTo: [
//       {
//         name: "Anita Sharma",
//         status: "Pending",
//         remarks: "",
//         evidence: [],
//       },
//     ],
//     colo: "COLO B",
//     hall: "Hall 3",
//     zone: "",
//     priority: "Medium",
//     status: "Pending",
//     dueDate: "2025-12-06",
//     recurring: "None",
//     checklist: ["Collect waste bins", "Replace liners", "Sanitize bin area"],
//     gpsLocation: null,
//   },
// ];

export default function TaskManagement() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
  api
    .get("/api/tasks")
    .then((res) => {
      const mapped = res.data.data.map((t) => ({
        id: t.task_id,
        title: t.title,
        description: t.description,
        priority:
          t.priority === 3 ? "High" : t.priority === 2 ? "Medium" : "Low",
        status:
          t.status === "In_Progress" ? "In Progress" : t.status,
        dueDate: t.scheduled_datetime
          ? t.scheduled_datetime.split("T")[0]
          : "",
        colo: `Location ${t.location_id}`,
        hall: "",
        zone: "",
        recurring: "None",
        checklist: t.checklist || [],
        assignedTo: [
          {
            name: t.assigned_to_emp_id,
            status: t.status === "Completed" ? "Completed" : "Pending",
            remarks: "",
            evidence: [],
          },
        ],
        gpsLocation: null,
      }));

      setTasks(mapped);
    })
    .catch((err) => {
      console.error("Fetch tasks error:", err);
    });
}, []);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  // const [coloFilter, setColoFilter] = useState("All");

  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [editTask, setEditTask] = useState({});
  const [newTask, setNewTask] = useState({
    checklist: [],
    assignedTo: [],
    gpsLocation: { lat: "", lng: "" },
  });
  const [newWorkerName, setNewWorkerName] = useState("");
  const [assignedUser, setAssignedUser] = useState("");

  const [expandedTaskId, setExpandedTaskId] = useState(null);

  // Fullscreen map dialog
  const [mapDialogOpen, setMapDialogOpen] = useState(false);
  const [mapTask, setMapTask] = useState(null);

  const priorityColor = (p) =>
    p === "High" ? "error" : p === "Medium" ? "warning" : "default";

  const statusColor = (s) =>
    s === "Completed"
      ? "success"
      : s === "In Progress"
      ? "info"
      : s === "Pending"
      ? "warning"
      : "default";

  const workerStatusColor = (s) =>
    s === "Completed"
      ? "success"
      : s === "In Progress"
      ? "info"
      : "warning";

  // -----------------------------------------------
  // FILTER
  // -----------------------------------------------
  const filteredTasks = tasks.filter((t) => {
    const s = search.toLowerCase();

    const matchSearchInWorkers =
      t.assignedTo?.some((w) => w.name.toLowerCase().includes(s)) || false;

    const matchSearch =
      t.title.toLowerCase().includes(s) ||
      t.id.toLowerCase().includes(s) ||
      (t.colo?.toLowerCase() || "").includes(s) ||
      (t.hall?.toLowerCase() || "").includes(s) ||
      matchSearchInWorkers;

    const matchStatus = statusFilter === "All" || t.status === statusFilter;
    const matchPriority =
      priorityFilter === "All" || t.priority === priorityFilter;
    // const matchColo = coloFilter === "All" || t.colo === coloFilter;

    return matchSearch && matchStatus && matchPriority ;
  });

  // -----------------------------------------------
  // ADD TASK
  // -----------------------------------------------
  const handleAddTask = async () => {
  try {
    if (!newTask.title || !newTask.dueDate) {
      alert("Title and Due Date are required");
      return;
    }

    const payload = {
      title: newTask.title,
      description: newTask.title,
      location_id: 1, // TEMP: replace later with real location picker
      priority:
        newTask.priority === "High"
          ? 3
          : newTask.priority === "Medium"
          ? 2
          : 1,
      status: "Pending",
      assigned_to_emp_id: "emp123", // TEMP
      created_by_emp_id: "EMP001",   // TEMP
      scheduled_datetime: newTask.dueDate,
      checklist: newTask.checklist || [],
    };

    const res = await api.post("/api/tasks", payload);

    console.log("Task created:", res.data);

    // Reload tasks from DB
    fetchTasks();

    setAddOpen(false);
    setNewTask({
      checklist: [],
      assignedTo: [],
      gpsLocation: { lat: "", lng: "" },
    });
  } catch (err) {
    console.error("Create task failed", err);
    alert("Failed to create task");
  }
};

const fetchTasks = async () => {
  try {
    const res = await api.get("/api/tasks");

    const mapped = res.data.data.map((t) => ({
      id: t.task_id,
      title: t.title,
      priority: t.priority === 3 ? "High" : t.priority === 2 ? "Medium" : "Low",
      status: t.status.replace("_", " "),
      dueDate: t.scheduled_datetime.split("T")[0],
      colo: "COLO A", // TEMP
      hall: "Hall 1", // TEMP
      assignedTo: [
        {
          name: t.assigned_to_emp_id,
          status: t.status,
          remarks: "",
        },
      ],
      checklist: t.checklist || [],
      gpsLocation: null,
    }));

    setTasks(mapped);
  } catch (err) {
    console.error("Fetch tasks failed", err);
  }
};


  // -----------------------------------------------
  // SAVE EDIT
  // -----------------------------------------------
const handleSaveEdit = () => {
  api
    .put(`/api/tasks/${editTask.id}`, {
      title: editTask.title,
      priority:
        editTask.priority === "High"
          ? 3
          : editTask.priority === "Medium"
          ? 2
          : 1,
      status:
        editTask.status === "In Progress"
          ? "In_Progress"
          : editTask.status,
      scheduled_datetime: editTask.dueDate,
    })
    .then(() => {
      setEditOpen(false);
      return api.get("/api/tasks");
    })
    .then((res) => {
      setTasks(
        res.data.data.map((t) => ({
          id: t.task_id,
          title: t.title,
          priority:
            t.priority === 3 ? "High" : t.priority === 2 ? "Medium" : "Low",
          status:
            t.status === "In_Progress" ? "In Progress" : t.status,
          dueDate: t.scheduled_datetime
            ? t.scheduled_datetime.split("T")[0]
            : "",
          colo: `Location ${t.location_id}`,
          assignedTo: [
            {
              name: t.assigned_to_emp_id,
              status: t.status,
              remarks: "",
              evidence: [],
            },
          ],
        }))
      );
    })
    .catch((err) => console.error("Update task error:", err));
};

  // -----------------------------------------------
  // DELETE TASK
  // -----------------------------------------------
  const deleteTask = (taskId) => {
  api
    .delete(`/api/tasks/${taskId}`)
    .then(() => api.get("/api/tasks"))
    .then((res) => {
      setTasks(
        res.data.data.map((t) => ({
          id: t.task_id,
          title: t.title,
          priority:
            t.priority === 3 ? "High" : t.priority === 2 ? "Medium" : "Low",
          status:
            t.status === "In_Progress" ? "In Progress" : t.status,
          dueDate: t.scheduled_datetime
            ? t.scheduled_datetime.split("T")[0]
            : "",
          colo: `Location ${t.location_id}`,
          assignedTo: [
            {
              name: t.assigned_to_emp_id,
              status: t.status,
              remarks: "",
              evidence: [],
            },
          ],
        }))
      );
    })
    .catch((err) => console.error("Delete task error:", err));
};

  // -----------------------------------------------
  // ASSIGN TASK (ADD ONE WORKER AT A TIME)
  // -----------------------------------------------
  const handleAssign = () => {
    const name = assignedUser.trim();
    if (!name || !selectedTask) return;

    const updated = tasks.map((t) => {
      if (t.id !== selectedTask.id) return t;

      const existingWorkers = t.assignedTo || [];
      if (existingWorkers.some((w) => w.name === name)) return t;

      return {
        ...t,
        assignedTo: [
          ...existingWorkers,
          {
            name,
            status: "Pending",
            remarks: "",
            evidence: [],
          },
        ],
      };
    });

    setTasks(updated);
    setAssignOpen(false);
    setAssignedUser("");
  };

  // -----------------------------------------------
  // LOCATION HELPERS
  // -----------------------------------------------
  const getLocationText = (task) => {
    const parts = [];
    if (task.colo) parts.push(task.colo);
    if (task.hall) parts.push(task.hall);
    if (task.zone) parts.push(task.zone);
    return parts.join(" / ") || "-";
  };

  const hasGps = (task) =>
    task?.gpsLocation?.lat && task?.gpsLocation?.lng;

  const parseLatLng = (gpsLocation) => {
    if (!gpsLocation) return null;
    const lat = parseFloat(gpsLocation.lat);
    const lng = parseFloat(gpsLocation.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    return [lat, lng];
  };

  // -----------------------------------------------
  // TABLE VIEW
  // -----------------------------------------------
  const renderTableView = () => (
    <Box
      component="table"
      sx={{ width: "100%", mt: 2, borderCollapse: "collapse" }}
    >
      <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
        <Box component="tr">
          {[
            "Task ID",
            "Title",
            "Workers",
            "Location",
            "Priority",
            "Status",
            "Due Date",
            "Actions",
          ].map((h) => (
            <Box key={h} component="th" sx={{ p: 1.5, fontWeight: 600 }}>
              {h}
            </Box>
          ))}
        </Box>
      </Box>

      <Box component="tbody">
        {filteredTasks.map((task) => {
          const workerCount = task.assignedTo?.length || 0;

          return (
            <Box
              component="tr"
              key={task.id}
              sx={{
                borderBottom: "1px solid #eee",
                "&:hover": { bgcolor: "#fafbff" },
              }}
            >
              <Box component="td" sx={{ p: 1.5 }}>
                {task.id}
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                {task.title}
              </Box>

              {/* WORKERS COLUMN WITH NESTED TABLE */}
              <Box component="td" sx={{ p: 1.5, minWidth: 180 }}>
                <Chip
                  label={`${workerCount} Worker${
                    workerCount === 1 ? "" : "s"
                  }`}
                  size="small"
                  color="primary"
                  onClick={() =>
                    setExpandedTaskId(
                      expandedTaskId === task.id ? null : task.id
                    )
                  }
                  sx={{ cursor: "pointer", mb: workerCount ? 0.5 : 0 }}
                />

                {expandedTaskId === task.id && workerCount > 0 && (
                  <Box
                    sx={{
                      mt: 0.5,
                      borderRadius: 1,
                      border: "1px solid #e0e0e0",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      component="table"
                      sx={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: "12px",
                      }}
                    >
                      <Box component="thead" sx={{ bgcolor: "#f5f5f5" }}>
                        <Box component="tr">
                          {["Name", "Status", "Remarks"].map((col) => (
                            <Box
                              key={col}
                              component="th"
                              sx={{
                                p: 0.8,
                                fontWeight: 600,
                                textAlign: "left",
                              }}
                            >
                              {col}
                            </Box>
                          ))}
                        </Box>
                      </Box>
                      <Box component="tbody">
                        {task.assignedTo.map((w, idx) => (
                          <Box
                            component="tr"
                            key={idx}
                            sx={{ borderTop: "1px solid #eee" }}
                          >
                            <Box component="td" sx={{ p: 0.8 }}>
                              {w.name}
                            </Box>
                            <Box component="td" sx={{ p: 0.8 }}>
                              <Chip
                                label={w.status}
                                size="small"
                                color={workerStatusColor(w.status)}
                              />
                            </Box>
                            <Box component="td" sx={{ p: 0.8 }}>
                              {w.remarks || "-"}
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>

              {/* LOCATION COLUMN */}
              <Box component="td" sx={{ p: 1.5, minWidth: 180 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <LocationOnIcon
                    sx={{ fontSize: 18, color: "#757575" }}
                  />
                  <Typography sx={{ fontSize: 13 }}>
                    {getLocationText(task)}
                  </Typography>
                </Box>
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip
                  label={task.priority}
                  color={priorityColor(task.priority)}
                  size="small"
                />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip
                  label={task.status}
                  color={statusColor(task.status)}
                  size="small"
                />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                {task.dueDate}
              </Box>

              <Box
                component="td"
                sx={{ p: 1.5, display: "flex", gap: 1, flexWrap: "wrap" }}
              >
                <IconButton
                  onClick={() => {
                    setSelectedTask(task);
                    setViewOpen(true);
                  }}
                >
                  <VisibilityIcon />
                </IconButton>

                <IconButton
                  onClick={() => {
                    setEditTask(task);
                    setEditOpen(true);
                  }}
                >
                  <EditIcon />
                </IconButton>

                <IconButton
                  onClick={() => {
                    setSelectedTask(task);
                    setAssignOpen(true);
                  }}
                >
                  <AssignmentIndIcon />
                </IconButton>

                <IconButton
                  color="error"
                  onClick={() => deleteTask(task.id)}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );

  // -----------------------------------------------
  // MAP COMPONENTS
  // -----------------------------------------------
  const TaskMap = ({ task, height = 300 }) => {
    const pos = parseLatLng(task?.gpsLocation);
    if (!pos) {
      return (
        <Typography sx={{ mt: 1, fontSize: 13, color: "text.secondary" }}>
          No GPS data available.
        </Typography>
      );
    }

    return (
      <Box
        sx={{
          mt: 1,
          borderRadius: 2,
          overflow: "hidden",
          border: "1px solid #e0e0e0",
          cursor: "pointer",
        }}
        onClick={() => {
          setMapTask(task);
          setMapDialogOpen(true);
        }}
      >
        <MapContainer
          center={pos}
          zoom={16}
          style={{ height, width: "100%" }}
          scrollWheelZoom={false}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={pos}>
            <Popup>
              {task.title}
              <br />
              {getLocationText(task)}
            </Popup>
          </Marker>
        </MapContainer>
        <Box
          sx={{
            position: "absolute",
            mt: -4,
            mr: 1,
            right: 8,
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            bgcolor: "rgba(0,0,0,0.4)",
            color: "white",
            px: 1,
            py: 0.3,
            borderRadius: 2,
            fontSize: 11,
          }}
        >
          <MapIcon sx={{ fontSize: 14 }} /> Click to open fullscreen
        </Box>
      </Box>
    );
  };

  const FullscreenMapDialog = () => {
    const pos = parseLatLng(mapTask?.gpsLocation);

    return (
      <Dialog
        open={mapDialogOpen}
        onClose={() => setMapDialogOpen(false)}
        fullScreen
      >
        <DialogTitle>
          {mapTask ? `Location – ${mapTask.title}` : "Location"}
        </DialogTitle>
        <DialogContent dividers>
          {pos ? (
            <MapContainer
              center={pos}
              zoom={17}
              style={{ height: "80vh", width: "100%" }}
              scrollWheelZoom={true}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={pos}>
                <Popup>
                  {mapTask?.title}
                  <br />
                  {getLocationText(mapTask || {})}
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <Typography>No GPS data available.</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMapDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  };

  // -----------------------------------------------
  // RENDER
  // -----------------------------------------------
  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          background: "white",
          p: 3,
          borderRadius: 3,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          maxWidth: "1200px",
          mx: "auto",
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
          Task Management
        </Typography>

        {/* ADD TASK BUTTON */}
        <Button
          variant="contained"
          startIcon={<AddCircleIcon />}
          sx={{ mb: 2 }}
          onClick={() => setAddOpen(true)}
        >
          Create New Task
        </Button>

        {/* FILTERS */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search Tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
            </TextField>
          </Grid>

          {/* <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="COLO"
              // value={coloFilter}
              // onChange={(e) => setColoFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="COLO A">COLO A</MenuItem>
              <MenuItem value="COLO B">COLO B</MenuItem>
              <MenuItem value="COLO C">COLO C</MenuItem>
            </TextField>
          </Grid> */}
        </Grid>

        {renderTableView()}
      </Box>

      {/* ----------------------------------------------- */}
      {/* VIEW DIALOG */}
      {/* ----------------------------------------------- */}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Task Details</DialogTitle>
        <DialogContent dividers>
          {selectedTask && (
            <>
              <Typography>
                <b>ID:</b> {selectedTask.id}
              </Typography>
              <Typography>
                <b>Title:</b> {selectedTask.title}
              </Typography>
              <Typography sx={{ mt: 1 }}>
                <b>Location:</b> {getLocationText(selectedTask)}
              </Typography>
              <Typography>
                <b>Priority:</b> {selectedTask.priority}
              </Typography>
              <Typography>
                <b>Status:</b> {selectedTask.status}
              </Typography>
              <Typography>
                <b>Due:</b> {selectedTask.dueDate}
              </Typography>
              <Typography>
                <b>Recurring:</b> {selectedTask.recurring}
              </Typography>

              {/* MAP (MEDIUM) */}
              <Typography sx={{ mt: 2, fontWeight: 600 }}>
                Location Map
              </Typography>
              <TaskMap task={selectedTask} height={300} />

              <br />
              <Typography sx={{ fontWeight: 600, mb: 1 }}>
                Assigned Workers ({selectedTask.assignedTo?.length || 0})
              </Typography>
              <List dense>
                {selectedTask.assignedTo?.length ? (
                  selectedTask.assignedTo.map((w, idx) => (
                    <ListItem key={idx}>
                      <ListItemText
                        primary={`${w.name} – ${w.status}`}
                        secondary={w.remarks ? `Remarks: ${w.remarks}` : null}
                      />
                    </ListItem>
                  ))
                ) : (
                  <ListItem>
                    <ListItemText primary="No workers assigned." />
                  </ListItem>
                )}
              </List>

              <Typography sx={{ fontWeight: 600, mt: 2 }}>
                Checklist (SOP):
              </Typography>
              <List dense>
                {selectedTask.checklist?.map((item, idx) => (
                  <ListItem key={idx}>
                    <ListItemText primary={`• ${item}`} />
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ----------------------------------------------- */}
      {/* ADD TASK */}
      {/* ----------------------------------------------- */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create New Task</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            label="Title"
            sx={{ mb: 2 }}
            onChange={(e) =>
              setNewTask({ ...newTask, title: e.target.value })
            }
          />

          {/* WORKERS */}
          <Typography sx={{ fontWeight: 600, mb: 1 }}>
            Assign Workers
          </Typography>
          <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
            <TextField
              fullWidth
              size="small"
              label="Worker Name"
              value={newWorkerName}
              onChange={(e) => setNewWorkerName(e.target.value)}
            />
            <Button
              variant="outlined"
              onClick={() => {
                const name = newWorkerName.trim();
                if (!name) return;
                const existing = newTask.assignedTo || [];
                if (existing.some((w) => w.name === name)) return;
                setNewTask({
                  ...newTask,
                  assignedTo: [
                    ...existing,
                    {
                      name,
                      status: "Pending",
                      remarks: "",
                      evidence: [],
                    },
                  ],
                });
                setNewWorkerName("");
              }}
            >
              Add
            </Button>
          </Box>

          <List dense sx={{ mb: 2 }}>
            {newTask.assignedTo?.length ? (
              newTask.assignedTo.map((w, i) => (
                <ListItem key={i}>
                  <ListItemText primary={w.name} />
                </ListItem>
              ))
            ) : (
              <ListItem>
                <ListItemText primary="No workers added yet." />
              </ListItem>
            )}
          </List>

          {/* LOCATION FIELDS */}
          <Typography sx={{ fontWeight: 600, mb: 1 }}>
            Location
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="COLO"
                onChange={(e) =>
                  setNewTask({ ...newTask, colo: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Hall"
                onChange={(e) =>
                  setNewTask({ ...newTask, hall: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Zone (optional)"
                onChange={(e) =>
                  setNewTask({ ...newTask, zone: e.target.value })
                }
              />
            </Grid>
          </Grid>

          {/* GPS FIELDS */}
          <Typography sx={{ fontWeight: 600, mt: 2 }}>
            GPS (optional)
          </Typography>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Latitude"
                value={newTask.gpsLocation?.lat || ""}
                onChange={(e) =>
                  setNewTask({
                    ...newTask,
                    gpsLocation: {
                      ...(newTask.gpsLocation || {}),
                      lat: e.target.value,
                    },
                  })
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Longitude"
                value={newTask.gpsLocation?.lng || ""}
                onChange={(e) =>
                  setNewTask({
                    ...newTask,
                    gpsLocation: {
                      ...(newTask.gpsLocation || {}),
                      lng: e.target.value,
                    },
                  })
                }
              />
            </Grid>
          </Grid>

          <TextField
            fullWidth
            select
            label="Priority"
            sx={{ mt: 2 }}
            onChange={(e) =>
              setNewTask({ ...newTask, priority: e.target.value })
            }
          >
            <MenuItem value="High">High</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Low">Low</MenuItem>
          </TextField>

          <TextField
            fullWidth
            type="date"
            label="Due Date"
            sx={{ mt: 2 }}
            InputLabelProps={{ shrink: true }}
            onChange={(e) =>
              setNewTask({ ...newTask, dueDate: e.target.value })
            }
          />

          <TextField
            fullWidth
            select
            label="Recurring"
            sx={{ mt: 2 }}
            onChange={(e) =>
              setNewTask({ ...newTask, recurring: e.target.value })
            }
          >
            <MenuItem value="None">None</MenuItem>
            <MenuItem value="Daily">Daily</MenuItem>
            <MenuItem value="Weekly">Weekly</MenuItem>
            <MenuItem value="Monthly">Monthly</MenuItem>
          </TextField>

          {/* CHECKLIST */}
          <TextField
            fullWidth
            label="Add Checklist Item"
            sx={{ mt: 2 }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const item = e.target.value.trim();
                if (item !== "") {
                  setNewTask({
                    ...newTask,
                    checklist: [...newTask.checklist, item],
                  });
                  e.target.value = "";
                }
              }
            }}
          />

          <List dense sx={{ mt: 1 }}>
            {newTask.checklist.map((c, i) => (
              <ListItem key={i}>
                <ListItemText primary={`• ${c}`} />
              </ListItem>
            ))}
          </List>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddTask}>
            Create Task
          </Button>
        </DialogActions>
      </Dialog>

      {/* ----------------------------------------------- */}
      {/* EDIT TASK */}
      {/* ----------------------------------------------- */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Task</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            label="Title"
            sx={{ mb: 2 }}
            value={editTask.title || ""}
            onChange={(e) =>
              setEditTask({ ...editTask, title: e.target.value })
            }
          />

          <Typography sx={{ fontWeight: 600, mb: 1 }}>
            Assigned Workers
          </Typography>
          <List dense sx={{ mb: 2 }}>
            {editTask.assignedTo?.length ? (
              editTask.assignedTo.map((w, i) => (
                <ListItem key={i}>
                  <ListItemText primary={`${w.name} – ${w.status}`} />
                </ListItem>
              ))
            ) : (
              <ListItem>
                <ListItemText primary="No workers assigned." />
              </ListItem>
            )}
          </List>

          {/* LOCATION FIELDS */}
          <Typography sx={{ fontWeight: 600, mb: 1 }}>
            Location
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="COLO"
                value={editTask.colo || ""}
                onChange={(e) =>
                  setEditTask({ ...editTask, colo: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Hall"
                value={editTask.hall || ""}
                onChange={(e) =>
                  setEditTask({ ...editTask, hall: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Zone (optional)"
                value={editTask.zone || ""}
                onChange={(e) =>
                  setEditTask({ ...editTask, zone: e.target.value })
                }
              />
            </Grid>
          </Grid>

          {/* GPS FIELDS */}
          <Typography sx={{ fontWeight: 600, mt: 2 }}>
            GPS (optional)
          </Typography>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Latitude"
                value={editTask.gpsLocation?.lat || ""}
                onChange={(e) =>
                  setEditTask({
                    ...editTask,
                    gpsLocation: {
                      ...(editTask.gpsLocation || {}),
                      lat: e.target.value,
                    },
                  })
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Longitude"
                value={editTask.gpsLocation?.lng || ""}
                onChange={(e) =>
                  setEditTask({
                    ...editTask,
                    gpsLocation: {
                      ...(editTask.gpsLocation || {}),
                      lng: e.target.value,
                    },
                  })
                }
              />
            </Grid>
          </Grid>

          <TextField
            fullWidth
            select
            label="Priority"
            sx={{ mt: 2 }}
            value={editTask.priority || ""}
            onChange={(e) =>
              setEditTask({ ...editTask, priority: e.target.value })
            }
          >
            <MenuItem value="High">High</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Low">Low</MenuItem>
          </TextField>

          <TextField
            fullWidth
            type="date"
            sx={{ mt: 2 }}
            label="Due Date"
            InputLabelProps={{ shrink: true }}
            value={editTask.dueDate || ""}
            onChange={(e) =>
              setEditTask({ ...editTask, dueDate: e.target.value })
            }
          />

          <TextField
            fullWidth
            select
            label="Recurring"
            sx={{ mt: 2 }}
            value={editTask.recurring || ""}
            onChange={(e) =>
              setEditTask({ ...editTask, recurring: e.target.value })
            }
          >
            <MenuItem value="None">None</MenuItem>
            <MenuItem value="Daily">Daily</MenuItem>
            <MenuItem value="Weekly">Weekly</MenuItem>
            <MenuItem value="Monthly">Monthly</MenuItem>
          </TextField>

          {/* CHECKLIST EDITING */}
          <Typography sx={{ mt: 2, fontWeight: 600 }}>Checklist</Typography>

          <TextField
            fullWidth
            label="Add Checklist Item"
            sx={{ mt: 1 }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const item = e.target.value.trim();
                if (item !== "") {
                  setEditTask({
                    ...editTask,
                    checklist: [...(editTask.checklist || []), item],
                  });
                  e.target.value = "";
                }
              }
            }}
          />

          <List dense sx={{ mt: 1 }}>
            {editTask.checklist?.map((c, i) => (
              <ListItem key={i}>
                <ListItemText primary={`• ${c}`} />
                <IconButton
                  size="small"
                  onClick={() =>
                    setEditTask({
                      ...editTask,
                      checklist: editTask.checklist.filter(
                        (_, idx) => idx !== i
                      ),
                    })
                  }
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </ListItem>
            ))}
          </List>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveEdit}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* ----------------------------------------------- */}
      {/* ASSIGN HELPERS – ADD ONE WORKER TO TASK */}
      {/* ----------------------------------------------- */}
      <Dialog
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Assign Helper / Worker</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 1 }}>
            Task: <b>{selectedTask?.title}</b>
          </Typography>
          <TextField
            fullWidth
            label="Worker Name"
            value={assignedUser}
            onChange={(e) => setAssignedUser(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAssign}>
            Assign
          </Button>
        </DialogActions>
      </Dialog>

      {/* FULLSCREEN MAP DIALOG */}
      <FullscreenMapDialog />
    </Box>
  );
}
