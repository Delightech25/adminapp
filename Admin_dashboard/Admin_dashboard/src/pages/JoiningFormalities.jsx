import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import api from "../api/api";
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
  Button,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/HourglassEmpty";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import CloseIcon from "@mui/icons-material/Close";

// --- Dummy Onboarding Data ---
// const initialStaff = [
//   {
//     id: "JF-101",
//     name: "Ravi Kumar",
//     role: "Helper",
//     vendor: "CleanPro Pvt Ltd",
//     status: "In Progress",
//     progress: 60,
//     documents: {
//       aadhaar: "Submitted",
//       pan: "Submitted",
//       medical: "Pending",
//       police: "Pending",
//       contract: "Submitted"
//     },
//     training: {
//       safety: true,
//       coloRules: true,
//       fire: false,
//       hygiene: false
//     },
//     access: {
//       idCard: false,
//       accessCard: false,
//       appLogin: true
//     },
//     joinDate: "2025-12-01"
//   },
//   {
//     id: "JF-102",
//     name: "Anita Sharma",
//     role: "Supervisor",
//     vendor: "MetroClean Services",
//     status: "Pending",
//     progress: 20,
//     documents: {
//       aadhaar: "Pending",
//       pan: "Submitted",
//       medical: "Pending",
//       police: "Pending",
//       contract: "Submitted"
//     },
//     training: {
//       safety: false,
//       coloRules: false,
//       fire: false,
//       hygiene: false
//     },
//     access: {
//       idCard: false,
//       accessCard: false,
//       appLogin: false
//     },
//     joinDate: "2025-12-02"
//   }
// ];

