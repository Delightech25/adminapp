import React, { useState, useMemo, useEffect } from "react";
import api from "../api/api";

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
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  MenuItem,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import FlagIcon from "@mui/icons-material/Flag";


import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

/* ---------------- MOCK DATA ---------------- */
// const attendanceData = [
//   {
//     id: 1,
//     worker: "Anil",
//     role: "Helper",
//     supervisor: "Ravi Kumar",
//     colo: "COLO A",
//     date: "2025-12-15",
//     checkIn: "09:02 AM",
//     checkOut: "06:05 PM",
//     status: "Present",
//     flag: "",
//     remarks: "",
//   },
//   {
//     id: 2,
//     worker: "Ramesh",
//     role: "Technician",
//     supervisor: "Mahesh",
//     colo: "COLO B",
//     date: "2025-12-15",
//     checkIn: "10:20 AM",
//     checkOut: "06:00 PM",
//     status: "Late",
//     flag: "",
//     remarks: "",
//   },
//   {
//     id: 3,
//     worker: "Suresh",
//     role: "Helper",
//     supervisor: "Ravi Kumar",
//     colo: "COLO A",
//     date: "2025-12-15",
//     checkIn: "-",
//     checkOut: "-",
//     status: "Absent",
//     flag: "",
//     remarks: "",
//   },
// ];


const colos = ["COLO A", "COLO B", "COLO C"];

