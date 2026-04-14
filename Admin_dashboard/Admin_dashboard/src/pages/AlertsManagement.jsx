import React, { useState, useEffect } from "react";
import api from "../api/api";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  IconButton,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
} from "@mui/material";

import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import ErrorIcon from "@mui/icons-material/Error";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";

// ---------------- SAMPLE ALERTS ----------------
// const initialAlerts = [
//   {
//     id: "ALT-001",
//     type: "Warning",
//     title: "Inventory not submitted",
//     message: "COLO A Helpers did not submit inventory today.",
//     related: "Inventory – COLO A",
//     date: "2025-12-05",
//     status: "Unread",
//   },
//   {
//     id: "ALT-002",
//     type: "Critical",
//     title: "Task Overdue",
//     message: "Task #87 in COLO B is overdue by 2 days!",
//     related: "Task – 87",
//     date: "2025-12-04",
//     status: "Unread",
//   },
//   {
//     id: "ALT-003",
//     type: "Info",
//     title: "Suggestion Generated",
//     message: "System generated a new suggestion for COLO A tasks.",
//     related: "AI Suggestion",
//     date: "2025-12-03",
//     status: "Read",
//   },
//   {
//     id: "ALT-004",
//     type: "System",
//     title: "Report Generated",
//     message: "Monthly report for COLO C is ready to download.",
//     related: "Reports",
//     date: "2025-12-01",
//     status: "Read",
//   },
// ];

// ---------------- COLOR & ICON HELPERS ----------------
// const alertColor = (type) => {
//   switch (type) {
//     case "Warning":
//       return "warning";
//     case "Critical":
//       return "error";
//     case "Info":
//       return "info";
//     case "System":
//       return "default";
//     default:
//       return "default";
//   }
// };

// const alertIcon = (type) => {
//   switch (type) {
//     case "Warning":
//       return <WarningIcon color="warning" />;
//     case "Critical":
//       return <ErrorIcon color="error" />;
//     case "Info":er
//       return <InfoIcon color="info" />;
//     case "System":
//       return <NotificationsActiveIcon />;
//     default:
//       return <NotificationsActiveIcon />;
//   }
// };

export default function AlertsManagement() {
  const [alerts, setAlerts] = useState([]);
  const [viewAlert, setViewAlert] = useState(null);
  const [filterType, setFilterType] = useState("All");


  const openView = (alert) => setViewAlert(alert);
  const closeView = () => setViewAlert(null);
  useEffect(() => {
  const fetchAlerts = async () => {
    try {
      const res = await api.get("/api/alerts");
      setAlerts(
        res.data.map(a => ({
          id: a.notification_id,
          type: a.recipient_role || "System",
          title: a.title,
          message: a.message,
          related: a.joining_id || "-",
          date: new Date(a.created_at).toISOString().split("T")[0],
          status: a.is_read ? "Read" : "Unread",
        }))
      );
    } catch (err) {
      console.error("FETCH ALERTS ERROR", err);
    }
  };

  fetchAlerts();
}, []);


  const markAsRead = (alertId) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: "Read" } : a))
    );
  };

  const deleteAlert = (alertId) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };
  const alertColor = (type) => {
  switch (type) {
    case "Warning":
      return "warning";
    case "Critical":
      return "error";
    case "Info":
      return "info";
    default:
      return "default";
  }
};

const alertIcon = (type) => {
  switch (type) {
    case "Warning":
      return <WarningIcon color="warning" />;
    case "Critical":
      return <ErrorIcon color="error" />;
    case "Info":
      return <InfoIcon color="info" />;
    default:
      return <NotificationsActiveIcon />;
  }
};


  return (
  <Box
    sx={{
      maxWidth: "900px",
      margin: "0 auto",
      p: 3
    }}
  >
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Alerts Management
      </Typography>

      {/* TABLE VIEW ONLY */}
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", mt: 2 }}>
        <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
          <Box component="tr">
            {[
              "Alert ID",
              "Type",
              "Title",
              "Related",
              "Date",
              "Status",
              "Actions",
            ].map((h) => (
              <Box
                key={h}
                component="th"
                sx={{
                  p: 1.5,
                  fontWeight: 600,
                  textAlign: h === "Actions" ? "right" : "left",
                }}
              >
                {h}
              </Box>
            ))}
          </Box>
        </Box>

        <Box component="tbody">
          {alerts.map((a) => (
            <Box
              key={a.id}
              component="tr"
              sx={{
                borderBottom: "1px solid #eee",
                "&:hover": { bgcolor: "#fafcff" },
              }}
            >
              <Box component="td" sx={{ p: 1.5 }}>{a.id}</Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip
                  label={a.type}
                  size="small"
                  color={alertColor(a.type)}
                  icon={alertIcon(a.type)}
                />
              </Box>

              <Box component="td" sx={{ p: 1.5 }}>{a.title}</Box>
              <Box component="td" sx={{ p: 1.5 }}>{a.related}</Box>
              <Box component="td" sx={{ p: 1.5 }}>{a.date}</Box>

              <Box component="td" sx={{ p: 1.5 }}>
                <Chip
                  size="small"
                  label={a.status}
                  color={a.status === "Unread" ? "warning" : "success"}
                />
              </Box>

              <Box
                component="td"
                sx={{ p: 1.5, textAlign: "right", whiteSpace: "nowrap" }}
              >
                <IconButton size="small" onClick={() => openView(a)}>
                  <VisibilityIcon />
                </IconButton>

                <IconButton size="small" onClick={() => markAsRead(a.id)}>
                  ✔
                </IconButton>

                <IconButton size="small" onClick={() => deleteAlert(a.id)}>
                  <DeleteIcon color="error" />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* VIEW ALERT POPUP */}
      <Dialog open={!!viewAlert} onClose={closeView} maxWidth="sm" fullWidth>
        <DialogTitle>Alert Details</DialogTitle>
        <DialogContent dividers>
          {viewAlert && (
            <List>
              <ListItem><b>ID:</b> {viewAlert.id}</ListItem>
              <ListItem><b>Type:</b> {viewAlert.type}</ListItem>
              <ListItem><b>Title:</b> {viewAlert.title}</ListItem>
              <ListItem><b>Message:</b> {viewAlert.message}</ListItem>
              <ListItem><b>Related:</b> {viewAlert.related}</ListItem>
              <ListItem><b>Date:</b> {viewAlert.date}</ListItem>
              <ListItem><b>Status:</b> {viewAlert.status}</ListItem>
            </List>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={closeView}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
