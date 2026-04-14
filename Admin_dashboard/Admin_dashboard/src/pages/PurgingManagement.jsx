import React, { useState, useMemo, useEffect } from "react";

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
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import ArchiveIcon from "@mui/icons-material/Archive";
import HistoryIcon from "@mui/icons-material/History";
import CloseIcon from "@mui/icons-material/Close";

// const initialPolicies = [
//   {
//     id: "POL-001",
//     name: "Archive tasks older than 3 years",
//     module: "Tasks",
//     duration: "3 Years",
//     action: "Archive",
//     schedule: "Monthly",
//     status: "Active",
//   },
//   {
//     id: "POL-002",
//     name: "Delete attendance older than 5 years",
//     module: "Attendance",
//     duration: "5 Years",
//     action: "Delete",
//     schedule: "Annual",
//     status: "Active",
//   },
// ];

// const initialLogs = [
//   {
//     id: "LOG-101",
//     policyId: "POL-001",
//     action: "Archive",
//     count: 1243,
//     date: "2025-12-01",
//     status: "Success",
//   },
// ];

const modules = ["Tasks", "Attendance", "Inventory", "Logs", "Orders", "Users"];

export default function PurgingManagement() {
  // const [policies] = useState([]);


  const [summary, setSummary] = useState({
  totalPolicies: 0,
  lastPurgeLogs: 0,
  modulesCovered: 0,
});

const [policies, setPolicies] = useState([]);
const [purgeLogs, setPurgeLogs] = useState([]);

const [selectedPolicy, setSelectedPolicy] = useState(null);
// const [openLogs, setOpenLogs] = useState(false);
// const [openRunDialog, setOpenRunDialog] = useState(false);
// const [runningPurge, setRunningPurge] = useState(false);


  const [editPolicy, setEditPolicy] = useState(null);
const [policyForm, setPolicyForm] = useState({
  policy_id: "",
  policy_name: "",
  module: "",
  duration_years: "",
  action: "",
  schedule: "",
  status: "Active",
});

  const [openPolicyDialog, setOpenPolicyDialog] = useState(false);

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");

  // const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [runOpen, setRunOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);

  
  const fetchSummary = async () => {
  try {
    const res = await api.get("/api/purging/summary");
    setSummary(res.data);
  } catch (error) {
    console.error("SUMMARY FETCH ERROR", error);
  }
};

const fetchPolicies = async () => {
  try {
    const res = await api.get("/api/purging/policies");

    const normalized = res.data.map((p) => ({
      id: p.policy_id,
      name: p.policy_name,
      module: p.module,
      duration: `${p.duration_years} Years`,
      action: p.action,
      schedule: p.schedule,
      status: p.status,
    }));

    setPolicies(normalized);
  } catch (error) {
    console.error("POLICY FETCH ERROR", error);
    setPolicies([]);
  }
};



const fetchPurgeLogs = async () => {
  try {
    const res = await api.get("/api/purging/logs");
    setPurgeLogs(res.data || []);
    setLogOpen(true);
  } catch (error) {
    console.error("PURGE LOGS ERROR", error);
  }
};


useEffect(() => {
  fetchSummary();
  fetchPolicies();
}, []);

const handleRunPurge = async () => {
  if (!selectedPolicy) return;

  try {
    await api.post("/api/purging/run", {
      policy_id: selectedPolicy.id,
    });

    alert("Purge executed successfully");

    setRunOpen(false);

    // Refresh data
    fetchSummary();
    fetchPolicies();
    fetchPurgeLogs();
  } catch (error) {
    console.error("RUN PURGE ERROR", error);
    alert(
      error?.response?.data?.message || "Failed to execute purge"
    );
  }
};

const handleOpenCreate = () => {
  setEditPolicy(null);
  setPolicyForm({
    policy_id: "",
    policy_name: "",
    module: "",
    duration_years: "",
    action: "",
    schedule: "",
    status: "Active",
  });
  setRunOpen(false);
  setViewOpen(false);
  setLogOpen(false);
  setOpenPolicyDialog(true);
};

const handleOpenEdit = (policy) => {
  setEditPolicy(policy);
  setPolicyForm({
    policy_id: policy.id,
    policy_name: policy.name,
    module: policy.module,
    duration_years: parseInt(policy.duration),
    action: policy.action,
    schedule: policy.schedule,
    status: policy.status,
  });
  setOpenPolicyDialog(true);
};

//handle policy form submit
const handlePolicySubmit = async () => {
  try {
    if (editPolicy) {
      await api.put(
        `/api/purging/policies/${editPolicy.id}`,
        policyForm
      );
      alert("Policy updated successfully");
    } else {
      await api.post("/api/purging/policies", policyForm);
      alert("Policy created successfully");
    }

    setOpenPolicyDialog(false);
    fetchPolicies();
  } catch (error) {
    console.error("POLICY SAVE ERROR", error);
    alert("Failed to save policy");
  }
};




  // Filter policies
  const filteredPolicies = useMemo(() => {
    return policies.filter((p) => {
      const s = search.toLowerCase();
      const matchSearch =
        !s ||
      p.name?.toLowerCase().includes(s) ||
      p.id?.toLowerCase().includes(s);


      const matchModule =
        moduleFilter === "All" || p.module === moduleFilter;

      return matchSearch && matchModule;
    });
  }, [policies, search, moduleFilter]);

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          borderRadius: "20px",
          background: "white",
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
          Purging Management
        </Typography>

        {/* SUMMARY CARDS */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Total Policies</Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.totalPolicies}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Last Purge Logs</Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.lastPurgeLogs}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Modules Covered</Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.modulesCovered}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* FILTERS */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              label="Search Policy"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Module"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {modules.map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <Button
              fullWidth
              variant="contained"
              sx={{ height: "40px" }}
              onClick={() => {
  fetchPurgeLogs();
  setLogOpen(true);
}}

              startIcon={<HistoryIcon />}
            >
              View Purge Logs
            </Button>
           

          </Grid>

