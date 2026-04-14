import React, { useState, useMemo, useEffect } from "react";
import api from "../api/api";

import {
  Box,
  Typography,
  TextField,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  Divider,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Rating,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import DocumentScannerIcon from "@mui/icons-material/DocumentScanner";
import CloseIcon from "@mui/icons-material/Close";

export default function WorkerManagement() {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [dialogMode, setDialogMode] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const [formWorker, setFormWorker] = useState({
    emp_id: "",
    username: "",
    role: "",
    vendor: "",
    colo: "",
    hall: "",
    status: "Active",
    rating: 3,
  });

  // -------------------------------------------------
  // FETCH WORKERS FROM BACKEND
  // -------------------------------------------------
  useEffect(() => {
    api
      .get("/api/workers")
      .then((res) => {
        const mapped = res.data.data.map((w) => ({
          ...w,
          vendor: "N/A",
          colo: "N/A",
          hall: "N/A",
          rating: 0,
          documents: [],
          attendance: [],
          onboarding: {
            profileCompleted: false,
            documentsUploaded: false,
            compliance: "Pending",
            lastUpdated: w.created_at?.slice(0, 10),
          },
          status: w.is_active ? "Active" : "Inactive",
        }));

        setWorkers(mapped);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Workers API error:", err);
        setLoading(false);
      });
  }, []);

  // -------------------------------------------------
  // SEARCH FILTER (SAFE)
  // -------------------------------------------------
  const filteredWorkers = useMemo(() => {
    const s = search.toLowerCase();
    return workers.filter(
      (w) =>
        w.username?.toLowerCase().includes(s) ||
        w.emp_id?.toLowerCase().includes(s) ||
        w.role?.toLowerCase().includes(s)
    );
  }, [search, workers]);

  // -------------------------------------------------
  // DIALOG HANDLERS
  // -------------------------------------------------
  const handleOpenView = (worker) => {
    setSelectedWorker(worker);
    setDialogMode("view");
    setOpenDialog(true);
  };

  const handleOpenCreate = () => {
    setFormWorker({
      emp_id: `WRK-${Date.now()}`,
      username: "",
      role: "",
      vendor: "",
      colo: "",
      hall: "",
      status: "Active",
      rating: 3,
    });
    setDialogMode("create");
    setOpenDialog(true);
  };

  const handleOpenEdit = (worker) => {
    setSelectedWorker(worker);
    setFormWorker({ ...worker });
    setDialogMode("edit");
    setOpenDialog(true);
  };

  const handleOpenDelete = (worker) => {
    setSelectedWorker(worker);
    setDialogMode("delete");
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedWorker(null);
    setDialogMode(null);
  };

  // -------------------------------------------------
  // SAVE / DELETE (UI ONLY)
  // -------------------------------------------------
  // 
  
  const handleSaveWorker = () => {
  if (!formWorker.username) {
    alert("Name is required");
    return;
  }

  // CREATE WORKER (DB)
  if (dialogMode === "create") {
    api
      .post("/api/workers", {
        emp_id: formWorker.emp_id,
        username: formWorker.username,
        email: `${formWorker.emp_id}@company.com`,
      })
      .then((res) => {
        setWorkers((prev) => [...prev, res.data.data]);
        handleCloseDialog();
      })
      .catch((err) => {
        console.error("Create worker failed", err);
        alert("Failed to create worker");
      });
  }


  // UPDATE WORKER (DB)
  if (dialogMode === "edit") {
    api
      .put(`/api/workers/${formWorker.emp_id}`, {
        username: formWorker.username,
        is_active: formWorker.status === "Active",
      })
      .then((res) => {
        setWorkers((prev) =>
          prev.map((w) =>
            w.emp_id === res.data.data.emp_id ? res.data.data : w
          )
        );
        handleCloseDialog();
      })
      .catch((err) => {
        console.error("Update worker failed", err);
        alert("Failed to update worker");
      });
  }

  // Delete Worker (DB)
  if (dialogMode === "delete") {
    api
      .delete(`/api/workers/${selectedWorker.emp_id}`)    
      .then(() => {
        setWorkers((prev) =>
          prev.filter((w) => w.emp_id !== selectedWorker.emp_id)
        );
        handleCloseDialog();
      })
      .catch((err) => {
        console.error("Delete worker failed", err);
        alert("Failed to delete worker");
      });
  } 
};  



  // -------------------------------------------------
  // RENDER
  // -------------------------------------------------
  if (loading) {
    return <Typography>Loading workers...</Typography>;
  }

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 18px rgba(0,0,0,0.08)",
        }}
      >
        {/* HEADER */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Worker Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenCreate}
          >
            Add Worker
          </Button>
        </Box>

        {/* SEARCH */}
        <TextField
          fullWidth
          size="small"
          label="Search Worker"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3, maxWidth: 400 }}
        />

        {/* TABLE */}
        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
            <Box component="tr">
              {["ID", "Name", "Role", "Rating", "Status", "Actions"].map((h) => (
                <Box key={h} component="th" sx={{ p: 1.5 }}>
                  {h}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="tbody">
            {filteredWorkers.map((w) => (
              <Box component="tr" key={w.emp_id}>
                <Box component="td" sx={{ p: 1.5 }}>{w.emp_id}</Box>
                <Box component="td" sx={{ p: 1.5 }}>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Avatar>{w.username?.[0]}</Avatar>
                    {w.username}
                  </Box>
                </Box>
                <Box component="td" sx={{ p: 1.5 }}>{w.role}</Box>
                <Box component="td" sx={{ p: 1.5 }}>
                  <Rating value={w.rating} readOnly size="small" />
                </Box>
                <Box component="td" sx={{ p: 1.5 }}>
                  <Chip label={w.status} color={w.status === "Active" ? "success" : "default"} />
                </Box>
                <Box component="td" sx={{ p: 1.5 }}>
                  <IconButton onClick={() => handleOpenView(w)}><VisibilityIcon /></IconButton>
                  <IconButton onClick={() => handleOpenEdit(w)}><EditIcon /></IconButton>
                  <IconButton onClick={() => handleOpenDelete(w)}><DeleteIcon color="error" /></IconButton>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* VIEW DIALOG */}
        {selectedWorker && (
          <Dialog open={dialogMode === "view"} onClose={handleCloseDialog} maxWidth="md" fullWidth>
            <DialogTitle>
              Worker Profile
              <IconButton onClick={handleCloseDialog} sx={{ float: "right" }}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Typography><b>Name:</b> {selectedWorker.username}</Typography>
              <Typography><b>Role:</b> {selectedWorker.role}</Typography>
              <Typography><b>Status:</b> {selectedWorker.status}</Typography>
              <Typography color="gray" sx={{ mt: 2 }}>
                Attendance, documents, onboarding will be linked in next modules.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Close</Button>
            </DialogActions>
          </Dialog>
        )}

        {/* CREATE / EDIT */}
        <Dialog open={dialogMode === "create" || dialogMode === "edit"} onClose={handleCloseDialog}>
          <DialogTitle>{dialogMode === "create" ? "Add Worker" : "Edit Worker"}</DialogTitle>
          <DialogContent dividers>
            <TextField
              fullWidth
              label="Name"
              value={formWorker.username}
              onChange={(e) => setFormWorker({ ...formWorker, username: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Role"
              value={formWorker.role}
              onChange={(e) => setFormWorker({ ...formWorker, role: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveWorker}>Save</Button>
          </DialogActions>
        </Dialog>

        {/* DELETE */}
        
        <Dialog open={dialogMode === "delete"} onClose={handleCloseDialog}>
          <DialogTitle>Delete Worker</DialogTitle>
          <DialogContent>
            Are you sure you want to delete <b>{selectedWorker?.username}</b>?
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button variant="contained" color="error" onClick={() => {
              setWorkers((prev) =>
                prev.filter((w) => w.emp_id !== selectedWorker.emp_id)
              );
              handleCloseDialog();
            }}>Delete</Button>  
            {/* <Button color="error" variant="contained" onClick={handleConfirmDelete}>Delete</Button> */}
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