export default function ManagerAttendance() {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  api
    .get("/api/attendance")
    .then((res) => {
const mapped = res.data.data.map((row) => ({
  id: row.id,
  worker: row.name,
  role: row.role,
  supervisor: "-", // until DB supports it
  colo: row.colo,
  date: row.date.split("T")[0],

  checkIn: row.clock_in,
  checkOut: row.clock_out,

  // ✅ ADD THESE
  inPhoto: row.in_photo,
  inPhotoTime: row.in_photo_time,
  outPhoto: row.out_photo,
  outPhotoTime: row.out_photo_time,

  status: row.status,
  flag: "",
  remarks: row.remarks || "",
}));


      setData(mapped);
    })
    .catch((err) => {
      console.error("Attendance fetch error:", err);
    });
}, []);

  const [dateFilter, setDateFilter] = useState("");
  const [coloFilter, setColoFilter] = useState("");
  const [viewRow, setViewRow] = useState(null);


  /* ---------------- FILTERED DATA ---------------- */
  const filteredData = useMemo(() => {
    return data.filter((row) => {
      const matchesDate = !dateFilter || row.date === dateFilter;
      const matchesColo = !coloFilter || row.colo === coloFilter;
      return matchesDate && matchesColo;
    });
  }, [data, dateFilter, coloFilter]);

  /* ---------------- STATUS COLOR ---------------- */
  const getStatusColor = (status) => {
    if (status === "Present") return "success";
    if (status === "Late") return "warning";
    if (status === "Absent") return "error";
    return "default";
  };


  

  /* ---------------- SAVE FLAG ---------------- */
  const handleSaveFlag = () => {
    setData((prev) =>
      prev.map((r) => (r.id === selected.id ? selected : r))
    );
    setSelected(null);
  };

  /* =================================================
     📊 ATTENDANCE SUMMARY (PIE CHART)
  ================================================= */
  const summaryData = useMemo(() => {
    const counts = { Present: 0, Late: 0, Absent: 0 };
    filteredData.forEach((r) => counts[r.status]++);
    return [
      { name: "Present", value: counts.Present },
      { name: "Late", value: counts.Late },
      { name: "Absent", value: counts.Absent },
    ];
  }, [filteredData]);

  const COLORS = ["#2ecc71", "#f1c40f", "#e74c3c"];

  /* =================================================
     📊 SUPERVISOR-WISE ATTENDANCE
  ================================================= */
  const supervisorData = useMemo(() => {
    const map = {};
    filteredData.forEach((r) => {
      if (!map[r.supervisor]) {
        map[r.supervisor] = { total: 0, present: 0 };
      }
      map[r.supervisor].total++;
      if (r.status === "Present") {
        map[r.supervisor].present++;
      }
    });

    return Object.keys(map).map((s) => ({
      supervisor: s,
      attendance: Math.round(
        (map[s].present / map[s].total) * 100
      ),
    }));
  }, [filteredData]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Attendance
      </Typography>

      {/* ================= FILTER BAR ================= */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField
                type="date"
                label="Date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                select
                label="COLO"
                fullWidth
                value={coloFilter}
                onChange={(e) => setColoFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {colos.map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ================= TABLE ================= */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Table>
        <TableHead>
  <TableRow>
    <TableCell>Worker</TableCell>
    <TableCell>Role</TableCell>
    <TableCell>Check-in</TableCell>
    <TableCell>Check-out</TableCell>
    <TableCell>Status</TableCell>
    <TableCell align="right">View</TableCell>
    <TableCell align="right">Flag</TableCell>
  </TableRow>
</TableHead>


          <TableBody>
  {filteredData.map((row) => (
    <TableRow
      key={row.id}
      sx={{
        bgcolor: row.status !== "Present" ? "#fff8e1" : "inherit",
      }}
    >
      <TableCell>{row.worker}</TableCell>
      <TableCell>{row.role}</TableCell>
      <TableCell>{row.checkIn}</TableCell>
      <TableCell>{row.checkOut}</TableCell>
      <TableCell>
        <Chip
          label={row.status}
          color={getStatusColor(row.status)}
          size="small"
        />
      </TableCell>

      {/* 👁 VIEW */}
      <TableCell align="right">
        <IconButton onClick={() => setViewRow(row)}>
          <VisibilityIcon />
        </IconButton>
      </TableCell>

      {/* 🚩 FLAG */}
      <TableCell align="right">
        <IconButton onClick={() => setSelected({ ...row })}>
          <FlagIcon />
        </IconButton>
      </TableCell>
    </TableRow>
  ))}
</TableBody>

          </Table>
        </CardContent>
      </Card>

      {/* ================= CHARTS ================= */}
      <Grid container spacing={3}>
        {/* ATTENDANCE SUMMARY */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Attendance Summary
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={summaryData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={80}
                  >
                    {summaryData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* SUPERVISOR-WISE */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Supervisor-wise Attendance (%)
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={supervisorData}>
                  <XAxis dataKey="supervisor" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="attendance" fill="#4c8ef7" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {/* ================= VIEW DIALOG ================= */}
<Dialog
  open={Boolean(viewRow)}
  onClose={() => setViewRow(null)}
  fullWidth
  maxWidth="sm"
>
  <DialogTitle>Attendance Details</DialogTitle>

  <DialogContent dividers>
    {viewRow && (
      <>
        <Typography><b>Worker:</b> {viewRow.worker}</Typography>
        <Typography><b>Role:</b> {viewRow.role}</Typography>
        <Typography><b>Supervisor:</b> {viewRow.supervisor}</Typography>
        <Typography><b>COLO:</b> {viewRow.colo}</Typography>
        <Typography><b>Date:</b> {viewRow.date}</Typography>

        <Typography sx={{ mt: 2 }}>
          <b>Check-in:</b> {viewRow.checkIn}
        </Typography>
        <img
          src={viewRow.inPhoto}
          alt="Check-in"  />
        <Typography variant="caption">
          Photo taken at: {viewRow.inPhotoTime}
        </Typography>
        <br />
          <Typography>
          <b>Check-out:</b> {viewRow.checkOut}
        </Typography>
        <img
          src={viewRow.outPhoto}
          alt="Check-out"  />
        <Typography variant="caption">
          Photo taken at: {viewRow.outPhotoTime}
        </Typography> 
      

        <Typography sx={{ mt: 2 }}>
          <b>Status:</b>{" "}
          <Chip
            label={viewRow.status}
            color={getStatusColor(viewRow.status)}
            size="small"
          />
        </Typography>

        {viewRow.flag && (
          <Typography sx={{ mt: 2 }}>
            <b>Flag:</b> {viewRow.flag}
          </Typography>
        )}

        {viewRow.remarks && (
          <Typography sx={{ mt: 1 }}>
            <b>Manager Remarks:</b> {viewRow.remarks}
          </Typography>
        )}
      </>
    )}
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setViewRow(null)}>Close</Button>
  </DialogActions>
</Dialog>


      {/* ================= FLAG DIALOG ================= */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth>
        <DialogTitle>Flag Attendance Issue</DialogTitle>
        <DialogContent dividers>
          {selected && (
            <>
              <Typography><b>Worker:</b> {selected.worker}</Typography>
              <Typography><b>Date:</b> {selected.date}</Typography>
              <Typography><b>Status:</b> {selected.status}</Typography>

              <TextField
                label="Flag Reason"
                fullWidth
                sx={{ mt: 2 }}
                value={selected.flag}
                onChange={(e) =>
                  setSelected({ ...selected, flag: e.target.value })
                }
              />

              <TextField
                label="Manager Remarks"
                multiline
                rows={3}
                fullWidth
                sx={{ mt: 2 }}
                value={selected.remarks}
                onChange={(e) =>
                  setSelected({ ...selected, remarks: e.target.value })
                }
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveFlag}>
            Save Flag
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
