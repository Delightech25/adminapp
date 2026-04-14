import React, { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Divider,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";

/* ---------------- MOCK WORKERS DATA ---------------- */
const workersData = [
  {
    id: "WRK-101",
    name: "Ravi Kumar",
    role: "Helper",
    vendor: "Delightech Services",
    colo: "COLO A",
    supervisor: "Supervisor A",
    status: "Active",
    attendance: 94,
    documents: [
      { name: "Aadhar Card", verified: true },
      { name: "Vendor ID", verified: true },
      { name: "Medical Certificate", verified: false },
    ],
  },
  {
    id: "WRK-102",
    name: "Anita Sharma",
    role: "Cleaner",
    vendor: "TechCare Pvt Ltd",
    colo: "COLO B",
    supervisor: "Supervisor B",
    status: "On Leave",
    attendance: 88,
    documents: [
      { name: "Aadhar Card", verified: true },
      { name: "Vendor ID", verified: true },
    ],
  },
  {
    id: "WRK-103",
    name: "Suresh",
    role: "Helper",
    vendor: "Star Maintenance",
    colo: "COLO A",
    supervisor: "Supervisor A",
    status: "Active",
    attendance: 97,
    documents: [
      { name: "Aadhar Card", verified: true },
      { name: "Medical Certificate", verified: true },
    ],
  },
];

const statusColor = (status) => {
  if (status === "Active") return "success";
  if (status === "On Leave") return "warning";
  return "default";
};

export default function ManagerWorkers() {
  const [workers] = useState(workersData);
  const [search, setSearch] = useState("");
  const [coloFilter, setColoFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedWorker, setSelectedWorker] = useState(null);

  /* ---------------- FILTER LOGIC ---------------- */
  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      const matchSearch =
        w.name.toLowerCase().includes(search.toLowerCase()) ||
        w.supervisor.toLowerCase().includes(search.toLowerCase());

      const matchColo = !coloFilter || w.colo === coloFilter;
      const matchStatus = !statusFilter || w.status === statusFilter;

      return matchSearch && matchColo && matchStatus;
    });
  }, [workers, search, coloFilter, statusFilter]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Workers (Manager View)
      </Typography>

      {/* ---------------- FILTER BAR ---------------- */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                label="Search Worker / Supervisor"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                select
                fullWidth
                size="small"
                label="COLO"
                value={coloFilter}
                onChange={(e) => setColoFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="COLO A">COLO A</MenuItem>
                <MenuItem value="COLO B">COLO B</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                select
                fullWidth
                size="small"
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="On Leave">On Leave</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ---------------- WORKERS TABLE ---------------- */}
      <Card>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>COLO</TableCell>
                <TableCell>Supervisor</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Attendance %</TableCell>
                <TableCell align="right">View</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredWorkers.map((w) => (
                <TableRow key={w.id}>
                  <TableCell>{w.name}</TableCell>
                  <TableCell>{w.role}</TableCell>
                  <TableCell>{w.colo}</TableCell>
                  <TableCell>{w.supervisor}</TableCell>
                  <TableCell>
                    <Chip
                      label={w.status}
                      size="small"
                      color={statusColor(w.status)}
                    />
                  </TableCell>
                  <TableCell>{w.attendance}%</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => setSelectedWorker(w)}>
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {filteredWorkers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No workers found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ---------------- VIEW WORKER DETAILS ---------------- */}
      <Dialog
        open={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Worker Details</DialogTitle>

        <DialogContent dividers>
          {selectedWorker && (
            <>
              <Typography><b>Name:</b> {selectedWorker.name}</Typography>
              <Typography><b>Role:</b> {selectedWorker.role}</Typography>
              <Typography><b>Vendor:</b> {selectedWorker.vendor}</Typography>
              <Typography><b>COLO:</b> {selectedWorker.colo}</Typography>
              <Typography><b>Supervisor:</b> {selectedWorker.supervisor}</Typography>
              <Typography><b>Status:</b> {selectedWorker.status}</Typography>
              <Typography><b>Attendance:</b> {selectedWorker.attendance}%</Typography>

              <Divider sx={{ my: 2 }} />

              <Typography fontWeight={600}>Documents</Typography>

              {selectedWorker.documents.map((d, i) => (
                <Box
                  key={i}
                  sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}
                >
                  <Typography>{d.name}</Typography>
                  <Chip
                    size="small"
                    label={d.verified ? "Verified" : "Pending"}
                    color={d.verified ? "success" : "warning"}
                  />
                </Box>
              ))}
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelectedWorker(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
