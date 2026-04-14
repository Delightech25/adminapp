import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  TextField,
  MenuItem,
  Grid
} from "@mui/material";

import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import ErrorIcon from "@mui/icons-material/Error";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import SendIcon from "@mui/icons-material/Send";

// ---------------- SUPERVISORS ----------------
const supervisors = [
  "Anita Sharma",
  "Suresh Rao",
  "Ramesh Kumar",
];

// ---------------- SAMPLE ALERTS ----------------
const initialAlerts = [
  {
    id: "ALT-001",
    type: "Warning",
    title: "Inventory not submitted",
    message: "COLO A inventory missing today.",
    related: "Inventory – COLO A",
    supervisor: "Anita Sharma",
    date: "2025-12-05",
    status: "Unread",
    createdBy: "System",
  },
];

// ---------------- HELPERS ----------------
const alertColor = (type) => {
  if (type === "Critical") return "error";
  if (type === "Warning") return "warning";
  if (type === "Info") return "info";
  return "default";
};

const statusColor = (status) => {
  if (status === "Unread") return "warning";
  if (status === "Acknowledged") return "info";
  if (status === "Resolved") return "success";
  return "default";
};

// ---------------- COMPONENT ----------------
export default function ManagerAlerts() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [viewAlert, setViewAlert] = useState(null);

  // CREATE ALERT
  const [createOpen, setCreateOpen] = useState(false);
  const [newAlert, setNewAlert] = useState({
    type: "Warning",
    title: "",
    message: "",
    supervisor: "",
    related: "",
  });

  // FILTERS
  const [typeFilter, setTypeFilter] = useState("All");

  const filteredAlerts = useMemo(() => {
    return alerts.filter(
      (a) => typeFilter === "All" || a.type === typeFilter
    );
  }, [alerts, typeFilter]);

  // STATUS UPDATE
  const updateStatus = (id, status) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status } : a
      )
    );
  };

  // SEND ALERT
  const sendAlert = () => {
    if (!newAlert.supervisor || !newAlert.title) return;

    const alert = {
      id: `ALT-${Math.floor(Math.random() * 1000)}`,
      ...newAlert,
      date: new Date().toISOString().split("T")[0],
      status: "Unread",
      createdBy: "Manager",
    };

    setAlerts((prev) => [alert, ...prev]);
    setCreateOpen(false);
    setNewAlert({
      type: "Warning",
      title: "",
      message: "",
      supervisor: "",
      related: "",
    });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} mb={2}>
        Alerts & Issues – Manager
      </Typography>

      {/* CREATE ALERT */}
      <Button
        variant="contained"
        startIcon={<SendIcon />}
        sx={{ mb: 2 }}
        onClick={() => setCreateOpen(true)}
      >
        Send Alert to Supervisor
      </Button>

      {/* FILTER */}
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} md={3}>
          <TextField
            select
            fullWidth
            size="small"
            label="Alert Type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <MenuItem value="All">All</MenuItem>
            <MenuItem value="Critical">Critical</MenuItem>
            <MenuItem value="Warning">Warning</MenuItem>
            <MenuItem value="Info">Info</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      {/* TABLE */}
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
        <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
          <Box component="tr">
            {["ID", "Type", "Title", "Supervisor", "Date", "Status", "Actions"].map(
              (h) => (
                <Box key={h} component="th" sx={{ p: 1.5, fontWeight: 700 }}>
                  {h}
                </Box>
              )
            )}
          </Box>
        </Box>

        <Box component="tbody">
          {filteredAlerts.map((a) => (
            <Box key={a.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
              <Box component="td" sx={{ p: 1.5 }}>{a.id}</Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip label={a.type} color={alertColor(a.type)} size="small" />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>{a.title}</Box>
              <Box component="td" sx={{ p: 1.5 }}>{a.supervisor}</Box>
              <Box component="td" sx={{ p: 1.5 }}>{a.date}</Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip label={a.status} color={statusColor(a.status)} size="small" />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <IconButton onClick={() => setViewAlert(a)}>
                  <VisibilityIcon />
                </IconButton>

                {a.status === "Unread" && (
                  <IconButton onClick={() => updateStatus(a.id, "Acknowledged")}>
                    <DoneAllIcon color="info" />
                  </IconButton>
                )}

                {a.type === "Critical" && a.status !== "Resolved" && (
                  <IconButton onClick={() => alert("Escalated to Admin")}>
                    <PriorityHighIcon color="error" />
                  </IconButton>
                )}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* VIEW ALERT */}
      <Dialog open={!!viewAlert} onClose={() => setViewAlert(null)} fullWidth>
        <DialogTitle>Alert Details</DialogTitle>
        <DialogContent dividers>
          {viewAlert && (
            <List>
              <ListItem><b>Supervisor:</b> {viewAlert.supervisor}</ListItem>
              <ListItem><b>Title:</b> {viewAlert.title}</ListItem>
              <ListItem><b>Message:</b> {viewAlert.message}</ListItem>
              <ListItem><b>Status:</b> {viewAlert.status}</ListItem>
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewAlert(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* CREATE ALERT DIALOG */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth>
        <DialogTitle>Send Alert to Supervisor</DialogTitle>
        <DialogContent dividers>
          <TextField
            select
            fullWidth
            label="Supervisor"
            value={newAlert.supervisor}
            onChange={(e) => setNewAlert({ ...newAlert, supervisor: e.target.value })}
            sx={{ mb: 2 }}
          >
            {supervisors.map((s) => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label="Alert Type"
            value={newAlert.type}
            onChange={(e) => setNewAlert({ ...newAlert, type: e.target.value })}
            sx={{ mb: 2 }}
          >
            <MenuItem value="Critical">Critical</MenuItem>
            <MenuItem value="Warning">Warning</MenuItem>
            <MenuItem value="Info">Info</MenuItem>
          </TextField>

          <TextField
            fullWidth
            label="Title"
            value={newAlert.title}
            onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Message"
            value={newAlert.message}
            onChange={(e) => setNewAlert({ ...newAlert, message: e.target.value })}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={sendAlert}>
            Send Alert
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
