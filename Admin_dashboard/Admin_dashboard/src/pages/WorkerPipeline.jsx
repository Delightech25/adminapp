// -------------------------------------------
// WORKER PIPELINE – ADVANCED ADMIN VERSION
// -------------------------------------------

import React, { useState, useEffect } from "react";
import api from "../api/api";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  TextField,
  MenuItem,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";


import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

// ------------------------------------------------------
// PIPELINE STAGES
// ------------------------------------------------------
const PIPELINE_STAGES = ["Applied", "Shortlisted", "Selected", "Onboarded", "Rejected"];

// ------------------------------------------------------
// SAMPLE WORKER APPLICATIONS
// ------------------------------------------------------
// const initialApplications = [
//   {
//     id: "APP-001",
//     name: "Ravi Kumar",
//     role: "Helper",
//     experience: "2 Years",
//     phone: "9876543210",
//     preferredColo: "COLO A",
//     preferredVendor: "Delightech Vendor Services",
//     status: "Applied",
//     notes: "Experienced in daily cleaning and waste management.",
//     documents: [], // uploaded docs meta
//   },
//   {
//     id: "APP-002",
//     name: "Anita Sharma",
//     role: "Supervisor",
//     experience: "4 Years",
//     phone: "9876011223",
//     preferredColo: "COLO B",
//     preferredVendor: "TechCare Pvt Ltd",
//     status: "Applied",
//     notes: "Worked as supervisor in TechCare Services.",
//     documents: [],
//   },
//   {
//     id: "APP-003",
//     name: "Manoj Singh",
//     role: "Helper",
//     experience: "1 Year",
//     phone: "9876009988",
//     preferredColo: "COLO A",
//     preferredVendor: "Star Maintenance",
//     status: "Applied",
//     notes: "Hardworking and skilled in washroom maintenance.",
//     documents: [],
//   },
// ];

// // dummy vendors / colos / supervisors
// const vendors = [
//   "Delightech Vendor Services",
//   "TechCare Pvt Ltd",
//   "Star Maintenance",
//   "CleanPro Services",
// ];

// const colos = ["COLO A", "COLO B", "COLO C"];

// const supervisors = [
//   "Site Supervisor – COLO A",
//   "Site Supervisor – COLO B",
//   "Site Supervisor – COLO C",
// ];

// ------------------------------------------------------
// COLOR HELPERS
// ------------------------------------------------------
const statusColor = (s) => {
  if (s === "Applied") return "info";
  if (s === "Shortlisted") return "warning";
  if (s === "Selected") return "primary";
  if (s === "Onboarded") return "success";
  if (s === "Rejected") return "error";
  return "default";
};

