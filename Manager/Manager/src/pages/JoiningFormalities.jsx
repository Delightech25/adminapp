import React, { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  MenuItem,
  IconButton,
  Chip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Button
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";

// ------------------ DUMMY DATA ------------------
const initialStaff = [
  {
    id: "JF-101",
    name: "Ravi Kumar",
    role: "Helper",
    vendor: "CleanPro Pvt Ltd",
    progress: 60,
    joinDate: "2025-12-01",
    documents: { aadhaar: "Submitted", pan: "Submitted", medical: "Pending" },
    training: { safety: true, fire: false },
    access: { idCard: false }
  },
  {
    id: "JF-102",
    name: "Anita Sharma",
    role: "Supervisor",
    vendor: "MetroClean Services",
    progress: 100,
    joinDate: "2025-12-02",
    documents: { aadhaar: "Submitted", pan: "Submitted", medical: "Submitted" },
    training: { safety: true, fire: true },
    access: { idCard: true }
  }
];

// ------------------ STATUS HELPER ------------------
const getStatus = (progress) => {
  if (progress === 100) return "Completed";
  if (progress >= 30) return "In Progress";
  return "Pending";
};

const statusColor = (status) => {
  if (status === "Completed") return "success";
  if (status === "In Progress") return "warning";
  return "error";
};

// ------------------ COMPONENT ------------------
export default function JoiningFormalitiesManagement() {
  const [staff] = useState(initialStaff);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedPerson, setSelectedPerson] = useState(null);

  // ------------------ FILTER LOGIC ------------------
  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase());

      const matchRole = roleFilter === "All" || s.role === roleFilter;

      const status = getStatus(s.progress);
      const matchStatus = statusFilter === "All" || status === statusFilter;

      return matchSearch && matchRole && matchStatus;
    });
  }, [staff, search, roleFilter, statusFilter]);

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box sx={{ maxWidth: "1200px", mx: "auto", p: 3, bgcolor: "white", borderRadius: 3 }}>
        <Typography variant="h4" fontWeight={800} mb={3}>
          Joining Formalities – Manager View
        </Typography>

        {/* FILTERS */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search by Name / ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Helper">Helper</MenuItem>
              <MenuItem value="Supervisor">Supervisor</MenuItem>
            </TextField>
          </Grid>

          {/* ✅ NEW STATUS FILTER */}
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {/* TABLE */}
        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f1f3f8" }}>
            <Box component="tr">
              {["ID", "Name", "Role", "Vendor", "Progress", "Status", "Join Date", "View"].map((h) => (
                <Box key={h} component="th" sx={{ p: 1.5, fontWeight: 700 }}>
                  {h}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="tbody">
            {filteredStaff.map((p) => {
              const status = getStatus(p.progress);
              return (
                <Box key={p.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
                  <Box component="td" sx={{ p: 1.3 }}>{p.id}</Box>
                  <Box component="td" sx={{ p: 1.3 }}>{p.name}</Box>
                  <Box component="td" sx={{ p: 1.3 }}>{p.role}</Box>
                  <Box component="td" sx={{ p: 1.3 }}>{p.vendor}</Box>

                  <Box component="td" sx={{ p: 1.3, width: 160 }}>
                    <LinearProgress variant="determinate" value={p.progress} />
                  </Box>

                  <Box component="td" sx={{ p: 1.3 }}>
                    <Chip label={status} color={statusColor(status)} size="small" />
                  </Box>

                  <Box component="td" sx={{ p: 1.3 }}>{p.joinDate}</Box>

                  <Box component="td" sx={{ p: 1.3 }}>
                    <IconButton onClick={() => setSelectedPerson(p)}>
                      <VisibilityIcon />
                    </IconButton>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* VIEW DIALOG */}
        <Dialog open={!!selectedPerson} onClose={() => setSelectedPerson(null)} fullWidth maxWidth="md">
          <DialogTitle>
            Onboarding Details
            <IconButton sx={{ float: "right" }} onClick={() => setSelectedPerson(null)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            {selectedPerson && (
              <>
                <Typography fontWeight={700}>
                  {selectedPerson.name} ({selectedPerson.role})
                </Typography>
                <Typography color="gray">Vendor: {selectedPerson.vendor}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography fontWeight={600}>Documents</Typography>
                {Object.entries(selectedPerson.documents).map(([k, v]) => (
                  <Chip
                    key={k}
                    label={`${k}: ${v}`}
                    color={v === "Submitted" ? "success" : "warning"}
                    sx={{ mr: 1, mt: 1 }}
                  />
                ))}

                <Button
                  variant="contained"
                  color="success"
                  fullWidth
                  sx={{ mt: 3 }}
                >
                  Approve & Activate
                </Button>
              </>
            )}
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
}
