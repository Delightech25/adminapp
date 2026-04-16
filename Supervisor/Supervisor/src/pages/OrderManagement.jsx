import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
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

import AssignmentIcon from "@mui/icons-material/Assignment";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import VisibilityIcon from "@mui/icons-material/Visibility";
import WarehouseIcon from "@mui/icons-material/Warehouse";
import CategoryIcon from "@mui/icons-material/Category";

// -------------------------------------------
// UPDATED TASKS WITH MULTI-WORKER SUPPORT
// -------------------------------------------

// const initialTasks = [
//   {
//     id: "TASK-101",
//     title: "Daily Cleaning - Lobby",
//     assignedTo: [
//       { name: "Ravi Kumar", status: "Completed" },
//       { name: "Anita Sharma", status: "In Progress" },
//       { name: "Manoj Singh", status: "Pending" }
//     ],
//     colo: "COLO A",
//     hall: "Hall 1",
//     priority: "High",
//     status: "In Progress",
//     dueDate: "2025-12-05",
//     createdDate: "2025-12-01",
//     checklist: [
//       "Sweep the lobby",
//       "Mop the floor",
//       "Clean door handles",
//       "Dust furniture",
//     ],
//     gpsLocation: { lat: "17.4123", long: "78.4512" },
//   },

//   {
//     id: "TASK-102",
//     title: "Garbage Collection - Floor 2",
//     assignedTo: [
//       { name: "Anita Sharma", status: "Pending" },
//       { name: "Ravi Kumar", status: "Pending" },
//       { name: "Mahesh", status: "Pending" }
//     ],
//     colo: "COLO B",
//     hall: "Hall 3",
//     priority: "Medium",
//     status: "Pending",
//     dueDate: "2025-12-06",
//     createdDate: "2025-12-02",
//     checklist: ["Collect waste bins", "Replace liners", "Sanitize bin area"],
//     gpsLocation: null,
//   }
// ];

// Filters
const colos = ["COLO A", "COLO B", "COLO C"];
const statusOptions = ["Pending", "In Progress", "Completed"];
const priorityOptions = ["High", "Medium", "Low"];

function priorityChipColor(p) {
  if (p === "High") return "error";
  if (p === "Medium") return "warning";
  return "default";
}

function statusChipColor(s) {
  if (s === "Completed") return "success";
  if (s === "In Progress") return "info";
  if (s === "Pending") return "warning";
  return "default";
}


