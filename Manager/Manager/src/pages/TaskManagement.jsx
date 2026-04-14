import React, { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  MenuItem,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";

/* ---------------- MOCK DATA ---------------- */
const supervisors = ["Ravi Kumar", "Mahesh", "Suresh"];
const colos = ["COLO A", "COLO B", "COLO C"];

const tasksData = [
  {
    id: "TSK-101",
    title: "Generator Maintenance",
    colo: "COLO A",
    supervisor: "Ravi Kumar",
    workers: ["Anil", "Suresh"],
    status: "In Progress",
    description: "Routine generator maintenance and testing",
    date: "2025-12-12",
    remarks: "",
  },
  {
    id: "TSK-102",
    title: "Inventory Audit",
    colo: "COLO B",
    supervisor: "Mahesh",
    workers: ["Kiran", "Ramesh"],
    status: "Pending",
    description: "Monthly inventory verification",
    date: "2025-12-13",
    remarks: "",
  },
  {
    id: "TSK-103",
    title: "Cooling System Check",
    colo: "COLO C",
    supervisor: "Suresh",
    workers: ["Vikas"],
    status: "Completed",
    description: "Cooling system inspection and report",
    date: "2025-12-11",
    remarks: "",
  },
];

export default function ManagerTasks() {
  const [tasks, setTasks] = useState(tasksData);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editTask, setEditTask] = useState(null);

  // 🔍 Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [coloFilter, setColoFilter] = useState("");

  /* ---------------- FILTER LOGIC ---------------- */
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      `${task.title} ${task.supervisor} ${task.colo}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      !statusFilter || task.status === statusFilter;

    const matchesColo =
      !coloFilter || task.colo === coloFilter;

    return matchesSearch && matchesStatus && matchesColo;
  });

  const getStatusColor = (status) => {
    if (status === "Completed") return "success";
    if (status === "In Progress") return "primary";
    if (status === "Pending") return "warning";
    return "default";
  };

  /* ---------------- SAVE EDIT ---------------- */
  const handleSave = () => {
    setTasks((prev) =>
      prev.map((t) => (t.id === editTask.id ? editTask : t))
    );
    setEditTask(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Tasks – Manager View
      </Typography>

      {/* ================= FILTER BAR ================= */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {/* SEARCH */}
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search by Task / Supervisor / COLO"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: "gray" }} />,
                }}
              />
            </Grid>

            {/* STATUS */}
            <Grid item xs={24} md={6}>
              <TextField
                select
                label="Status"
                fullWidth 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
              </TextField>
            </Grid>

            {/* COLO */}
            <Grid item xs={24} md={6}>
              <TextField
                select
                label="COLO"
                fullWidth
                value={coloFilter}
                onChange={(e) => setColoFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {colos.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))} 
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ================= TASK TABLE ================= */}
      <Card>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Task</TableCell>
                <TableCell>COLO</TableCell>
                <TableCell>Supervisor</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredTasks.map((task) => (
                <TableRow
                  key={task.id}
                  sx={{
                    bgcolor:
                      task.status === "Pending"
                        ? "#fff8e1"
                        : "inherit",
                  }}
                >
                  <TableCell>{task.title}</TableCell>
                  <TableCell>{task.colo}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {task.supervisor}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={task.status}
                      color={getStatusColor(task.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => setSelectedTask(task)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton onClick={() => setEditTask({ ...task })}>
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {filteredTasks.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No tasks found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ================= VIEW DIALOG ================= */}
      <Dialog
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        fullWidth
      >
        <DialogTitle>Task Details</DialogTitle>
        <DialogContent dividers>
          {selectedTask && (
            <>
              <Typography><b>Task:</b> {selectedTask.title}</Typography>
              <Typography><b>COLO:</b> {selectedTask.colo}</Typography>
              <Typography><b>Supervisor:</b> {selectedTask.supervisor}</Typography>
              <Typography><b>Status:</b> {selectedTask.status}</Typography>
              <Typography sx={{ mt: 2 }}>
                <b>Workers:</b> {selectedTask.workers.join(", ")}
              </Typography>
              <Typography sx={{ mt: 2 }}>
                {selectedTask.description}
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedTask(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ================= EDIT DIALOG ================= */}
      <Dialog
        open={Boolean(editTask)}
        onClose={() => setEditTask(null)}
        fullWidth
      >
        <DialogTitle>Edit Task (Manager)</DialogTitle>
        <DialogContent dividers>
          {editTask && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  select
                  label="Supervisor"
                  fullWidth
                  value={editTask.supervisor}
                  onChange={(e) =>
                    setEditTask({ ...editTask, supervisor: e.target.value })
                  }
                >
                  {supervisors.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  select
                  label="Status"
                  fullWidth
                  value={editTask.status}
                  onChange={(e) =>
                    setEditTask({ ...editTask, status: e.target.value })
                  }
                >
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Manager Remarks"
                  multiline
                  rows={3}
                  fullWidth
                  value={editTask.remarks}
                  onChange={(e) =>
                    setEditTask({ ...editTask, remarks: e.target.value })
                  }
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setEditTask(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      <Typography variant="caption" sx={{ mt: 2, display: "block", color: "gray" }}>
        🟡 Manager can filter, view, and update supervisor, status, and remarks.
      </Typography>
    </Box>
  );
}
