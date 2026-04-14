import React, { useState } from "react";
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
  List,
  ListItem,
  ListItemText,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

/* ------------------------------------------------------
   PIPELINE STAGES (MANAGER)
------------------------------------------------------ */
const PIPELINE_STAGES = ["Applied", "Shortlisted"];

/* ------------------------------------------------------
   SAMPLE APPLICATIONS
------------------------------------------------------ */
const initialApplications = [
  {
    id: "APP-001",
    name: "Ravi Kumar",
    role: "Helper",
    experience: "2 Years",
    phone: "9876543210",
    preferredColo: "COLO A",
    preferredVendor: "Delightech Vendor Services",
    status: "Applied",
    notes: "Experienced in daily cleaning and waste management.",
    documents: [],
  },
  {
    id: "APP-002",
    name: "Anita Sharma",
    role: "Supervisor",
    experience: "4 Years",
    phone: "9876011223",
    preferredColo: "COLO B",
    preferredVendor: "TechCare Pvt Ltd",
    status: "Applied",
    notes: "Worked as supervisor in TechCare Services.",
    documents: [],
  },
  {
    id: "APP-003",
    name: "Manoj Singh",
    role: "Helper",
    experience: "1 Year",
    phone: "9876009988",
    preferredColo: "COLO A",
    preferredVendor: "Star Maintenance",
    status: "Shortlisted",
    notes: "Hardworking and skilled in washroom maintenance.",
    documents: [],
  },
];

/* ------------------------------------------------------
   STATUS COLOR
------------------------------------------------------ */
const statusColor = (s) => {
  if (s === "Applied") return "info";
  if (s === "Shortlisted") return "success";
  return "default";
};

/* ------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------ */
export default function ManagerWorkerPipeline() {
  const [applications, setApplications] = useState(initialApplications);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);

  /* ---------------- SHORTLIST WORKER ---------------- */
  const handleShortlist = (id) => {
    setApplications((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, status: "Shortlisted" } : w
      )
    );
  };

  /* ---------------- VIEW DETAILS ---------------- */
  const openDetails = (worker) => {
    setSelectedWorker(worker);
    setViewOpen(true);
  };

  const shortlistedWorkers = applications.filter(
    (a) => a.status === "Shortlisted"
  );

  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        {/* TITLE */}
        <Typography variant="h4" fontWeight={700} mb={2}>
          Worker Applications – Manager View
        </Typography>

        {/* SUMMARY */}
        <Grid container spacing={2} mb={3}>
          {PIPELINE_STAGES.map((stage) => (
            <Grid item xs={12} md={3} key={stage}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2">{stage}</Typography>
                  <Typography variant="h5" fontWeight={700}>
                    {applications.filter((a) => a.status === stage).length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* APPLICATIONS TABLE */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700} mb={1}>
              All Applications
            </Typography>

            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                <Box component="tr">
                  {[
                    "App ID",
                    "Name",
                    "Role",
                    "Experience",
                    "Preferred COLO",
                    "Phone",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <Box key={h} component="th" sx={{ p: 1.2, fontWeight: 600 }}>
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {applications.map((w) => (
                  <Box key={w.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
                    <Box component="td" sx={{ p: 1.2 }}>{w.id}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{w.name}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{w.role}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{w.experience}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{w.preferredColo}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{w.phone}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      <Chip
                        label={w.status}
                        size="small"
                        color={statusColor(w.status)}
                      />
                    </Box>

                    <Box component="td" sx={{ p: 1.2, display: "flex", gap: 1 }}>
                      <IconButton onClick={() => openDetails(w)}>
                        <VisibilityIcon />
                      </IconButton>

                      {w.status === "Applied" && (
                        <IconButton
                          color="success"
                          onClick={() => handleShortlist(w.id)}
                        >
                          <CheckCircleIcon />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* SHORTLISTED WORKERS */}
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} mb={1}>
              Shortlisted Workers
            </Typography>

            {shortlistedWorkers.length === 0 ? (
              <Typography color="gray">No workers shortlisted yet.</Typography>
            ) : (
              <List dense>
                {shortlistedWorkers.map((w) => (
                  <ListItem key={w.id}>
                    <ListItemText
                      primary={`${w.name} (${w.role})`}
                      secondary={`Preferred COLO: ${w.preferredColo} | Experience: ${w.experience}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* VIEW DETAILS DIALOG */}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Application Details</DialogTitle>
        <DialogContent dividers>
          {selectedWorker && (
            <>
              <Typography><b>Name:</b> {selectedWorker.name}</Typography>
              <Typography><b>Role:</b> {selectedWorker.role}</Typography>
              <Typography><b>Experience:</b> {selectedWorker.experience}</Typography>
              <Typography><b>Phone:</b> {selectedWorker.phone}</Typography>
              <Typography><b>Preferred COLO:</b> {selectedWorker.preferredColo}</Typography>

              <Divider sx={{ my: 2 }} />

              <Typography fontWeight={600}>Notes</Typography>
              <Typography color="gray">{selectedWorker.notes}</Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
