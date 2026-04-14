import React, { useEffect, useState } from "react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import api from "../api/api";

const API_URL = "http://localhost:8000/api/users"; // 🔥 backend URL

const cardStyle = {
  borderRadius: "16px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  background: "#ffffff",
};

export default function UserManagement() {
  const isAdmin = true; // later → from JWT role

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const [newUser, setNewUser] = useState({
    emp_id: "",
    name: "",
    role: "",
    email: "",
    location: "",
    password: "",
  });

  /* ================= FETCH USERS ================= */
  // const fetchUsers = async () => {
  //   try {
  //     const token = localStorage.getItem("token");

  //     const res = await fetch(API_URL, {
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //       },
  //     });

  //     const data = await res.json();
  //     setUsers(data);
  //   } catch (err) {
  //     console.error("Failed to fetch users", err);
  //   }
  // };

  const fetchUsers = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    console.log("USERS API RESPONSE 👉", data);

    // ✅ handle both formats
    if (Array.isArray(data)) {
      setUsers(data);
    } else if (Array.isArray(data.users)) {
      setUsers(data.users);
    } else {
      setUsers([]);
    }
  } catch (err) {
    console.error("Failed to fetch users", err);
  }
};

useEffect(() => {
  api.get("/api/users")
    .then((res) => {
      console.log("USERS API RESPONSE:", res.data);
      setUsers(res.data.data);
    })
    .catch((err) => console.error(err));
}, []);



  /* ================= FILTER ================= */
  // const filteredUsers = users.filter((u) => {
  //   const matchSearch =
  //     u.name?.toLowerCase().includes(search.toLowerCase()) ||
  //     u.phone?.includes(search) ||
  //     u.email?.toLowerCase().includes(search.toLowerCase());

  //   const matchRole = roleFilter === "All" || u.role === roleFilter;
  //   const matchStatus = statusFilter === "All" || u.status === statusFilter;

  //   return matchSearch && matchRole && matchStatus;
  // });

const filteredUsers = Array.isArray(users)
  ? users.filter((u) => {
      const matchSearch =
        u.emp_id?.toLowerCase().includes(search.toLowerCase()) || 
        u.role?.toLowerCase().includes(search.toLowerCase()) || 
        u.status?.toLowerCase().includes(search.toLowerCase()) ||
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase());

      const matchRole = roleFilter === "All" || (roleFilter === "admin" && u.role === "Admin") ||
        (roleFilter === "manager" && u.role === "manager") ||
        (roleFilter === "supervisor" && u.role === "Supervisor") ||
        (roleFilter === "worker" && u.role === "worker") ;
      const matchStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && u.is_active) ||
        (statusFilter === "Inactive" && !u.is_active);

      return matchSearch && matchRole && matchStatus;
    })
  : [];


  /* ================= DIALOG HANDLERS ================= */
  const openView = (user) => {
    setSelectedUser(user);
    setDialogMode("view");
    setOpenDialog(true);
  };

  const openEdit = (user) => {
  setSelectedUser(user);
  setNewUser({
    emp_id: user.emp_id,
    name: user.name,
    email: user.email,
    role: user.role,
    password: "",
  });
  setDialogMode("edit");
  setOpenDialog(true);
};

  const openDelete = (user) => {
    setSelectedUser(user);
    setDialogMode("delete");
    setOpenDialog(true);
  };

  const openCreate = () => {
    setNewUser({
      name: "",
      role: "",
      phone: "",
      email: "",
      location: "",
      status: "Active",
    });
    setDialogMode("create");
    setOpenDialog(true);
  };

  const closeDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
  };

  /* ================= SAVE (CREATE / EDIT) ================= */
  const saveUser = async () => {
    const token = localStorage.getItem("token");

    try {
      if (dialogMode === "create") {
        await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newUser),
        });
      }

      if (dialogMode === "edit") {
        await fetch(`${API_URL}/${selectedUser.emp_id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
         body: JSON.stringify({
  role: newUser.role,
}),

        });
      }
      fetchUsers();
      setOpenDialog(false);
    } catch (err) {
      console.error("Save failed", err);
    }
  };

  /* ================= DELETE ================= */
  const deleteUser = async () => {
    const token = localStorage.getItem("token");

    try {
      await fetch(`${API_URL}/${selectedUser.emp_id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchUsers();
      setOpenDialog(false);
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  return (
  <Box sx={{ background: "#e8f1ff", minHeight: "100vh", p: 3 }}>
    <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
      User Management
    </Typography>

    <Card sx={cardStyle}>
      <CardContent>
        {/* HEADER */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="h6">Users</Typography>

          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              sx={{ borderRadius: "20px" }}
              onClick={openCreate}
            >
              Add User
            </Button>
          )}
        </Box>

        {/* FILTERS */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search"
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
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="manager">Manager</MenuItem>
                <MenuItem value="supervisor">Supervisor</MenuItem>
                <MenuItem value="worker">Worker</MenuItem>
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
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Emp ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredUsers.map((row) => (
              <TableRow key={row.emp_id}>
                <TableCell>{row.emp_id}</TableCell>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.email}</TableCell>
                <TableCell>
                  <Chip label={row.role} size="small" />
                </TableCell>
                <TableCell>
                  <Chip
                    label={row.is_active ? "Active" : "Inactive"}
                    size="small"
                    color={row.is_active ? "success" : "default"}
                  />
                </TableCell>
                <TableCell align="center">
                  <IconButton onClick={(row) => openView(row )}>
                    <VisibilityIcon />
                  </IconButton>

                  {isAdmin && (
                    <>
                      <IconButton onClick={(row) => openEdit(row)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={(row) => openDelete(row)}>
                        <DeleteIcon color="error" />
                      </IconButton>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    {/* DIALOG */}
    <Dialog open={openDialog} onClose={closeDialog} fullWidth>
      <DialogTitle>{dialogMode?.toUpperCase()} USER</DialogTitle>

      <DialogContent>
        {(dialogMode === "create" || dialogMode === "edit") && (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="EMP ID"
                fullWidth
                value={newUser.emp_id}
                onChange={(e) =>
                  setNewUser({ ...newUser, emp_id: e.target.value })
                }
                disabled={dialogMode === "edit"}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="NAME"
                fullWidth
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="EMAIL"
                fullWidth
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
              />
            </Grid>

            {dialogMode === "create" && (
              <Grid item xs={12}>
                <TextField
                  label="PASSWORD"
                  type="password"
                  fullWidth
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={newUser.role}
                  label="Role"
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value })
                  }
                >
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="manager">Manager</MenuItem>
                  <MenuItem value="supervisor">Supervisor</MenuItem>
                  <MenuItem value="worker">Worker</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        )}

        {dialogMode === "delete" && (
          <Typography>
            Delete <strong>{selectedUser?.name}</strong>?
          </Typography>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={closeDialog}>Cancel</Button>

        {(dialogMode === "create" || dialogMode === "edit") && (
          <Button variant="contained" onClick={saveUser}>
            Save
          </Button>
        )}

        {dialogMode === "delete" && (
          <Button color="error" variant="contained" onClick={deleteUser}>
            Delete
          </Button>
        )}
      </DialogActions>
    </Dialog>
  </Box>
);
}