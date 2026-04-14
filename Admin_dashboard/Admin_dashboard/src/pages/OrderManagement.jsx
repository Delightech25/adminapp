// -------------------------------------------
// TASK SUMMARY SCREEN – With Multi-Worker Team & Alert System
// -------------------------------------------

import React, { useState, useMemo, useEffect, alerts, setAlerts, handleClose } from "react";
import api from "../api/api";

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
import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";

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

function memberColor(status) {
  if (status === "Completed") return "green";
  if (status === "In Progress") return "#1E88E5";
  return "orange";
}

function isTaskFullyCompleted(task) {
  if (!Array.isArray(task?.assignedTo)) return false;
  return task.assignedTo.every(w => w.status === "Completed");
}


export default function TaskSummary() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [coloFilter, setColoFilter] = useState("All");

  const [viewModal, setViewModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // -------------------------------------------
  // FETCH TASK SUMMARY
  // -------------------------------------------
  useEffect(() => {
    api
      .get("/api/tasks/summary")
      .then((res) => {
        if (!res.data.success) return;

        setStats(res.data.stats);

        const mapped = res.data.tasks.map((t) => ({
          id: t.task_id,
          title: t.title,
          colo: t.colo || "-",
          hall: t.hall || "-",
          priority:
            t.priority === 3
              ? "High"
              : t.priority === 2
              ? "Medium"
              : "Low",
          status:
            t.status === "In_Progress"
              ? "In Progress"
              : t.status,
          createdDate: t.created_at?.slice(0, 10),
          dueDate: t.scheduled_datetime?.slice(0, 10),
          assignedTo: Array.from(
            { length: t.team_count || 0 },
            () => ({ name: "Worker", status: "Pending" })
          ),
          checklist: [],
          gpsLocation: null,
        }));

        setTasks(mapped);
      })
      .catch((err) => {
        console.error("TASK SUMMARY FETCH ERROR:", err);
      });
  }, []);

  // -------------------------------------------
  // FILTER
  // -------------------------------------------
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const s = search.toLowerCase();

      const matchSearch =
        t.title.toLowerCase().includes(s) ||
        t.id.toString().includes(s);

      const matchStatus =
        statusFilter === "All" || t.status === statusFilter;
      const matchPriority =
        priorityFilter === "All" || t.priority === priorityFilter;
      const matchColo =
        coloFilter === "All" || t.colo === coloFilter;

      return matchSearch && matchStatus && matchPriority && matchColo;
    });
  }, [tasks, search, statusFilter, priorityFilter, coloFilter]);

 const openView = async (task) => {
  setSelectedTask(task);
  setViewModal(true);

  try {
    const res = await api.get(`/api/alerts/task/${task.id}`);
    if (res.data.success) {
      setAlerts(res.data.alerts);
    }
  } catch (err) {
    console.error("FETCH ALERT HISTORY ERROR", err);
  }
};


 const handleRaiseAlert = (task) => {
  if (!task) return;

  console.log("Supervisor alert for task:", task.id);

  // later: API call or navigation
};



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
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Task Summary
        </Typography>

        {/* SUMMARY CARDS */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <AssignmentIcon />
              <Typography>Total Tasks</Typography>
              <Typography variant="h4">{stats.total}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <PendingActionsIcon />
              <Typography>Pending</Typography>
              <Typography variant="h4">{stats.pending}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <PlayCircleOutlineIcon />
              <Typography>In Progress</Typography>
              <Typography variant="h4">{stats.inProgress}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <CheckCircleOutlineIcon />
              <Typography>Completed</Typography>
              <Typography variant="h4">{stats.completed}</Typography>
            </CardContent></Card>
          </Grid>
        </Grid>

        {/* FILTERS */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={4}>
            <TextField fullWidth size="small" label="Search Task"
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

        {/* TABLE */}
        <Card>
          <CardContent>
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                <Box component="tr">
                  {["Task ID","Title","Team","Location","Priority","Status","Created","Due","View"]
                    .map((h) => (
                      <Box component="th" key={h} sx={{ p: 1.5 }}>{h}</Box>
                    ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filteredTasks.map((t) => (
                  <Box component="tr" key={t.id}>
                    <Box component="td" sx={{ p: 1.5 }}>{t.id}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>{t.title}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>{Array.isArray(t.assignedTo) ? t.assignedTo.length : 0} Members</Box>
                    <Box component="td" sx={{ p: 1.5 }}>{t.colo} / {t.hall}</Box>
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

                {/* VIEW TASK POPUP */}
{/* <Dialog
  open={viewModal}
  onClose={handleClose}
  maxWidth="sm"
  fullWidth
> */}
   <Dialog open={viewModal} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>Task Details</DialogTitle>

  <DialogTitle>Task Details</DialogTitle>

  <DialogContent dividers>
    {selectedTask && (
      <>
        <Typography sx={{ mb: 1 }}>
          <b>Task ID:</b> {selectedTask.id}
        </Typography>

        <Typography sx={{ mb: 2 }}>
          <b>Title:</b> {selectedTask.title}
        </Typography>

        {/* TEAM MEMBERS */}
        <Typography sx={{ fontWeight: 600, mb: 1 }}>
          Team Members
        </Typography>

        <List dense>
          {selectedTask.assignedTo.map((w, i) => (
            <ListItem key={i}>
              <ListItemText
                primary={`${w.name} – ${w.status}`}
                primaryTypographyProps={{
                  style: {
                    color: memberColor(w.status),
                    fontWeight: 500,
                  },
                }}
              />
            </ListItem>
          ))}
        </List>

        {/* TASK STATUS */}
        <Typography sx={{ fontWeight: 600, mt: 2 }}>
          Task Status
        </Typography>

        {isTaskFullyCompleted(selectedTask) ? (
          <Chip
            label="Task Fully Completed"
            color="success"
            sx={{ mt: 1 }}
          />
        ) : (
          <Chip
            label="Pending Team Completion"
            color="warning"
            sx={{ mt: 1 }}
          />
        )}

        {/* LOCATION */}
        <Typography sx={{ mt: 3 }}>
          <b>Location:</b> {selectedTask.colo} / {selectedTask.hall}
        </Typography>

        {/* CHECKLIST */}
        <Typography sx={{ fontWeight: 600, mt: 3 }}>
          Checklist
        </Typography>

        <List dense>
          {selectedTask.checklist?.length ? (
            selectedTask.checklist.map((item, i) => (
              <ListItem key={i}>
                <ListItemText primary={`• ${item}`} />
              </ListItem>
            ))
          ) : (
            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
              No checklist available
            </Typography>
          )}
        </List>
      </>
    )}
  </DialogContent>


{/* ALERT HISTORY */}
<Typography sx={{ fontWeight: 600, mt: 3 }}>
  Alert History
</Typography>

{Array.isArray(alerts) && alerts.length > 0 ? (

  <List dense>
    {alerts.map((a) => (
      <ListItem key={a.alert_id}>
        <ListItemText
          primary={a.message}
          secondary={`Severity: ${a.severity} | ${new Date(a.created_at).toLocaleString()}`}
        />
      </ListItem>
    ))}
  </List>
) : (
  <Typography sx={{ fontSize: 13, color: "text.secondary", mt: 1 }}>
    No alerts raised for this task
  </Typography>
)}

  <DialogActions sx={{ px: 3, pb: 2, justifyContent: "space-between" }}>
  {/* Supervisor Alert Button */}
  <Button
    variant="contained"
    color="error"
    startIcon={<NotificationImportantIcon />}
    onClick={() => handleRaiseAlert(selectedTask)}
  >
    Raise Alert
  </Button>


  {/* Close Button */}
 <Button onClick={() => setViewModal(false)} color="primary" sx={{ m: 2 }}>
    Close
  </Button>
  </DialogActions>


</Dialog>

              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
