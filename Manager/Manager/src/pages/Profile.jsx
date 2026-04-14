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
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import WorkIcon from "@mui/icons-material/Work";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import LockIcon from "@mui/icons-material/Lock";
import HistoryIcon from "@mui/icons-material/History";
import ListIcon from "@mui/icons-material/List";

/* ---------------- MOCK MANAGER DATA ---------------- */
const mockManager = {
  name: "Ravi Kumar",
  role: "Manager",
  email: "ravi.kumar@example.com",
  phone: "+91 98765 43210",
  employeeId: "MGR-001",
  location: "Hyderabad, Telangana",
  colos: ["COLO A", "COLO B"],
  joinedOn: "2023-04-15",
  profilePic: "",

  loginHistory: [
    { date: "2025-12-06 09:12 AM", device: "Chrome - Windows" },
    { date: "2025-12-05 08:54 PM", device: "Mobile - Android" },
    { date: "2025-12-04 10:22 AM", device: "Chrome - Windows" },
  ],

  activityLogs: [
    "Reviewed attendance for COLO A",
    "Escalated issue ISS-102",
    "Approved supervisor report",
    "Changed password",
  ],
};

export default function ManagerProfile() {
  const [user, setUser] = useState(mockManager);
  const [isEditing, setIsEditing] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  /* ---------- IMAGE UPLOAD ---------- */
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setUser((prev) => ({ ...prev, profilePic: preview }));
    }
  };

  const handleChange = (field, value) => {
    setUser((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
    alert("Profile updated successfully!");
  };

  const handlePasswordChange = () => {
    alert("Password changed successfully!");
    setPasswordDialog(false);
    setNewPassword("");
  };

  return (
    <Box sx={{ background: "#f4f7fc", minHeight: "100vh", p: 3 }}>
      <Box sx={{ maxWidth: 1000, mx: "auto" }}>
        {/* HEADER */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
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
              <Typography variant="h5" fontWeight={700}>
                {user.name}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                <Chip
                  icon={<WorkIcon />}
                  label={user.role}
                  color="primary"
                  variant="outlined"
                  size="small"
                />
                <Chip
                  icon={<BadgeIcon />}
                  label={user.employeeId}
                  variant="outlined"
                  size="small"
                />
              </Box>
            </Box>
          </Box>

          <Button
            variant={isEditing ? "contained" : "outlined"}
            startIcon={isEditing ? <SaveIcon /> : <EditIcon />}
            onClick={isEditing ? handleSaveProfile : () => setIsEditing(true)}
          >
            {isEditing ? "Save Profile" : "Edit Profile"}
          </Button>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* BASIC DETAILS */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography fontWeight={600} mb={2}>
                  Personal Details
                </Typography>

                <TextField
                  label="Email"
                  fullWidth
                  size="small"
                  sx={{ mb: 2 }}
                  value={user.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  InputProps={{ readOnly: !isEditing }}
                />

                <TextField
                  label="Phone"
                  fullWidth
                  size="small"
                  sx={{ mb: 2 }}
                  value={user.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  InputProps={{ readOnly: !isEditing }}
                />

                <TextField
                  label="Location"
                  fullWidth
                  size="small"
                  value={user.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  InputProps={{ readOnly: !isEditing }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography fontWeight={600} mb={2}>
                  Work Details
                </Typography>

                <Typography variant="caption">Assigned COLOs</Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
                  {user.colos.map((c) => (
                    <Chip key={c} label={c} size="small" />
                  ))}
                </Box>

                <TextField
                  label="Joined On"
                  fullWidth
                  size="small"
                  sx={{ mt: 2 }}
                  value={user.joinedOn}
                  InputProps={{ readOnly: true }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* LOGIN HISTORY */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography fontWeight={700} mb={2}>
              <HistoryIcon sx={{ mr: 1 }} /> Login History
            </Typography>

            {user.loginHistory.map((l, i) => (
              <Typography key={i}>
                • {l.date} — <b>{l.device}</b>
              </Typography>
            ))}
          </CardContent>
        </Card>

        {/* ACTIVITY LOGS */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography fontWeight={700} mb={2}>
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
          sx={{ mt: 3 }}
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