<Grid item xs={12} md={3}>
  <Button
    fullWidth
    variant="contained"
    color="success"
    sx={{ height: "40px" }}
    onClick={handleOpenCreate}
  >
    + Create Policy
  </Button>
  
</Grid>
                  

        </Grid>
        

        {/* POLICIES TABLE */}
        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f1f3f8" }}>
            <Box component="tr">
              {[
                "Policy ID",
                "Policy Name",
                "Module",
                "Duration",
                "Action",
                "Schedule",
                "Status",
                "Actions",
              ].map((h) => (
                <Box
                  key={h}
                  component="th"
                  sx={{ p: 1.5, fontWeight: 600, textAlign: "left" }}
                >
                  {h}
                </Box>
              ))}
            </Box>
          </Box>


          <Box component="tbody">
            {filteredPolicies.map((p) => (
              <Box
                component="tr"
                key={p.id}
                sx={{
                  borderBottom: "1px solid #eee",
                  "&:hover": { background: "#fafcff" },
                }}
              >
                <Box component="td" sx={{ p: 1.5 }}>{p.id}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{p.name}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{p.module}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{p.duration}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{p.action}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{p.schedule}</Box>
                <Box component="td" sx={{ p: 1.5 }}>
                  <Chip
                    label={p.status}
                    color={p.status === "Active" ? "success" : "default"}
                    size="small"
                  />
                </Box>

                <Box component="td" sx={{ p: 1.5, whiteSpace: "nowrap" }}>
               

                  <IconButton onClick={() => { setSelectedPolicy(p); setRunOpen(true); }}>
                    {p.action === "Delete" ? (
                      <DeleteSweepIcon color="error" />
                    ) : (
                      <ArchiveIcon color="primary" />
                    )}
                  </IconButton>


                 <IconButton onClick={() => handleOpenEdit(p)}>
  <VisibilityIcon />
</IconButton>


                </Box>
              </Box>
            ))}

            {filteredPolicies.length === 0 && (
              <Box component="tr">
                <Box
                  component="td"
                  colSpan={8}
                  sx={{ p: 2, textAlign: "center" }}
                >
                  No policies found.
                </Box>
              </Box>
            )}
          </Box>
        </Box>

        {/* VIEW POLICY DIALOG */}
        <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Policy Details</DialogTitle>
          <DialogContent dividers>
            {selectedPolicy && (
              <>
                <Typography><b>ID:</b> {selectedPolicy.id}</Typography>
                <Typography><b>Name:</b> {selectedPolicy.name}</Typography>
                <Typography><b>Module:</b> {selectedPolicy.module}</Typography>
                <Typography><b>Duration:</b> {selectedPolicy.duration}</Typography>
                <Typography><b>Action:</b> {selectedPolicy.action}</Typography>
                <Typography><b>Schedule:</b> {selectedPolicy.schedule}</Typography>
                <Typography><b>Status:</b> {selectedPolicy.status}</Typography>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* RUN PURGE DIALOG */}
        <Dialog open={runOpen} onClose={() => setRunOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Run Purge Now</DialogTitle>
          <DialogContent dividers>
            <Typography>
              Run purge for policy:  
              <b>{selectedPolicy?.name || "-"}</b>?
            </Typography>
            <Typography sx={{ mt: 2, color: "gray" }}>
              Preview: This will affect approx. <b>2,400 records</b> (demo).
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRunOpen(false)}>Cancel</Button>
      <Button
  variant="contained"
  color="error"
  onClick={handleRunPurge}
>
  Execute Purge
</Button>

          </DialogActions>
        </Dialog>

        {/* LOGS DIALOG */}
        <Dialog open={logOpen} onClose={() => setLogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Purge Logs
            <IconButton onClick={() => setLogOpen(false)} sx={{ float: "right" }}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f1f3f8" }}>
                <Box component="tr">
                  {["Log ID", "Policy", "Action", "Records", "Date", "Status"].map((h) => (
                    <Box key={h} component="th" sx={{ p: 1.2, fontWeight: 600 }}>
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {purgeLogs.map((l) => (
                  <Box
                    key={l.id}
                    component="tr"
                    sx={{
                      borderBottom: "1px solid #eee",
                      "&:hover": { background: "#fbfdff" },
                    }}
                  >
                    <Box component="td">{l.log_id}</Box>
<Box component="td">{l.policy_id}</Box>
<Box component="td">{l.action}</Box>
<Box component="td">{l.records_affected}</Box>
<Box component="td">{l.run_date}</Box>

                    <Box component="td" sx={{ p: 1.2 }}>
                      <Chip
                        label={l.status}
                        color={l.status === "Success" ? "success" : "error"}
                        size="small"
                      />
                   
                   </Box>
                  <IconButton onClick={() => { setSelectedPolicy(l); setViewOpen(true); }}>
  <VisibilityIcon />
</IconButton>
                  
                  </Box>
                ))}
              </Box>
            </Box>

            <Dialog
  open={openPolicyDialog}
  onClose={() => setOpenPolicyDialog(false)}
  maxWidth="sm"
  fullWidth
>
  <DialogTitle>
    {editPolicy ? "Edit Purge Policy" : "Create Purge Policy"}
  </DialogTitle>

  <DialogContent dividers>
    <TextField
      fullWidth
      label="Policy ID"
      margin="dense"
      value={policyForm.policy_id}
      disabled={!!editPolicy}
      onChange={(e) =>
        setPolicyForm({ ...policyForm, policy_id: e.target.value })
      }
    />

    <TextField
      fullWidth
      label="Policy Name"
      margin="dense"
      value={policyForm.policy_name}
      onChange={(e) =>
        setPolicyForm({ ...policyForm, policy_name: e.target.value })
      }
    />

    <TextField
      select
      fullWidth
      label="Module"
      margin="dense"
      value={policyForm.module}
      onChange={(e) =>
        setPolicyForm({ ...policyForm, module: e.target.value })
      }
    >
      {modules.map((m) => (
        <MenuItem key={m} value={m}>{m}</MenuItem>
      ))}
    </TextField>

    <TextField
      fullWidth
      type="number"
      label="Duration (Years)"
      margin="dense"
      value={policyForm.duration_years}
      onChange={(e) =>
        setPolicyForm({ ...policyForm, duration_years: e.target.value })
      }
    />

    <TextField
      select
      fullWidth
      label="Action"
      margin="dense"
      value={policyForm.action}
      onChange={(e) =>
        setPolicyForm({ ...policyForm, action: e.target.value })
      }
    >
      <MenuItem value="Archive">Archive</MenuItem>
      <MenuItem value="Delete">Delete</MenuItem>
    </TextField>

    <TextField
      select
      fullWidth
      label="Schedule"
      margin="dense"
      value={policyForm.schedule}
      onChange={(e) =>
        setPolicyForm({ ...policyForm, schedule: e.target.value })
      }
    >
      <MenuItem value="Monthly">Monthly</MenuItem>
      <MenuItem value="Annual">Annual</MenuItem>
    </TextField>
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setOpenPolicyDialog(false)}>Cancel</Button>
    <Button variant="contained" onClick={handlePolicySubmit}>
      {editPolicy ? "Update" : "Create"}
    </Button>
    
  </DialogActions>
</Dialog>

          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
}
