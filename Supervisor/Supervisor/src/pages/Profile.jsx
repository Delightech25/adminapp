import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Avatar,
  TextField,
  Chip,
  Button,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import BadgeIcon from "@mui/icons-material/Badge";
import PhoneIcon from "@mui/icons-material/Phone";
import WorkIcon from "@mui/icons-material/Work";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import LockIcon from "@mui/icons-material/Lock";
import HistoryIcon from "@mui/icons-material/History";
import ListIcon from "@mui/icons-material/List";

/* ================= MOCK SUPERVISOR DATA ================= */
const mockSupervisor = {
  name: "Anita Sharma",
  role: "Supervisor",
  email: "anita.sharma@example.com",
  phone: "+91 98765 11111",
  employeeId: "SUP-021",
  colo: "COLO A",
  shift: "08:00 AM – 05:00 PM",
  joinedOn: "2022-09-10",
  profilePic: "",

  loginHistory: [
    { date: "2025-12-06 08:45 AM", device: "Chrome - Windows" },
    { date: "2025-12-05 07:30 PM", device: "Mobile - Android" },
  ],

  activityLogs: [
    "Assigned task TASK-104",
    "Verified worker attendance",
    "Closed task TASK-098",
  ],
};

export default function SupervisorProfile() {
  const [user, setUser] = useState(mockSupervisor);
  const [isEditing, setIsEditing] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  /* ================= IMAGE UPLOAD ================= */
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUser((prev) => ({
        ...prev,
        profilePic: URL.createObjectURL(file),
      }));
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    alert("Profile updated successfully");
  };

  const handlePasswordChange = () => {
    alert("Password changed successfully");
    setPasswordDialog(false);
    setNewPassword("");
  };

  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "900px",
          mx: "auto",
          p: 3,
          bgcolor: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        {/* HEADER */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <label htmlFor="profile-upload">
              <Avatar
                src={user.profilePic}
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: "#1E88E5",
                  cursor: "pointer",
                  fontSize: 28,
                }}
              >
                {!user.profilePic && user.name.charAt(0)}
              </Avatar>
            </label>

            <input
              id="profile-upload"
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageUpload}
            />

            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {user.name}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                <Chip
                  icon={<WorkIcon />}
                  label={user.role}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  icon={<BadgeIcon />}
                  label={user.employeeId}
                  size="small"
                  variant="outlined"
                />
              </Box>
            </Box>
          </Box>

          <Button
            variant={isEditing ? "contained" : "outlined"}
            startIcon={isEditing ? <SaveIcon /> : <EditIcon />}
            onClick={isEditing ? handleSave : () => setIsEditing(true)}
            sx={{ borderRadius: "999px", textTransform: "none" }}
          >
            {isEditing ? "Save" : "Edit"}
          </Button>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* MAIN INFO */}
        <Grid container spacing={3}>
          {/* Contact */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography sx={{ fontWeight: 600, mb: 2 }}>
                  Contact Information
                </Typography>

                <TextField
                  label="Email"
                  fullWidth
                  size="small"
                  value={user.email}
                  InputProps={{ readOnly: true }}
                  sx={{ mb: 2 }}
                />

                <TextField
                  label="Phone"
                  fullWidth
                  size="small"
                  value={user.phone}
                  onChange={(e) =>
                    setUser({ ...user, phone: e.target.value })
                  }
                  InputProps={{ readOnly: !isEditing }}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Work Info */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography sx={{ fontWeight: 600, mb: 2 }}>
                  Work Information
                </Typography>

                <Typography variant="caption">Assigned COLO</Typography>
                <Box sx={{ mt: 1 }}>
                  <Chip label={user.colo} variant="outlined" size="small" />
                </Box>

                <TextField
                  label="Shift"
                  fullWidth
                  size="small"
                  value={user.shift}
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 2 }}
                />

                <TextField
                  label="Joined On"
                  fullWidth
                  size="small"
                  value={user.joinedOn}
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 2 }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* LOGIN HISTORY */}
        <Card sx={{ borderRadius: 3, mt: 3 }}>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 2 }}>
              <HistoryIcon sx={{ mr: 1 }} /> Login History
            </Typography>
            {user.loginHistory.map((h, i) => (
              <Typography key={i}>
                • {h.date} — <b>{h.device}</b>
              </Typography>
            ))}
          </CardContent>
        </Card>

        {/* ACTIVITY LOGS */}
        <Card sx={{ borderRadius: 3, mt: 3 }}>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 2 }}>
              <ListIcon sx={{ mr: 1 }} /> Activity Logs
            </Typography>
            {user.activityLogs.map((log, i) => (
              <Typography key={i}>• {log}</Typography>
            ))}
          </CardContent>
        </Card>

        {/* CHANGE PASSWORD */}
        <Button
          variant="outlined"
          fullWidth
          sx={{ mt: 3, borderRadius: "12px" }}
          startIcon={<LockIcon />}
          onClick={() => setPasswordDialog(true)}
        >
          Change Password
        </Button>

        {/* PASSWORD DIALOG */}
        <Dialog open={passwordDialog} onClose={() => setPasswordDialog(false)}>
          <DialogTitle>Change Password</DialogTitle>
          <DialogContent>
            <TextField
              label="New Password"
              type="password"
              fullWidth
              sx={{ mt: 1 }}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPasswordDialog(false)}>Cancel</Button>
            <Button variant="contained" onClick={handlePasswordChange}>
              Update
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
