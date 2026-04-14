import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";
import ProfileIcon from "@mui/icons-material/AccountCircle";
import Profile from "./Profile";

/* ---------------- CARD STYLE ---------------- */

const cardStyle = {
  borderRadius: "16px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  background: "#ffffff",
};

/* ---------------- SAMPLE USERS ---------------- */
const initialUsers = [
  {
    id: 1,
    name: "Ravi Kumar",
    role: "Helper",
    phone: "9876543210",
    email: "ravi@example.com",
    location: "COLO A / Hall 1",
    status: "Active",
  },
  {
    id: 2,
    name: "Anita Sharma",
    role: "Supervisor",
    phone: "9876500011",
    email: "anita@example.com",
    location: "COLO B / Hall 2",
    status: "Active",
  },
  {
    id: 3,
    name: "Manoj Singh",
    role: "Vendor Helper",
    phone: "9876123456",
    email: "manoj@vendor.com",
    location: "COLO A / Hall 3",
    status: "Inactive",
  },
];

export default function ManagerUserManagement() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState(null); // view | edit
  const [selectedUser, setSelectedUser] = useState(null);

  /* ---------------- FILTERS ---------------- */
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());

    const matchRole = roleFilter === "All" || u.role === roleFilter;
    const matchStatus = statusFilter === "All" || u.status === statusFilter;

    return matchSearch && matchRole && matchStatus;
  });

  /* ---------------- ACTIONS ---------------- */
  const openView = (user) => {
    setSelectedUser(user);
    setDialogMode("view");
    setOpenDialog(true);
  };

  const openEdit = (user) => {
    setSelectedUser({ ...user });
    setDialogMode("edit");
    setOpenDialog(true);
  };

  const saveUser = () => {
    setUsers((prev) =>
      prev.map((u) => (u.id === selectedUser.id ? selectedUser : u))
    );
    setOpenDialog(false);
  };

  return (
    <Box sx={{ background: "#e8f1ff", minHeight: "100vh", p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          User Management
        </Typography>

        {/* View Own Profile */}
        {/* <Button
          variant="outlined"
          startIcon={<PersonIcon />}
          onClick={() => {
            window.location.href = "/profile";
          }}
        >
          My Profile
        </Button> */}
      </Box>

      <Card sx={cardStyle}>
        <CardContent>
          {/* FILTERS */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                label="Search by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select
                  value={roleFilter}
                  label="Role"
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="Helper">Helper</MenuItem>
                  <MenuItem value="Supervisor">Supervisor</MenuItem>
                  <MenuItem value="Vendor Helper">Vendor Helper</MenuItem>
                  <MenuItem value="Site Engineer">Site Engineer</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* TABLE */}
          <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
            <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
              <Box component="tr">
                {["Name", "Role", "Email", "Location", "Status", "Action"].map(
                  (head) => (
                    <Box key={head} component="th" sx={{ p: 1.5, fontWeight: 600 }}>
                      {head}
                    </Box>
                  )
                )}
              </Box>
            </Box>

            <Box component="tbody">
              {filteredUsers.map((user) => (
                <Box key={user.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
                  <Box component="td" sx={{ p: 1.5 }}>{user.name}</Box>
                  <Box component="td" sx={{ p: 1.5 }}>
                    <Chip label={user.role} size="small" />
                  </Box>
                  <Box component="td" sx={{ p: 1.5 }}>{user.email}</Box>
                  <Box component="td" sx={{ p: 1.5 }}>{user.location}</Box>
                  <Box component="td" sx={{ p: 1.5 }}>
                    <Chip
                      label={user.status}
                      size="small"
                      color={user.status === "Active" ? "success" : "default"}
                    />
                  </Box>
                  <Box component="td" sx={{ p: 1.5, textAlign: "right" }}>
                    <IconButton onClick={() => openView(user)}>
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                    <IconButton onClick={() => openEdit(user)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* VIEW / EDIT DIALOG */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          {dialogMode === "view" ? "User Details" : "Edit User"}
        </DialogTitle>

        <DialogContent dividers>
          {selectedUser && dialogMode === "view" && (
            <>
              <Typography>Name: {selectedUser.name}</Typography>
              <Typography>Email: {selectedUser.email}</Typography>
              <Typography>Phone: {selectedUser.phone}</Typography>
              <Typography>Role: {selectedUser.role}</Typography>
              <Typography>Location: {selectedUser.location}</Typography>
              <Typography>Status: {selectedUser.status}</Typography>
            </>
          )}

          {selectedUser && dialogMode === "edit" && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={selectedUser.role}
                    label="Role"
                    onChange={(e) =>
                      setSelectedUser({ ...selectedUser, role: e.target.value })
                    }
                  >
                    <MenuItem value="Helper">Helper</MenuItem>
                    <MenuItem value="Supervisor">Supervisor</MenuItem>
                    <MenuItem value="Vendor Helper">Vendor Helper</MenuItem>
                    <MenuItem value="Site Engineer">Site Engineer</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={selectedUser.status}
                    label="Status"
                    onChange={(e) =>
                      setSelectedUser({ ...selectedUser, status: e.target.value })
                    }
                  >
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Close</Button>
          {dialogMode === "edit" && (
            <Button variant="contained" onClick={saveUser}>
              Save
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
