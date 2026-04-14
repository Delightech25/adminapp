import React, { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Divider,
  Grid,
} from "@mui/material";

import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import GetAppIcon from "@mui/icons-material/GetApp";

/* ---------------- MOCK DATA ---------------- */
const initialSupervisors = [
  {
    id: "SUP-001",
    name: "Supervisor A",
    colo: "COLO A",
    role: "Supervisor",
    workers: [
      { id: "W-101", name: "Ravi Kumar", role: "Helper" },
      { id: "W-102", name: "Anita Sharma", role: "Helper" },
    ],
  },
  {
    id: "SUP-002",
    name: "Supervisor B",
    colo: "COLO B",
    role: "Senior Supervisor",
    workers: [{ id: "W-103", name: "Suresh", role: "Helper" }],
  },
];

const coloOptions = ["All COLOs", "COLO A", "COLO B", "COLO C"];
const roleOptions = ["Supervisor", "Senior Supervisor"];
const reportTypes = [
  "Attendance Summary",
  "Task Completion",
  "Worker Performance",
];

export default function ManagerSupervisors() {
  const [supervisors, setSupervisors] = useState(initialSupervisors);
  const [selectedSupervisor, setSelectedSupervisor] = useState(null);
  const [editSupervisor, setEditSupervisor] = useState(null);

  /* -------- Reports State -------- */
  const [reportType, setReportType] = useState("Attendance Summary");
  const [colo, setColo] = useState("All COLOs");
  const [fromDate, setFromDate] = useState("2025-12-01");
  const [toDate, setToDate] = useState("2025-12-31");
  const [reportGenerated, setReportGenerated] = useState(false);

  /* ---------------- SAVE SUPERVISOR ---------------- */
  const handleSaveSupervisor = () => {
    if (editSupervisor.id) {
      setSupervisors((prev) =>
        prev.map((s) =>
          s.id === editSupervisor.id ? editSupervisor : s
        )
      );
    } else {
      setSupervisors((prev) => [
        ...prev,
        {
          ...editSupervisor,
          id: `SUP-${Math.floor(Math.random() * 1000)}`,
          workers: [],
        },
      ]);
    }
    setEditSupervisor(null);
  };

  /* ---------------- REPORT ACTIONS ---------------- */
  const handleGenerate = () => {
    setReportGenerated(true);
  };

  const handleDownload = (type) => {
    if (!reportGenerated) {
      alert("Please generate the report first.");
      return;
    }

    alert(
      `${type.toUpperCase()} generated successfully!\n\n` +
        `Report: ${reportType}\n` +
        `COLO: ${colo}\n` +
        `From: ${fromDate}\n` +
        `To: ${toDate}\n\n` +
        `(Backend integration later)`
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* ================= REPORTS ================= */}
      <Typography variant="h4" fontWeight={700} mb={2}>
        Reports
      </Typography>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                select
                fullWidth
                label="Report Type"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                {reportTypes.map((r) => (
                  <MenuItem key={r} value={r}>
                    {r}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                select
                fullWidth
                label="COLO"
                value={colo}
                onChange={(e) => setColo(e.target.value)}
              >
                {coloOptions.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                type="date"
                fullWidth
                label="From"
                InputLabelProps={{ shrink: true }}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                type="date"
                fullWidth
                label="To"
                InputLabelProps={{ shrink: true }}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={1}>
              <Button
                variant="contained"
                fullWidth
                onClick={handleGenerate}
              >
                Generate
              </Button>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body2" color="gray">
            ✔ Attendance Summary &nbsp;&nbsp;
            ✔ Task Completion &nbsp;&nbsp;
            ✔ Worker Performance
          </Typography>

          {reportGenerated && (
            <Typography sx={{ mt: 1 }} color="success.main">
              ✔ Report generated successfully. You can now download.
            </Typography>
          )}

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              mt: 2,
            }}
          >
            <Button
              variant="outlined"
              startIcon={<PictureAsPdfIcon />}
              onClick={() => handleDownload("pdf")}
            >
              Download PDF
            </Button>

            <Button
              variant="contained"
              startIcon={<GetAppIcon />}
              onClick={() => handleDownload("excel")}
            >
              Export Excel
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* ================= SUPERVISORS ================= */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h4" fontWeight={700}>
          Supervisors
        </Typography>

        <Button
          variant="contained"
          onClick={() =>
            setEditSupervisor({ name: "", colo: "", role: "Supervisor" })
          }
        >
          Add Supervisor
        </Button>
      </Box>

      <Card>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>COLO</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Team Size</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {supervisors.map((sup) => (
                <TableRow key={sup.id}>
                  <TableCell>{sup.name}</TableCell>
                  <TableCell>{sup.colo}</TableCell>
                  <TableCell>
                    <Chip label={sup.role} size="small" />
                  </TableCell>
                  <TableCell>{sup.workers.length}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setSelectedSupervisor(sup)}>
                      View
                    </Button>
                    <Button size="small" onClick={() => setEditSupervisor({ ...sup })}>
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ================= SUPERVISOR DETAILS ================= */}
      <Dialog
        open={Boolean(selectedSupervisor)}
        onClose={() => setSelectedSupervisor(null)}
        fullWidth
      >
        <DialogTitle>Supervisor Details</DialogTitle>
        <DialogContent dividers>
          {selectedSupervisor && (
            <>
              <Typography variant="h6">{selectedSupervisor.name}</Typography>
              <Typography color="gray">
                {selectedSupervisor.colo} • {selectedSupervisor.role}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography fontWeight={600}>Workers</Typography>
              {selectedSupervisor.workers.map((w) => (
                <Box
                  key={w.id}
                  sx={{ display: "flex", justifyContent: "space-between", py: 1 }}
                >
                  <Typography>{w.name}</Typography>
                  <Chip label={w.role} size="small" />
                </Box>
              ))}
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setEditSupervisor(selectedSupervisor);
              setSelectedSupervisor(null);
            }}
          >
            Edit Supervisor
          </Button>
          <Button onClick={() => setSelectedSupervisor(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ================= ADD / EDIT SUPERVISOR ================= */}
      <Dialog
        open={Boolean(editSupervisor)}
        onClose={() => setEditSupervisor(null)}
        fullWidth
      >
        <DialogTitle>
          {editSupervisor?.id ? "Edit Supervisor" : "Add Supervisor"}
        </DialogTitle>

        <DialogContent dividers>
          {editSupervisor && (
            <>
              <TextField
                label="Name"
                fullWidth
                sx={{ mb: 2 }}
                value={editSupervisor.name}
                onChange={(e) =>
                  setEditSupervisor({
                    ...editSupervisor,
                    name: e.target.value,
                  })
                }
              />

              <TextField
                select
                label="COLO"
                fullWidth
                sx={{ mb: 2 }}
                value={editSupervisor.colo}
                onChange={(e) =>
                  setEditSupervisor({
                    ...editSupervisor,
                    colo: e.target.value,
                  })
                }
              >
                {coloOptions.slice(1).map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Role"
                fullWidth
                value={editSupervisor.role}
                onChange={(e) =>
                  setEditSupervisor({
                    ...editSupervisor,
                    role: e.target.value,
                  })
                }
              >
                {roleOptions.map((r) => (
                  <MenuItem key={r} value={r}>
                    {r}
                  </MenuItem>
                ))}
              </TextField>
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setEditSupervisor(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveSupervisor}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