export default function JoiningFormalitiesManagement() {
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [searchParams] = useSearchParams();


  const [auditLogs, setAuditLogs] = useState([]);
const [auditOpen, setAuditOpen] = useState(false);

  const isCompleted = selectedPerson?.status === "Completed";

const fetchAuditLogs = async (joiningId) => {
  console.log("Fetching audit logs for", joiningId);

  try {
    const res = await api.get(`/api/joining/audit/${joiningId}`);
    console.log("Audit response:", res.data);

    setAuditLogs(res.data);
    setAuditOpen(true);
  } catch (error) {
    console.error("AUDIT FETCH ERROR", error);
  }
};

  const userRole = "Admin"; // later from auth context

  useEffect(() => {
  fetchJoiningData();
}, []);
useEffect(() => {
  const workerId = searchParams.get("worker");

  if (!workerId || staff.length === 0) return;

  const match = staff.find(s => s.id === workerId);

  if (match) {
    setSelectedPerson(match);
    setViewOpen(true);
  }
}, [staff, searchParams]);


const fetchJoiningData = async () => {
  try {
    const res = await api.get("/api/joining");

    const formatted = res.data.map((p) => ({
      id: p.joining_id,
      name: p.name,
      role: p.role,
      vendor: p.vendor,
      status: p.status,
      progress: p.progress,
      joinDate: p.join_date,
      documents: {
  aadhaar: p.aadhaar === "Submitted" ? "Submitted" : "Pending",
  pan: p.pan === "Submitted" ? "Submitted" : "Pending",
  medical: p.medical === "Submitted" ? "Submitted" : "Pending",
  police: p.police === "Submitted" ? "Submitted" : "Pending",
  contract: p.contract === "Submitted" ? "Submitted" : "Pending"
},

      training: {
        safety: p.safety,
        coloRules: p.colo_rules,
        fire: p.fire,
        hygiene: p.hygiene
      },
      access: {
        idCard: p.id_card,
        accessCard: p.access_card,
        appLogin: p.app_login
      }
    }));

    setStaff(formatted);
  } catch (error) {
    console.error("JOINING FRONTEND FETCH ERROR", error);
  }
};


const handleApproveWorker = async () => {
  if (!selectedPerson) return;

  try {
    await api.put(`/api/joining/approve/${selectedPerson.id}`);
    alert("Worker approved successfully");

    setViewOpen(false);
    fetchJoiningData(); // refresh table
  } catch (error) {
    console.error("APPROVE FRONTEND ERROR", error);
    alert("Failed to approve worker");
  }
};

const handleDocumentUpdate = async (docKey, currentValue) => {
  if (!selectedPerson) return;

  const newValue = currentValue === "Submitted" ? "Pending" : "Submitted";

  try {
    await api.patch("/api/joining/document", {
      joining_id: selectedPerson.id,
      document: docKey,
      value: newValue
    });

    fetchJoiningData(); // refresh list
  } catch (error) {
    console.error("DOCUMENT UPDATE ERROR", error);
    alert("Failed to update document");
  }
};

const handleTrainingUpdate = async (trainingKey, currentValue) => {
  if (!selectedPerson) return;

  try {
    await api.patch("/api/joining/training", {
      joining_id: selectedPerson.id,
      training: trainingKey,
      value: !currentValue
    });

    fetchJoiningData(); // refresh data
  } catch (error) {
    console.error("TRAINING UPDATE ERROR", error);
    alert("Failed to update training");
  }
};


const handleAccessUpdate = async (accessKey, currentValue) => {
  if (!selectedPerson) return;

  try {
    await api.patch("/api/joining/access", {
      joining_id: selectedPerson.id,
      access: accessKey,
      value: !currentValue
    });

    fetchJoiningData(); // refresh table + dialog
  } catch (error) {
    console.error("ACCESS UPDATE ERROR", error);
    alert("Failed to update access");
  }
};

  // Filter logic
  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase());

      const matchRole = roleFilter === "All" || s.role === roleFilter;

      return matchSearch && matchRole;
    });
  }, [staff, search, roleFilter]);

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
          Joining Formalities Management
        </Typography>

        {/* SUMMARY CARDS */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Total Staff</Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {staff.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Pending Approvals</Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {staff.filter((s) => s.progress < 100).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Completed</Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {staff.filter((s) => s.progress === 100).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={6}>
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
              label="Filter by Role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Helper">Helper</MenuItem>
              <MenuItem value="Supervisor">Supervisor</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {/* Table */}
        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f1f3f8" }}>
            <Box component="tr">
              {[
                "ID",
                "Name",
                "Role",
                "Vendor",
                "Progress",
                "Status",
                "Joining Date",
                "Actions"
              ].map((h) => (
                <Box key={h} component="th" sx={{ p: 1.5, fontWeight: 600 }}>
                  {h}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="tbody">
            {filteredStaff.map((p) => (
              <Box
                component="tr"
                key={p.id}
                sx={{ borderBottom: "1px solid #eee" }}
              >
                <Box component="td" sx={{ p: 1.3 }}>{p.id}</Box>
                <Box component="td" sx={{ p: 1.3 }}>{p.name}</Box>
                <Box component="td" sx={{ p: 1.3 }}>{p.role}</Box>
                <Box component="td" sx={{ p: 1.3 }}>{p.vendor}</Box>

                <Box component="td" sx={{ p: 1.3, width: "180px" }}>
                  <LinearProgress
                    variant="determinate"
                    value={p.progress}
                    sx={{ height: 8, borderRadius: 5 }}
                  />
                </Box>

                <Box component="td" sx={{ p: 1.3 }}>
                  <Chip
                    label={p.status}
                    color={p.status === "In Progress" ? "warning" : "success"}
                  />
                </Box>

                <Box component="td" sx={{ p: 1.3 }}>{p.joinDate}</Box>

                <Box component="td" sx={{ p: 1.3 }}>
                  <IconButton
                    onClick={() => {
                      setSelectedPerson(p);
                      setViewOpen(true);
                    }}
                  >
                    <VisibilityIcon />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* VIEW DETAILS DIALOG */}
        <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Onboarding Details
            <IconButton
              sx={{ float: "right" }}
              onClick={() => setViewOpen(false)}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>



          <DialogContent dividers>
            {selectedPerson && (
              <>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {selectedPerson.name} ({selectedPerson.role})
                </Typography>
                <Typography sx={{ color: "gray" }}>
                  Vendor: {selectedPerson.vendor}
                </Typography>

                <Divider sx={{ my: 2 }} />

                {/* DOCUMENT SECTION */}
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Documents
                </Typography>
                <Grid container spacing={1} sx={{ mt: 1 }}>
                  {Object.entries(selectedPerson.documents).map(([key, val]) => (
                    <Grid item xs={6} key={key}>
<Chip
  label={`${key.toUpperCase()}: ${val}`}
  color={val === "Submitted" ? "success" : "warning"}
clickable={!isCompleted}
onClick={!isCompleted ? () => handleDocumentUpdate(key, val) : undefined}

/>




                    </Grid>
                  ))}
                </Grid>

                <Divider sx={{ my: 2 }} />

                {/* TRAINING SECTION */}
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Training
                </Typography>
                <Grid container spacing={1} sx={{ mt: 1 }}>
                  {Object.entries(selectedPerson.training).map(([key, val]) => (
                    <Grid item xs={6} key={key}>
                     <Chip
  label={`${key.toUpperCase()}: ${val ? "Completed" : "Pending"}`}
  color={val ? "success" : "warning"}
 clickable={!isCompleted}
onClick={!isCompleted ? () => handleTrainingUpdate(key, val) : undefined}

/>


                    </Grid>
                  ))}
                </Grid>

                <Divider sx={{ my: 2 }} />

                {/* ACCESS SECTION */}
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Access Provisioning
                </Typography>
                <Grid container spacing={1} sx={{ mt: 1 }}>
                  {Object.entries(selectedPerson.access).map(([key, val]) => (
                    <Grid item xs={6} key={key}>
                      <Chip
  label={`${key.toUpperCase()}: ${val ? "Done" : "Pending"}`}
  color={val ? "success" : "warning"}
  clickable={!isCompleted}
onClick={!isCompleted ? () => handleAccessUpdate(key, val) : undefined}

/>


                    </Grid>
                  ))}
                </Grid>

                <Divider sx={{ my: 2 }} />

                {/* APPROVE BUTTON */}
{userRole === "Admin" && (
  <Button
    variant="contained"
    color="success"
    fullWidth
    sx={{ mt: 2 }}
    disabled={selectedPerson.status === "Completed"}
    onClick={handleApproveWorker}
  >
    Approve & Activate Worker
  </Button>
)}

<Button
  variant="outlined"
  fullWidth
  sx={{ mt: 1 }}
  onClick={() => {
    console.log("Audit button clicked", selectedPerson.id);
    fetchAuditLogs(selectedPerson.id);
  }}
>
  View Audit Logs
</Button>





              </>
            )}
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setViewOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
