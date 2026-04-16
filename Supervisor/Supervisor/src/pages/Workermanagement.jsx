import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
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
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DocumentScannerIcon from "@mui/icons-material/DocumentScanner";
import CloseIcon from "@mui/icons-material/Close";

/* ================= SUPERVISOR CONTEXT ================= */
// const supervisorContext = {
//   name: "Anita Sharma",
//   colo: "COLO A",
// };

// /* ================= WORKER DATA ================= */
// const initialWorkers = [
//   {
//     id: "WRK-101",
//     name: "Ravi Kumar",
//     role: "Helper",
//     vendor: "Delightech Vendor Services",
//     colo: "COLO A",
//     hall: "Hall 1",
//     status: "Active",
//     rating: 4.2,
//     documents: [
//       { name: "Aadhar Card", status: "Verified" },
//       { name: "Police Verification", status: "Pending" },
//     ],
//     onboarding: {
//       profileCompleted: true,
//       documentsUploaded: true,
//       compliance: "Pending",
//       lastUpdated: "2025-12-01",
//     },
//   },
//   {
//     id: "WRK-102",
//     name: "Suresh Das",
//     role: "Helper",
//     vendor: "Delightech Vendor Services",
//     colo: "COLO A",
//     hall: "Hall 2",
//     status: "Inactive",
//     rating: 3.6,
//     documents: [{ name: "Aadhar Card", status: "Verified" }],
//     onboarding: {
//       profileCompleted: true,
//       documentsUploaded: false,
//       compliance: "Pending",
//       lastUpdated: "2025-11-29",
//     },
//   },
// ];

/* ================= MAIN COMPONENT ================= */
export default function SupervisorWorkerManagement() {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dialogMode, setDialogMode] = useState(null); // view | edit
  const [selectedWorker, setSelectedWorker] = useState(null);

  const [supervisorInfo, setSupervisorInfo] = useState({});
  const [supervisorContext, setSupervisorContext] = useState({});
  const [formWorker, setFormWorker] = useState({
    hall: "",
    status: "Active",
    rating: 3,
  });

  /* ================= FILTERED WORKERS ================= */
  const visibleWorkers = useMemo(() => {
    return workers.filter((w) => {
      const matchesColo = w.colo === supervisorContext.colo;
      const matchesSearch =
        w.name.toLowerCase().includes(search.toLowerCase()) ||
        w.id.toLowerCase().includes(search.toLowerCase()) ||
        w.hall.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || w.status === statusFilter;

      return matchesColo && matchesSearch && matchesStatus;
    });
  }, [workers, search, statusFilter]);

  /* ================= HANDLERS ================= */
  const openView = (worker) => {
    setSelectedWorker(worker);
    setDialogMode("view");
  };

  const openEdit = (worker) => {
    setSelectedWorker(worker);
    setFormWorker({
      hall: worker.hall,
      status: worker.status,
      rating: worker.rating,
    });
    setDialogMode("edit");
  };

  const closeDialog = () => {
    setDialogMode(null);
    setSelectedWorker(null);
  };

const saveEdit = async () => {
  try {
    await axios.put(`/api/users/workers/${selectedWorker.id}`, formWorker);

    // Refresh list
    fetchWorkers();

    closeDialog();
  } catch (err) {
    console.error("Error updating worker:", err);
  }
};


  useEffect(() => {
  fetchWorkers();
}, []);

const fetchWorkers = async () => {
  try {
    const supervisor_id = 1; // ⚠️ replace with logged-in user ID

    const res = await axios.get(
      `/api/users/supervisor/${supervisor_id}/workers`
    );

    setWorkers(res.data);
  } catch (err) {
    console.error("Error fetching workers:", err);
  }
};

  /* ================= RENDER ================= */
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
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
          My Team – Workers ({supervisorContext.colo})
        </Typography>

        {/* SEARCH + STATUS FILTER */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              label="Search worker..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={statusFilter}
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
              {["ID", "Name", "Location", "Rating", "Status", "Actions"].map(
                (h) => (
                  <Box key={h} component="th" sx={{ p: 1.5, fontWeight: 700 }}>
                    {h}
                  </Box>
                )
              )}
            </Box>
          </Box>

          <Box component="tbody">
            {visibleWorkers.map((w) => (
              <Box
                component="tr"
                key={w.id}
                sx={{
                  borderBottom: "1px solid #eee",
                  "&:hover": { bgcolor: "#fafcff" },
                }}
              >
                <Box component="td" sx={{ p: 1.5 }}>{w.id}</Box>

                <Box component="td" sx={{ p: 1.5 }}>
                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Avatar>{w.name[0]}</Avatar>
                    {w.name}
                  </Box>
                </Box>

                <Box component="td" sx={{ p: 1.5 }}>
                  {w.colo} / {w.hall}
                </Box>

                <Box component="td" sx={{ p: 1.5 }}>
                  <Rating value={w.rating} readOnly size="small" />
                </Box>

                <Box component="td" sx={{ p: 1.5 }}>
                  <Chip
                    label={w.status}
                    size="small"
                    color={w.status === "Active" ? "success" : "default"}
                  />
                </Box>

                <Box component="td" sx={{ p: 1.5 }}>
                  <IconButton onClick={() => openView(w)}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton onClick={() => openEdit(w)}>
                    <EditIcon />
                  </IconButton>
                </Box>
              </Box>
            ))}

            {visibleWorkers.length === 0 && (
              <Box component="tr">
                <Box component="td" colSpan={6} sx={{ p: 2, textAlign: "center", color: "gray" }}>
                  No workers found.
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      {/* EDIT DIALOG */}
      <Dialog open={dialogMode === "edit"} onClose={closeDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Worker</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Hall / Area"
                fullWidth
                value={formWorker.hall}
                onChange={(e) =>
                  setFormWorker({ ...formWorker, hall: e.target.value })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={formWorker.status}
                  onChange={(e) =>
                    setFormWorker({ ...formWorker, status: e.target.value })
                  }
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Typography>Performance Rating</Typography>
              <Rating
                value={formWorker.rating}
                precision={0.5}
                onChange={(_, value) =>
                  setFormWorker({ ...formWorker, rating: value || 0 })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button variant="contained" onClick={saveEdit}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
