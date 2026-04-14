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

// ----------------------
//  Mock User Data
// ----------------------
const mockUser = {
  name: "Ravi Kumar",
  role: "Facility Admin",
  email: "ravi.kumar@example.com",
  phone: "+91 98765 43210",
  employeeId: "EMP-001",
  location: "Hyderabad, Telangana",
  colos: ["COLO A", "COLO B"],
  shift: "09:00 AM – 06:00 PM",
  joinedOn: "2023-04-15",
  profilePic: "",

  loginHistory: [
    { date: "2025-12-06 09:12 AM", device: "Chrome - Windows" },
    { date: "2025-12-05 08:54 PM", device: "Mobile - Android" },
    { date: "2025-12-05 02:40 PM", device: "Chrome - Windows" },
  ],

  activityLogs: [
    "Updated Inventory in COLO A",
    "Completed Task #105",
    "Approved Worker Document",
    "Changed Password",
  ],
};

export default function Profile() {
  const [user, setUser] = useState(mockUser);
  const [isEditing, setIsEditing] = useState(false);

  const [passwordDialog, setPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  // ------------------------
  // Profile Image Upload
  // ------------------------
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imgUrl = URL.createObjectURL(file);
      setUser((prev) => ({ ...prev, profilePic: imgUrl }));
    }
  };

  const handleChange = (field, value) => {
    setUser((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggleEdit = () => {
    setIsEditing((prev) => !prev);
  };

  // ------------------------
  // Change Password Action
  // ------------------------
  const handlePasswordChange = () => {
    alert("Password updated successfully!");
    setPasswordDialog(false);
    setNewPassword("");
  };

  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "900px",
          margin: "0 auto",
          p: 3,
          bgcolor: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        {/* HEADER */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <label htmlFor="upload-photo">
              <Avatar
                src={user.profilePic}
                sx={{
                  width: 80,
                  height: 80,
                  cursor: "pointer",
                  bgcolor: "#1E88E5",
                  fontSize: 28,
                }}
              >
                {!user.profilePic && user.name.charAt(0)}
              </Avatar>
            </label>

            <input
              id="upload-photo"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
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
            onClick={handleToggleEdit}
            sx={{ borderRadius: "999px", textTransform: "none" }}
          >
            {isEditing ? "Save Profile" : "Edit Profile"}
          </Button>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* MAIN CONTENT */}
        <Grid container spacing={3}>
          {/* Contact Information */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                  Contact Information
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

          {/* Work Info */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                  Work Information
                </Typography>

                <Typography variant="caption">Assigned COLOs</Typography>
                <Box sx={{ mt: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {user.colos.map((c) => (
                    <Chip key={c} label={c} variant="outlined" size="small" />
                  ))}
                </Box>

                <TextField
                  label="Shift"
                  fullWidth
                  size="small"
                  sx={{ mt: 2 }}
                  value={user.shift}
                  onChange={(e) => handleChange("shift", e.target.value)}
                  InputProps={{ readOnly: !isEditing }}
                />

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
        <Card sx={{ borderRadius: 3, mt: 3 }}>
          <CardContent>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, mb: 2, display: "flex", alignItems: "center" }}
            >
              <HistoryIcon sx={{ mr: 1 }} /> Login History
            </Typography>

            {user.loginHistory.map((h, i) => (
              <Typography key={i} sx={{ mb: 1 }}>
                • {h.date} — <b>{h.device}</b>
              </Typography>
            ))}
          </CardContent>
        </Card>

        {/* ACTIVITY LOGS */}
        <Card sx={{ borderRadius: 3, mt: 3 }}>
          <CardContent>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, mb: 2, display: "flex", alignItems: "center" }}
            >
              <ListIcon sx={{ mr: 1 }} /> Activity Logs
            </Typography>

            {user.activityLogs.map((log, i) => (
              <Typography key={i} sx={{ mb: 1 }}>
                • {log}
              </Typography>
            ))}
          </CardContent>
        </Card>

        {/* CHANGE PASSWORD BUTTON */}
        <Button
          variant="outlined"
          fullWidth
          sx={{ mt: 3, py: 1.2, borderRadius: "12px", textTransform: "none" }}
          startIcon={<LockIcon />}
          onClick={() => setPasswordDialog(true)}
        >
          Change Password
        </Button>

        {/* PASSWORD MODAL */}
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
