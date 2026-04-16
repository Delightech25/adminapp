import React, { useEffect, useState, useMemo, useRef } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import Webcam from "react-webcam";

// ----------------------
// Helper Time Functions
// ----------------------
function toMinutes(time) {
  if (!time) return 0;
  const [t, modifier] = time.split(" ");
  let [hours, minutes] = t.split(":").map(Number);

  if (modifier === "PM" && hours !== 12) hours += 12;
  if (modifier === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function formatHHMM(mins) {
  if (!mins || mins <= 0) return "00:00";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function nowTimeString() {
  const d = new Date();
  let hours = d.getHours();
  const minutes = d.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  if (hours === 0) hours = 12;
  else if (hours > 12) hours -= 12;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )} ${ampm}`;
}

// ----------------------
// Initial Data
// ----------------------
// const initialAttendance = [
//   {
//     id: 1,
//     name: "Ravi Kumar",
//     role: "Helper",
//     colo: "COLO A",
//     hall: "Hall 1",
//     shiftStart: "09:00 AM",
//     shiftEnd: "06:00 PM",
//     clockIn: "09:05 AM",
//     clockOut: "06:02 PM",
//     gpsValid: true,
//     status: "Present",
//     date: "2025-12-05",
//     remarks: "Slightly late due to traffic",
//     gpsLocation: { lat: 17.4123, long: 78.4512 },
//     inPhoto: null,
//     outPhoto: null,
//     inPhotoTime: null,
//     outPhotoTime: null,
//   },
//   {
//     id: 2,
//     name: "Anita Sharma",
//     role: "Supervisor",
//     colo: "COLO B",
//     hall: "Hall 3",
//     shiftStart: "09:00 AM",
//     shiftEnd: "06:00 PM",
//     clockIn: null,
//     clockOut: null,
//     gpsValid: false,
//     status: "Absent",
//     date: "2025-12-05",
//     remarks: "No update received",
//     gpsLocation: null,
//     inPhoto: null,
//     outPhoto: null,
//     inPhotoTime: null,
//     outPhotoTime: null,
//   },
//   {
//     id: 3,
//     name: "Manoj Singh",
//     role: "Helper",
//     colo: "COLO A",
//     hall: "Hall 2",
//     shiftStart: "09:00 AM",
//     shiftEnd: "06:00 PM",
//     clockIn: "09:25 AM",
//     clockOut: "05:40 PM",
//     gpsValid: true,
//     status: "Late",
//     date: "2025-12-05",
//     remarks: "Late arrival",
//     gpsLocation: { lat: 17.404, long: 78.478 },
//     inPhoto: null,
//     outPhoto: null,
//     inPhotoTime: null,
//     outPhotoTime: null,
//   },
// ];

const roles = ["Helper", "Supervisor", "Site Manager", "Site Engineer"];
const colos = ["COLO A", "COLO B", "COLO C"];
const statuses = ["Present", "Absent", "Late", "Early Exit"];

export default function AttendanceManagement() {
  const [attendance, setAttendance] = useState([]);

  const [dateFilter, setDateFilter] = useState("2025-12-05");
  const [roleFilter, setRoleFilter] = useState("All");
  const [coloFilter, setColoFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewOpen, setViewOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [captureType, setCaptureType] = useState("IN"); // "IN" | "OUT"

  const webcamRef = useRef(null);

  // -------------------------
  // CALCULATE Total Hours + OT (with -2hr lunch)
  // -------------------------
  function calculateHours(rec) {
    if (!rec.clockIn || !rec.clockOut) {
      return { totalHHMM: "00:00", otHHMM: "00:00" };
    }

    const ci = toMinutes(rec.clockIn);
    const co = toMinutes(rec.clockOut);
    const shiftEnd = toMinutes(rec.shiftEnd);

    let total = co - ci;

    // Always deduct lunch: 12:30–2:30 (2 hours = 120 minutes)
    total -= 120;
    if (total < 0) total = 0;

    const ot = co > shiftEnd ? co - shiftEnd : 0;

    return {
      totalHHMM: formatHHMM(total),
      otHHMM: formatHHMM(ot),
    };
  }

  // -------------------------
  // FILTER + ENRICH DATA
  // -------------------------
  const filteredData = useMemo(() => {
    return attendance
      .map((rec) => ({
        ...rec,
        ...calculateHours(rec),
      }))
      .filter((a) => {
        const matchDate = a.date === dateFilter;
        const matchRole = roleFilter === "All" || a.role === roleFilter;
        const matchColo = coloFilter === "All" || a.colo === coloFilter;
        const matchStatus = statusFilter === "All" || a.status === statusFilter;
        return matchDate && matchRole && matchColo && matchStatus;
      });
  }, [attendance, dateFilter, roleFilter, coloFilter, statusFilter]);

  // -------------------------
  // CAMERA HANDLERS
  // -------------------------
  const openCamera = (record, type) => {
    setSelectedRecord(record);
    setCaptureType(type); // "IN" or "OUT"
    setCameraOpen(true);
  };

  const capturePhoto = () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc || !selectedRecord) return;

    const timeStr = nowTimeString();

    const updated = attendance.map((item) => {
      if (item.id === selectedRecord.id) {
        if (captureType === "IN") {
          return { ...item, inPhoto: imageSrc, inPhotoTime: timeStr };
        } else {
          return { ...item, outPhoto: imageSrc, outPhotoTime: timeStr };
        }
      }
      return item;
    });

    setAttendance(updated);

    // Also update currently viewed record (if dialog open)
    setSelectedRecord((prev) =>
      prev
        ? captureType === "IN"
          ? { ...prev, inPhoto: imageSrc, inPhotoTime: timeStr }
          : { ...prev, outPhoto: imageSrc, outPhotoTime: timeStr }
        : prev
    );

    setCameraOpen(false);
  };

  // -------------------------
  // VIEW HANDLER
  // -------------------------
  const openView = (rec) => {
    setSelectedRecord(rec);
    setViewOpen(true);
  };



useEffect(() => {
  fetchAttendance();
}, [dateFilter, roleFilter, coloFilter, statusFilter]);

const fetchAttendance = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/attendance", {
      params: {
        date: dateFilter,
        role: roleFilter,
        colo: coloFilter,
        status: statusFilter,
      },
    });

    setAttendance(res.data);
  } catch (err) {
    console.error(err);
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
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Attendance Management
        </Typography>

        {/* FILTERS */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              type="date"
              label="Date"
              InputLabelProps={{ shrink: true }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {roles.map((r) => (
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
              value={coloFilter}
              onChange={(e) => setColoFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {colos.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {statuses.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        {/* TABLE */}
        <Card>
          <CardContent>
            <Box
              component="table"
              sx={{ width: "100%", borderCollapse: "collapse" }}
            >
              <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                <Box component="tr">
                  {[
                    "Name",
                    "Role",
                    "Location",
                    "Shift",
                    "Clock-in",
                    "Clock-out",
                    "GPS",
                    "Status",
                    "Total Hrs",
                    "OT",
                    "IN Pic",
                    "OUT Pic",
                    "View",
                  ].map((h) => (
                    <Box
                      component="th"
                      key={h}
                      sx={{ p: 1.5, fontWeight: 600 }}
                    >
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filteredData.map((a) => (
                  <Box
                    component="tr"
                    key={a.id}
                    sx={{ borderBottom: "1px solid #eee" }}
                  >
                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.name}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.role}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.colo} / {a.hall}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.shiftStart} - {a.shiftEnd}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.clockIn || "-"}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.clockOut || "-"}
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.gpsValid ? (
                        <Chip
                          label="Valid"
                          icon={<LocationOnIcon />}
                          color="success"
                          size="small"
                        />
                      ) : (
                        <Chip
                          label="Invalid"
                          icon={<HighlightOffIcon />}
                          color="error"
                          size="small"
                        />
                      )}
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      <Chip
                        label={a.status}
                        color={
                          a.status === "Present"
                            ? "success"
                            : a.status === "Absent"
                            ? "error"
                            : a.status === "Late"
                            ? "warning"
                            : "default"
                        }
                        size="small"
                      />
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.totalHHMM}
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.otHHMM}
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.inPhoto ? (
                        <Chip label="Yes" color="success" size="small" />
                      ) : (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<CameraAltIcon />}
                          onClick={() => openCamera(a, "IN")}
                        >
                          Capture
                        </Button>
                      )}
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      {a.outPhoto ? (
                        <Chip label="Yes" color="success" size="small" />
                      ) : (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<CameraAltIcon />}
                          onClick={() => openCamera(a, "OUT")}
                        >
                          Capture
                        </Button>
                      )}
                    </Box>

                    <Box component="td" sx={{ p: 1.5 }}>
                      <IconButton onClick={() => openView(a)}>
                        <VisibilityIcon />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* CAMERA POPUP */}
      <Dialog
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Capture {captureType} Photo</DialogTitle>
        <DialogContent dividers>
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            style={{ width: "100%", borderRadius: 10 }}
            videoConstraints={{ facingMode: "environment" }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCameraOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={capturePhoto}>
            Capture
          </Button>
        </DialogActions>
      </Dialog>

      {/* VIEW DETAILS */}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Attendance Details</DialogTitle>
        <DialogContent dividers>
          {selectedRecord && (
            <>
              <Typography>
                <b>Name:</b> {selectedRecord.name}
              </Typography>
              <Typography>
                <b>Role:</b> {selectedRecord.role}
              </Typography>
              <Typography>
                <b>Location:</b> {selectedRecord.colo} /{" "}
                {selectedRecord.hall}
              </Typography>
              <Typography>
                <b>Date:</b> {selectedRecord.date}
              </Typography>
              <Typography>
                <b>Shift:</b> {selectedRecord.shiftStart} -{" "}
                {selectedRecord.shiftEnd}
              </Typography>
              <Typography>
                <b>Clock-in:</b>{" "}
                {selectedRecord.clockIn || "Not Recorded"}
              </Typography>
              <Typography>
                <b>Clock-out:</b>{" "}
                {selectedRecord.clockOut || "Not Recorded"}
              </Typography>
              <Typography>
                <b>Total Hours:</b> {selectedRecord.totalHHMM}
              </Typography>
              <Typography>
                <b>Overtime:</b> {selectedRecord.otHHMM}
              </Typography>
              <Typography>
                <b>Status:</b> {selectedRecord.status}
              </Typography>
              <Typography>
                <b>Remarks:</b> {selectedRecord.remarks || "None"}
              </Typography>

              {/* IN Photo */}
              <Box sx={{ mt: 3 }}>
                <Typography sx={{ fontWeight: 600 }}>IN Photo</Typography>
                {selectedRecord.inPhoto ? (
                  <>
                    <Typography sx={{ fontSize: 12, mb: 1 }}>
                      Captured At: {selectedRecord.inPhotoTime || "-"}
                    </Typography>
                    <Box
                      component="img"
                      src={selectedRecord.inPhoto}
                      alt="IN"
                      sx={{
                        width: "100%",
                        maxHeight: 220,
                        objectFit: "cover",
                        borderRadius: 2,
                        border: "1px solid #e0e0e0",
                      }}
                    />
                  </>
                ) : (
                  <Typography>No IN photo captured.</Typography>
                )}
              </Box>

              {/* OUT Photo */}
              <Box sx={{ mt: 3 }}>
                <Typography sx={{ fontWeight: 600 }}>OUT Photo</Typography>
                {selectedRecord.outPhoto ? (
                  <>
                    <Typography sx={{ fontSize: 12, mb: 1 }}>
                      Captured At: {selectedRecord.outPhotoTime || "-"}
                    </Typography>
                    <Box
                      component="img"
                      src={selectedRecord.outPhoto}
                      alt="OUT"
                      sx={{
                        width: "100%",
                        maxHeight: 220,
                        objectFit: "cover",
                        borderRadius: 2,
                        border: "1px solid #e0e0e0",
                      }}
                    />
                  </>
                ) : (
                  <Typography>No OUT photo captured.</Typography>
                )}
              </Box>

              {/* GPS INFO */}
              <Box sx={{ mt: 3 }}>
                <Typography sx={{ fontWeight: 600 }}>
                  GPS Location
                </Typography>
                {selectedRecord.gpsLocation ? (
                  <>
                    <Typography>
                      Latitude: {selectedRecord.gpsLocation.lat}
                    </Typography>
                    <Typography>
                      Longitude: {selectedRecord.gpsLocation.long}
                    </Typography>
                  </>
                ) : (
                  <Typography>No GPS Data</Typography>
                )}
              </Box>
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
