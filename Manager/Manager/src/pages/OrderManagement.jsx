// -------------------------------------------
// TASK SUMMARY – MANAGER VIEW (Supervisor Based)
// -------------------------------------------

import React, { useState, useMemo } from "react";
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
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";

// -------------------------------------------
// TASK DATA – MANAGER LEVEL
// -------------------------------------------

const initialTasks = [
  {
    id: "TASK-101",
    title: "Daily Cleaning - Lobby",
    supervisor: "Supervisor A",
    supervisorTeamSize: 5,
    colo: "COLO A",
    hall: "Hall 1",
    priority: "High",
    status: "In Progress",
    createdDate: "2025-12-01",
    dueDate: "2025-12-05",
    checklist: [
      "Sweep lobby",
      "Mop floor",
      "Clean handles",
      "Dust furniture",
    ],
    gpsRequired: true,
  },
  {
    id: "TASK-102",
    title: "Garbage Collection - Floor 2",
    supervisor: "Supervisor B",
    supervisorTeamSize: 3,
    colo: "COLO B",
    hall: "Hall 3",
    priority: "Medium",
    status: "Pending",
    createdDate: "2025-12-02",
    dueDate: "2025-12-06",
    checklist: [
      "Collect bins",
      "Replace liners",
      "Sanitize area",
    ],
    gpsRequired: false,
  },
];

// Filters
const colos = ["COLO A", "COLO B", "COLO C"];
const statusOptions = ["Pending", "In Progress", "Completed"];
const priorityOptions = ["High", "Medium", "Low"];

const priorityColor = (p) =>
  p === "High" ? "error" : p === "Medium" ? "warning" : "default";

const statusColor = (s) =>
  s === "Completed"
    ? "success"
    : s === "In Progress"
    ? "info"
    : "warning";

// -------------------------------------------
// COMPONENT
// -------------------------------------------

export default function TaskSummaryManager() {
  const [tasks] = useState(initialTasks);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [coloFilter, setColoFilter] = useState("All");

  const [selectedTask, setSelectedTask] = useState(null);

  // FILTER LOGIC
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const s = search.toLowerCase();

      const matchSearch =
        t.title.toLowerCase().includes(s) ||
        t.id.toLowerCase().includes(s) ||
        t.supervisor.toLowerCase().includes(s);

      const matchStatus =
        statusFilter === "All" || t.status === statusFilter;

      const matchPriority =
        priorityFilter === "All" || t.priority === priorityFilter;

      const matchColo = coloFilter === "All" || t.colo === coloFilter;

      return matchSearch && matchStatus && matchPriority && matchColo;
    });
  }, [tasks, search, statusFilter, priorityFilter, coloFilter]);

  // SUMMARY
  const summary = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === "Pending").length,
      inProgress: tasks.filter((t) => t.status === "In Progress").length,
      completed: tasks.filter((t) => t.status === "Completed").length,
    };
  }, [tasks]);

  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        {/* TITLE */}
        <Typography variant="h4" fontWeight={700} mb={3}>
          Tasks – Manager View
        </Typography>

        {/* SUMMARY */}
        <Grid container spacing={3} mb={3}>
          {[
            ["Total Tasks", summary.total, <AssignmentIcon />],
            ["Pending", summary.pending, <PendingActionsIcon />],
            ["In Progress", summary.inProgress, <PlayCircleOutlineIcon />],
            ["Completed", summary.completed, <CheckCircleOutlineIcon />],
          ].map(([label, value, icon], i) => (
            <Grid item xs={12} md={3} key={i}>
              <Card>
                <CardContent>
                  {icon}
                  <Typography>{label}</Typography>
                  <Typography variant="h4">{value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* FILTERS */}
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search Task / Supervisor"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="COLO"
              value={coloFilter}
              onChange={(e) => setColoFilter(e.target.value)}
              InputProps={{ startAdornment: <WarehouseIcon sx={{ mr: 1 }} /> }}
            >
              <MenuItem value="All">All</MenuItem>
              {colos.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              InputProps={{ startAdornment: <CategoryIcon sx={{ mr: 1 }} /> }}
            >
              <MenuItem value="All">All</MenuItem>
              {priorityOptions.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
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
              {statusOptions.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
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
                    "Task ID",
                    "Title",
                    "Supervisor",
                    "Location",
                    "Priority",
                    "Status",
                    "Due Date",
                    "View",
                  ].map((h) => (
                    <Box key={h} component="th" sx={{ p: 1.5, fontWeight: 600 }}>
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filteredTasks.map((t) => (
                  <Box key={t.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
                    <Box component="td" sx={{ p: 1.5 }}>{t.id}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>{t.title}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      <SupervisorAccountIcon fontSize="small" /> {t.supervisor}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      {t.colo} / {t.hall}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      <Chip label={t.priority} size="small" color={priorityColor(t.priority)} />
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      <Chip label={t.status} size="small" color={statusColor(t.status)} />
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>{t.dueDate}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      <IconButton onClick={() => setSelectedTask(t)}>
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

      {/* VIEW DIALOG */}
      <Dialog open={Boolean(selectedTask)} onClose={() => setSelectedTask(null)} fullWidth>
        <DialogTitle>Task Details</DialogTitle>
        <DialogContent dividers>
          {selectedTask && (
            <>
              <Typography><b>ID:</b> {selectedTask.id}</Typography>
              <Typography><b>Title:</b> {selectedTask.title}</Typography>
              <Typography><b>Supervisor:</b> {selectedTask.supervisor}</Typography>
              <Typography><b>Team Size:</b> {selectedTask.supervisorTeamSize}</Typography>
              <Typography><b>Priority:</b> {selectedTask.priority}</Typography>
              <Typography><b>Status:</b> {selectedTask.status}</Typography>
              <Typography><b>Due Date:</b> {selectedTask.dueDate}</Typography>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Checklist</Typography>
              <List dense>
                {selectedTask.checklist.map((c, i) => (
                  <ListItem key={i}>
                    <ListItemText primary={`• ${c}`} />
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            color="error"
            variant="contained"
            onClick={() =>
              alert(`Escalation sent to ${selectedTask.supervisor}`)
            }
          >
            Alert Supervisor
          </Button>
          <Button onClick={() => setSelectedTask(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