export default function TaskSummary() {

  const [tasks, setTasks] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [coloFilter, setColoFilter] = useState("All");

  const [viewModal, setViewModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

const fetchTasks = async () => {
  try {
    const res = await axios.get("http://localhost:8000/api/tasks");

     console.log("API RESPONSE:", res.data);
      
    const formatted = res.data.data.map((t) => ({
      id: t.task_id,
      title: t.title,
      assignedTo: [], // TEMP (fix later)
      colo: t.location_id || "N/A",
      hall: "Hall 1", // TEMP
      priority:
        t.priority === 3 ? "High" :
        t.priority === 2 ? "Medium" : "Low",
      status:
        t.status === "In_Progress" ? "In Progress" : t.status,
      createdDate: t.created_at,
      dueDate: t.scheduled_datetime,
      checklist: [],
      gpsLocation: null,
    }));

    setTasks(formatted);

  } catch (err) {
    console.error(err);
  }
};
const openView = async (task) => {
  try {
    const res = await axios.get(
      `http://localhost:8000/api/tasks/${task.id}/workers`
    );

    setSelectedTask({
      ...task,
      assignedTo: res.data.data.map(w => ({
        name: w.username,
        status: "Pending" // until you add status column
      }))
    });

    setViewModal(true);

  } catch (err) {
    console.error(err);
  }
};

  // FILTER
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const s = search.toLowerCase();

      return (
        t.title?.toLowerCase().includes(s) ||
        t.id?.toLowerCase().includes(s)
      );
    });
  }, [tasks, search]);

  // SUMMARY
  const summary = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === "Pending").length,
      inProgress: tasks.filter(t => t.status === "In Progress").length,
      completed: tasks.filter(t => t.status === "Completed").length,
    };
  }, [tasks]);

  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "30px",
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        {/* Title */}
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Task Summary
        </Typography>

        {/* SUMMARY CARDS */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <AssignmentIcon sx={{ color: "#1E88E5", mr: 1 }} />
              <Typography>Total Tasks</Typography>
              <Typography variant="h4">{summary.total}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <PendingActionsIcon sx={{ color: "#FB8C00", mr: 1 }} />
              <Typography>Pending</Typography>
              <Typography variant="h4">{summary.pending}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <PlayCircleOutlineIcon sx={{ color: "#3949AB", mr: 1 }} />
              <Typography>In Progress</Typography>
              <Typography variant="h4">{summary.inProgress}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <CheckCircleOutlineIcon sx={{ color: "#43A047", mr: 1 }} />
              <Typography>Completed</Typography>
              <Typography variant="h4">{summary.completed}</Typography>
            </CardContent></Card>
          </Grid>
        </Grid>

        {/* FILTERS */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth size="small" label="Search Task"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField select fullWidth size="small" label="COLO"
              value={coloFilter}
              onChange={(e) => setColoFilter(e.target.value)}
              InputProps={{ startAdornment: <WarehouseIcon sx={{ mr: 1 }} /> }}
            >
              <MenuItem value="All">All</MenuItem>
              {colos.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField select fullWidth size="small" label="Priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              InputProps={{ startAdornment: <CategoryIcon sx={{ mr: 1 }} /> }}
            >
              <MenuItem value="All">All</MenuItem>
              {priorityOptions.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField>
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField select fullWidth size="small" label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {statusOptions.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>

        {/* TASK TABLE */}
        <Card>
          <CardContent>
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                <Box component="tr">
                  {[
                    "Task ID","Title","Team","Location",
                    "Priority","Status","Created","Due","View"
                  ].map((h) => (
                    <Box component="th" key={h} sx={{ p: 1.5, fontWeight: 600 }}>{h}</Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filteredTasks.map((t) => (
                  <Box component="tr" key={t.id} sx={{ borderBottom: "1px solid #eee" }}>
                    
                    <Box component="td" sx={{ p: 1.5 }}>{t.id}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>{t.title}</Box>

                    {/* TEAM COUNT */}
                    <Box component="td" sx={{ p: 1.5 }}>
                      {t.assignedTo?.length || 0} Members
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      {t.colo} / {t.hall}
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      <Chip label={t.priority} color={priorityChipColor(t.priority)} size="small" />
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      <Chip label={t.status} color={statusChipColor(t.status)} size="small" />
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>{t.createdDate}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>{t.dueDate}</Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      <IconButton onClick={() => openView(t)}>
                        <VisibilityIcon />
                      </IconButton>
                    </Box>

                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* VIEW TASK POPUP */}
      <Dialog open={viewModal} onClose={() => setViewModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Task Details</DialogTitle>

        <DialogContent dividers>
          {selectedTask && (
            <>
              <Typography><b>Task ID:</b> {selectedTask.id}</Typography>
              <Typography><b>Title:</b> {selectedTask.title}</Typography>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Team Members</Typography>
              <List dense>
                {selectedTask.assignedTo?.map((w, i) => (
                  <ListItem key={i}>
                    <ListItemText
                      primary={`${w.name} – ${w.status}`}
                      primaryTypographyProps={{
                        style: {
                          color:
                            w.status === "Completed"
                              ? "green"
                              : w.status === "In Progress"
                              ? "#1E88E5"
                              : "orange",
                        },
                      }}
                    />
                  </ListItem>
                ))}
              </List>

              {/* TASK COMPLETION CHECK */}
              <Typography sx={{ mt: 2, fontWeight: 600 }}>Task Status</Typography>

              {selectedTask.assignedTo.every(w => w.status === "Completed") ? (
                <Chip label="Task Fully Completed" color="success" />
              ) : (
                <Chip label="Pending Team Completion" color="warning" />
              )}

              <Typography sx={{ mt: 2 }}><b>Location:</b> {selectedTask.colo} / {selectedTask.hall}</Typography>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Checklist</Typography>
              <List dense>
                {selectedTask.checklist?.map((item, i) => (
                  <ListItem key={i}>
                    <ListItemText primary={`• ${item}`} />
                  </ListItem>
                ))}
              </List>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>GPS Location</Typography>
              {selectedTask.gpsLocation ? (
                <Typography>
                  {selectedTask.gpsLocation.lat}, {selectedTask.gpsLocation.long}
                </Typography>
              ) : (
                <Typography>No GPS data</Typography>
              )}
            </>
          )}
        </DialogContent>

        <DialogActions>

          {/* ALERT SUPERVISOR BUTTON */}
          {selectedTask &&
           !selectedTask.assignedTo.every(w => w.status === "Completed") && (
            <Button
              color="error"
              variant="contained"
              onClick={() => alert("Supervisor Alert sent for task: " + selectedTask.id)}
            >
              Alert Supervisor
            </Button>
          )}

          <Button onClick={() => setViewModal(false)}>Close</Button>

        </DialogActions>
      </Dialog>
    </Box>
  );
}
