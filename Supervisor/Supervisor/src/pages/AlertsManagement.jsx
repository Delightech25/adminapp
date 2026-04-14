import React, { useState } from "react";
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  TextField,
} from "@mui/material";

import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import ErrorIcon from "@mui/icons-material/Error";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import SendIcon from "@mui/icons-material/Send";

/* ---------------- SAMPLE ALERTS ---------------- */
const initialAlerts = [
  {
    id: "ALT-001",
    direction: "USER_TO_SUPERVISOR",
    from: "Helper – Ramesh",
    to: "Supervisor",
    type: "Warning",
    title: "Inventory not submitted",
    message: "Unable to submit inventory due to app issue.",
    date: "2025-12-05",
    status: "Unread",
  },
  {
    id: "ALT-002",
    direction: "SUPERVISOR_TO_USER",
    from: "Supervisor",
    to: "Helper – Suresh",
    type: "Critical",
    title: "Task Not Started",
    message: "You have not started assigned task #87.",
    date: "2025-12-04",
    status: "Unread",
  },
  {
    id: "ALT-003",
    direction: "SYSTEM",
    from: "System",
    to: "Supervisor",
    type: "Info",
    title: "Attendance Drop",
    message: "Attendance dropped below 90% today.",
    date: "2025-12-03",
    status: "Read",
  },
];

/* ---------------- HELPERS ---------------- */
const alertColor = (type) => {
  if (type === "Warning") return "warning";
  if (type === "Critical") return "error";
  if (type === "Info") return "info";
  return "default";
};

const alertIcon = (type) => {
  if (type === "Warning") return <WarningIcon />;
  if (type === "Critical") return <ErrorIcon />;
  if (type === "Info") return <InfoIcon />;
  return <NotificationsActiveIcon />;
};

export default function SupervisorAlerts() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [viewAlert, setViewAlert] = useState(null);
  const [replyText, setReplyText] = useState("");

  const markAsRead = (id) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Read" } : a))
    );
  };

  const deleteAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const sendReplyToUser = () => {
    if (!replyText.trim()) return;

    setAlerts((prev) => [
      {
        id: `ALT-${prev.length + 1}`,
        direction: "SUPERVISOR_TO_USER",
        from: "Supervisor",
        to: viewAlert.from,
        type: "Info",
        title: "Supervisor Response",
        message: replyText,
        date: new Date().toISOString().slice(0, 10),
        status: "Unread",
      },
      ...prev,
    ]);

    setReplyText("");
    setViewAlert(null);
  };

  return (
    <Box sx={{ p: 4, background: "#f5f7fb", minHeight: "100vh" }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Supervisor Alerts & Communication
      </Typography>

      {/* ALERT TABLE */}
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
        <Box component="thead" sx={{ background: "#eef2f7" }}>
          <Box component="tr">
            {["ID", "Direction", "From → To", "Title", "Date", "Status", "Actions"].map(
              (h) => (
                <Box key={h} component="th" sx={{ p: 1.5, textAlign: "left" }}>
                  {h}
                </Box>
              )
            )}
          </Box>
        </Box>

        <Box component="tbody">
          {alerts.map((a) => (
            <Box key={a.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
              <Box component="td" sx={{ p: 1.5 }}>{a.id}</Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip label={a.direction.replaceAll("_", " ")} size="small" />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                {a.from} → {a.to}
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip
                  icon={alertIcon(a.type)}
                  label={a.title}
                  color={alertColor(a.type)}
                  size="small"
                />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>{a.date}</Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip
                  size="small"
                  label={a.status}
                  color={a.status === "Unread" ? "warning" : "success"}
                />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <IconButton onClick={() => setViewAlert(a)}>
                  <VisibilityIcon />
                </IconButton>
                <IconButton onClick={() => markAsRead(a.id)}>✔</IconButton>
                <IconButton onClick={() => deleteAlert(a.id)}>
                  <DeleteIcon color="error" />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* VIEW & RESPOND */}
      <Dialog open={!!viewAlert} onClose={() => setViewAlert(null)} fullWidth>
        <DialogTitle>Alert Details</DialogTitle>
        <DialogContent dividers>
          {viewAlert && (
            <List>
              <ListItem><b>From:</b> {viewAlert.from}</ListItem>
              <ListItem><b>To:</b> {viewAlert.to}</ListItem>
              <ListItem><b>Title:</b> {viewAlert.title}</ListItem>
              <ListItem><b>Message:</b> {viewAlert.message}</ListItem>
              <ListItem><b>Status:</b> {viewAlert.status}</ListItem>
            </List>
          )}

          {/* Supervisor Reply */}
          {viewAlert?.direction === "USER_TO_SUPERVISOR" && (
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Send update to user"
              sx={{ mt: 2 }}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setViewAlert(null)}>Close</Button>

          {viewAlert?.direction === "USER_TO_SUPERVISOR" && (
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              onClick={sendReplyToUser}
            >
              Send Update
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