// ------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------
export default function WorkerPipeline() {
  const [applications, setApplications] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  

  // Active workforce (after onboarding done)
  const [activeWorkers, setActiveWorkers] = useState([]);

  // Onboarding dialog
  const [onboardOpen, setOnboardOpen] = useState(false);
  const [onboardApp, setOnboardApp] = useState(null);
  const [onboardForm, setOnboardForm] = useState({
    vendor: "",
    colo: "",
    supervisor: "",
    startDate: "",
    salary: "",
  });

const fetchApplications = async () => {
  try {
    const res = await api.get("/api/worker-pipeline");

    const formatted = res.data.map((a) => ({
      id: a.application_id,
      name: a.name,
      role: a.role,
      experience: `${a.experience_years} Years`,
      phone: a.phone,
      preferredColo: a.preferred_colo,
      preferredVendor: a.preferred_vendor,
      status: a.stage,
      notes: "",
      documents: []
    }));

    const onboarded = formatted.filter(
  (a) => a.status === "Onboarded"
);

setActiveWorkers(
  onboarded.map((w) => ({
    id: w.id,
    name: w.name,
    role: w.role,
    vendor: w.preferredVendor,
    colo: w.preferredColo,
    supervisor: "Assigned",
    startDate: "-"
  }))
);


    setApplications(formatted);
  } catch (error) {
    console.error("WORKER PIPELINE FETCH ERROR", error);
  }
};


useEffect(() => {
  fetchApplications();
}, []);


// ---------- MASTER DATA ----------
const vendors = [
  "Delightech Vendor Services",
  "TechCare Pvt Ltd",
  "Star Maintenance",
  "CleanPro Services",
];

const colos = [
  "COLO A",
  "COLO B",
  "COLO C",
];

const supervisors = [
  "Site Supervisor – COLO A",
  "Site Supervisor – COLO B",
  "Site Supervisor – COLO C",
];


  // ----------------- HELPER: SEND NOTIFICATION (SIMULATED) -----------------
  const sendNotification = (worker, type) => {
    console.log(
      `[${type}] Notification sent to ${worker.name} (${worker.phone}) for status: ${worker.status}`
    );
    // In real backend: call SMS/email API
  };

  // ----------------- MOVE TO NEXT PIPELINE STAGE -----------------
const moveToNextStage = async (id, currentStage) => {
  const stages = ["Applied", "Shortlisted", "Selected", "Onboarded"];
  const nextStage = stages[stages.indexOf(currentStage) + 1];

  if (!nextStage) return;

  try {
    await api.put(`/api/worker-pipeline/${id}/stage`, {
      stage: nextStage
    });

    fetchApplications();
  } catch (error) {
    console.error("STAGE UPDATE ERROR", error);
    alert("Failed to move stage");
  }
};


  // ----------------- REJECT WORKER -----------------
const handleReject = async (id) => {
  try {
    await api.put(`/api/worker-pipeline/${id}/stage`, {
      stage: "Rejected"
    });


    fetchApplications();
  } catch (error) {
    console.error("REJECT ERROR", error);
    alert("Failed to reject application");
  }
};



  // ----------------- OPEN DETAILS POPUP -----------------
  const openDetails = (worker) => {
    setSelectedWorker(worker);
    setViewOpen(true);
  };

  // ----------------- HANDLE DOCUMENT UPLOAD -----------------
  const handleUploadDocs = (appId, fileList) => {
    const files = Array.from(fileList).map((f) => ({
      name: f.name,
      type: f.type,
      size: f.size,
    }));

    setApplications((prev) =>
      prev.map((w) =>
        w.id === appId
          ? { ...w, documents: [...(w.documents || []), ...files] }
          : w
      )
    );
  };

  // ----------------- OPEN ONBOARDING FORM -----------------
  const openOnboarding = (app) => {
    setOnboardApp(app);
    setOnboardForm({
      vendor: app.preferredVendor || "",
      colo: app.preferredColo || "",
      supervisor: "",
      startDate: "",
      salary: "",
    });
    setOnboardOpen(true);
  };

  // ----------------- SUBMIT ONBOARDING -----------------
const handleOnboardSubmit = async () => {
  if (!onboardApp) return;

  try {
    await api.put(`/api/worker-pipeline/${onboardApp.id}/stage`, {
      stage: "Onboarded"
    });

    setOnboardOpen(false);
    setOnboardApp(null);
    fetchApplications();
  } catch (error) {
    console.error("ONBOARD ERROR", error);
    alert("Onboarding failed");
  }
};



  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "30px",
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        {/* TITLE */}
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
          Worker Pipeline
        </Typography>

        {/* PIPELINE SUMMARY */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {PIPELINE_STAGES.map((stage) => (
            <Grid item xs={12} md={2.4} key={stage}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2">{stage}</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {applications.filter((a) => a.status === stage).length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}

          <Grid item xs={12} md={2.4}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Active Workers</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {activeWorkers.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* APPLICATION TABLE */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Worker Applications
            </Typography>

            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                <Box component="tr">
                  {[
                    "App ID",
                    "Name",
                    "Role",
                    "Experience",
                    "Vendor (Pref)",
                    "COLO (Pref)",
                    "Phone",
                    "Stage",
                    "Actions",
                  ].map((h) => (
                    <Box
                      key={h}
                      component="th"
                      sx={{ p: 1.2, fontWeight: 600, fontSize: "0.9rem" }}
                    >
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {applications.map((w) => (
                  <Box
                    key={w.id}
                    component="tr"
                    sx={{ borderBottom: "1px solid #eee" }}
                  >
                    <Box component="td" sx={{ p: 1.2 }}>
                      {w.id}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      {w.name}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      {w.role}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      {w.experience}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      {w.preferredVendor}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      {w.preferredColo}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      {w.phone}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      <Chip
                        label={w.status}
                        size="small"
                        color={statusColor(w.status)}
                      />
                    </Box>

                    {/* ACTIONS */}
                    <Box
                      component="td"
                      sx={{ p: 1.2, display: "flex", gap: 1, flexWrap: "wrap" }}
                    >
                      <IconButton onClick={() => openDetails(w)}>
                        <VisibilityIcon />
                      </IconButton>

                      {/* Move to next stage: only if not Onboarded/Rejected */}
                      {w.status !== "Onboarded" && w.status !== "Rejected" && (
                        <IconButton
                          color="primary"
                          onClick={() => moveToNextStage(w.id, w.status)}

                        >
                          <ArrowForwardIcon />
                        </IconButton>
                      )}

                      {/* Reject: only if not already Rejected/Onboarded */}
                      {w.status !== "Rejected" && w.status !== "Onboarded" && (
                        <IconButton
                          color="error"
                          onClick={() => handleReject(w)}
                        >
                          <CancelIcon />
                        </IconButton>
                      )}

                      {/* Onboard button only when stage is Selected (3rd step) */}
                      {w.status === "Selected" && (
                        <IconButton
                          color="success"
                          onClick={() => openOnboarding(w)}
                        >
                          <PersonAddIcon />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* ACTIVE WORKERS LIST */}
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Active Workers (Onboarded)
            </Typography>

            {activeWorkers.length === 0 ? (
              <Typography sx={{ color: "gray" }}>
                No workers onboarded yet.
              </Typography>
            ) : (
              <List dense>
                {activeWorkers.map((w) => (
                  <ListItem key={w.id}>
                    <ListItemText
                      primary={`${w.name} (${w.role})`}
                      secondary={`Vendor: ${w.vendor} | COLO: ${w.colo} | Supervisor: ${w.supervisor} | Start: ${w.startDate}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* VIEW WORKER DETAILS POPUP */}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Worker Application Details</DialogTitle>
        <DialogContent dividers>
          {selectedWorker && (
            <>
              <Typography><b>Name:</b> {selectedWorker.name}</Typography>
              <Typography><b>Role:</b> {selectedWorker.role}</Typography>
              <Typography><b>Experience:</b> {selectedWorker.experience}</Typography>
              <Typography><b>Phone:</b> {selectedWorker.phone}</Typography>
              <Typography><b>Preferred Vendor:</b> {selectedWorker.preferredVendor}</Typography>
              <Typography><b>Preferred COLO:</b> {selectedWorker.preferredColo}</Typography>
              <Typography><b>Stage:</b> {selectedWorker.status}</Typography>

              <Divider sx={{ my: 2 }} />

              {/* NOTES */}
              <Typography sx={{ fontWeight: 600 }}>Notes</Typography>
              <Typography sx={{ color: "gray", mb: 2 }}>
                {selectedWorker.notes}
              </Typography>

              {/* DOCUMENTS */}
              <Typography sx={{ fontWeight: 600 }}>Documents</Typography>
              <input
                type="file"
                multiple
                onChange={(e) =>
                  handleUploadDocs(selectedWorker.id, e.target.files)
                }
                style={{ marginTop: "8px", marginBottom: "8px" }}
              />

              {selectedWorker.documents?.length ? (
                <List dense>
                  {selectedWorker.documents.map((d, i) => (
                    <ListItem key={i}>
                      <ListItemText
                        primary={d.name}
                        secondary={`${d.type} • ${(d.size / 1024).toFixed(1)} KB`}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography sx={{ color: "gray" }}>
                  No documents uploaded yet.
                </Typography>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ONBOARDING FORM POPUP */}
      <Dialog
        open={onboardOpen}
        onClose={() => setOnboardOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Worker Onboarding</DialogTitle>
        <DialogContent dividers>
          {onboardApp && (
            <>
              <Typography sx={{ mb: 2 }}>
                Onboarding <b>{onboardApp.name}</b> ({onboardApp.role})
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    select
                    fullWidth
                    label="Vendor"
                    value={onboardForm.vendor}
                    onChange={(e) =>
                      setOnboardForm({ ...onboardForm, vendor: e.target.value })
                    }
                  >
                    {vendors.map((v) => (
                      <MenuItem key={v} value={v}>
                        {v}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="COLO"
                    value={onboardForm.colo}
                    onChange={(e) =>
                      setOnboardForm({ ...onboardForm, colo: e.target.value })
                    }
                  >
                    {colos.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Supervisor"
                    value={onboardForm.supervisor}
                    onChange={(e) =>
                      setOnboardForm({
                        ...onboardForm,
                        supervisor: e.target.value,
                      })
                    }
                  >
                    {supervisors.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Start Date"
                    InputLabelProps={{ shrink: true }}
                    value={onboardForm.startDate}
                    onChange={(e) =>
                      setOnboardForm({
                        ...onboardForm,
                        startDate: e.target.value,
                      })
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Salary (per month)"
                    value={onboardForm.salary}
                    onChange={(e) =>
                      setOnboardForm({
                        ...onboardForm,
                        salary: e.target.value,
                      })
                    }
                  />
                </Grid>
              </Grid>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOnboardOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleOnboardSubmit}>
            Confirm Onboarding
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
