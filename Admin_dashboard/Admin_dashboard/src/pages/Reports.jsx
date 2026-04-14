import React, { useMemo, useState, useEffect } from "react";
import api from "../api/api";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

import AssessmentIcon from "@mui/icons-material/Assessment";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
// import Inventory2Icon from "@mui/icons-material/Inventory2";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import GetAppIcon from "@mui/icons-material/GetApp";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TableChartIcon from "@mui/icons-material/TableChart";
import DateRangeIcon from "@mui/icons-material/DateRange";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// ---------- Dummy data for analytics ----------
// const taskCompletionData = [
//   { colo: "COLO A", completed: 120, pending: 15 },
//   { colo: "COLO B", completed: 90, pending: 22 },
//   { colo: "COLO C", completed: 60, pending: 12 },
// ];

// const orderRevenueData = [
//   { month: "Aug", revenue: 45000 },
//   { month: "Sep", revenue: 52000 },
//   { month: "Oct", revenue: 61000 },
//   { month: "Nov", revenue: 58000 },
//   { month: "Dec", revenue: 64000 },
// ];

// const attendanceTrendData = [
//   { day: "Mon", present: 18, absent: 2 },
//   { day: "Tue", present: 19, absent: 1 },
//   { day: "Wed", present: 17, absent: 3 },
//   { day: "Thu", present: 20, absent: 0 },
//   { day: "Fri", present: 18, absent: 2 },
// ];


// const COLORS = ["#4c8ef7", "#7e57c2", "#ffb300", "#43a047"];

// // Dummy table data preview
// const sampleRows = [
//   {
//     id: "ROW-001",
//     colo: "COLO A",
//     metric: "Tasks Completed",
//     value: "120",
//     period: "Dec 2025",
//   },
//   {
//     id: "ROW-002",
//     colo: "COLO B",
//     metric: "Orders",
//     value: "34",
//     period: "Dec 2025",
//   },
//   {
//     id: "ROW-003",
//     colo: "COLO C",
//     metric: "Attendance %",
//     value: "96%",
//     period: "Dec 2025",
//   },
// ];

// const reportTypes = [
//   "Task Performance",
//   "Orders & Revenue",
//   // "Inventory Usage",
//   "Attendance & Payroll",
//   "Full Summary",
// ];

// const colos = ["All COLOs", "COLO A", "COLO B", "COLO C"];

// --------------------------------------------------------

export default function Reports() {
//   const [reportType, setReportType] = useState([]);
//   const [coloFilter, setColoFilter] = useState("All COLOs");
//   const [dateFrom, setDateFrom] = useState("2025-12-01");
//   const [dateTo, setDateTo] = useState("2025-12-31");

// // const [taskCompletionData, orderRevenueData, attendanceTrendData] = useMemo([]);
// // const [sampleRows, reportTypes, colos] = useMemo([]);

const [reportType, setReportType] = useState("");
const [coloFilter, setColoFilter] = useState("All COLOs");
const [dateFrom, setDateFrom] = useState("2025-12-01");
const [dateTo, setDateTo] = useState("2025-12-31");


const [taskCompletionData, setTaskCompletionData] = useState([]);
const [orderRevenueData, setOrderRevenueData] = useState([]);
const [attendanceTrendData, setAttendanceTrendData] = useState([]);
const [previewRows, setPreviewRows] = useState([]);


const reportTypes = [
  "Task Performance",
  "Orders & Revenue",
  "Attendance & Payroll",
  "Full Summary",
];

const colos = ["All COLOs", "COLO A", "COLO B", "COLO C"];

const sampleRows = [];

const [summary, setSummary] = useState({
  tasksCompleted: 0,
  pendingTasks: 0,
  totalOrders: 0,
  totalRevenue: 0,
  attendanceRate: 0,
});


useEffect(() => {
  const fetchSummary = async () => {
    try {
      const res = await api.get("/api/reports/summary");
      setSummary(res.data);
    } catch (err) {
      console.error("REPORT SUMMARY FETCH ERROR", err);
    }
  };

  fetchSummary();
}, []);
useEffect(() => {
  const fetchTaskCompletionByColo = async () => {
    try {
      const res = await api.get("/api/reports/tasks-by-colo");
      setTaskCompletionData(
        res.data.map(item => ({
          colo: item.colo,
          completed: Number(item.completed),
          pending: Number(item.pending),
        }))
      );
    } catch (err) {
      console.error("TASK BY COLO FETCH ERROR", err);
    }
  };

  fetchTaskCompletionByColo();
}, []);

useEffect(() => {
  const fetchMonthlyRevenue = async () => {
    try {
      const res = await api.get("/api/reports/monthly-revenue");
      setOrderRevenueData(
        res.data.map(item => ({
          month: item.month,
          revenue: Number(item.revenue),
        }))
      );
    } catch (err) {
      console.error("MONTHLY REVENUE FETCH ERROR", err);
    }
  };

  fetchMonthlyRevenue();
}, []);

useEffect(() => {
  const fetchAttendanceTrend = async () => {
    try {
      const res = await api.get("/api/reports/attendance-trend");
      setAttendanceTrendData(
        res.data.map(item => ({
          day: item.day,
          present: Number(item.present),
          absent: Number(item.absent),
        }))
      );
    } catch (err) {
      console.error("ATTENDANCE TREND FETCH ERROR", err);
    }
  };

  fetchAttendanceTrend();
}, []);


useEffect(() => {
  if (!reportType) return;

  const fetchPreview = async () => {
    try {
      const res = await api.get("/api/reports/preview", {
        params: {
          reportType,
          from: dateFrom,
          to: dateTo,
        },
      });
      setPreviewRows(res.data);
    } catch (err) {
      console.error("PREVIEW FETCH ERROR", err);
    }
  };

  fetchPreview();
}, [reportType, dateFrom, dateTo]);



  // const handleDownload = (format) => {
  //   // For now just front-end stub
  //   alert(
  //     `Generating ${format.toUpperCase()} for:\n\nType: ${reportType}\nCOLO: ${coloFilter}\nFrom: ${dateFrom}\nTo: ${dateTo}\n\n(Connect to backend later.)`
  //   );
  // };

const handleDownload = async (format) => {
  try {
    const endpoint =
      format === "pdf"
        ? "/api/reports/export/pdf"
        : "/api/reports/export/excel";

    const response = await api.get(endpoint, {
      params: {
        reportType,
        from: dateFrom,
        to: dateTo,
        colo: coloFilter,
      },
      responseType: "blob", // IMPORTANT
    });

    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = format === "pdf" ? "report.pdf" : "report.xlsx";
    a.click();

    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error("EXPORT ERROR", err);
    alert("Download failed");
  }
};


const previewTitle = useMemo(() => {
  if (reportType === "Task Performance") return "Task Performance Preview";
  if (reportType === "Orders & Revenue") return "Orders & Revenue Preview";
  if (reportType === "Attendance & Payroll")
    return "Attendance & Payroll Preview";
  return "Full Summary Preview";
}, [reportType]);


  return (
    <Box
      sx={{
        background: "#e6f0ff",
        minHeight: "100vh",
        padding: "30px",
      }}
    >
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
        {/* HEADER */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            mb: 3,
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <AssessmentIcon sx={{ color: "#4c8ef7" }} />
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Reports & Analytics
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <DateRangeIcon sx={{ color: "#1E88E5" }} />
            <Typography variant="body2">
              Period: <b>Custom Range</b>
            </Typography>
          </Box>
        </Box>

        {/* SUMMARY CARDS */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <AssignmentTurnedInIcon sx={{ color: "#4c8ef7", mr: 1 }} />
                  <Typography variant="subtitle2">Tasks Completed</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.tasksCompleted}
                </Typography>
                <Typography variant="caption" sx={{ color: "gray" }}>
                  Pending: {summary.pendingTasks}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <ShoppingCartIcon sx={{ color: "#7e57c2", mr: 1 }} />
                  <Typography variant="subtitle2">
                    Orders & Revenue
                  </Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.totalOrders}
                </Typography>
                <Typography variant="caption" sx={{ color: "gray" }}>
                  Revenue: ₹{summary.totalRevenue.toLocaleString("en-IN")}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* <Grid item xs={12} md={3}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Inventory2Icon sx={{ color: "#ffb300", mr: 1 }} />
                  <Typography variant="subtitle2">
                    Inventory Warnings
                  </Typography>
                </Box>
                
               
              </CardContent>
            </Card>
          </Grid> */}

          <Grid item xs={12} md={3}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <AccessTimeIcon sx={{ color: "#43a047", mr: 1 }} />
                  <Typography variant="subtitle2">
                    Attendance Rate
                  </Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.attendanceRate}%
                </Typography>
                <Typography variant="caption" sx={{ color: "gray" }}>
                  This month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* CHARTS ROW 1 */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {/* Task completion per COLO */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, height: "100%" }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Task Completion by COLO
                </Typography>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={taskCompletionData}>
  <XAxis dataKey="colo" />
  <YAxis />
  <Tooltip />
  <Legend />
  <Bar dataKey="completed" name="Completed" />
  <Bar dataKey="pending" name="Pending" />
</BarChart>

                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Orders revenue trend */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, height: "100%" }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Monthly Revenue Trend
                </Typography>
                <ResponsiveContainer width="100%" height={250}>
                 <LineChart data={orderRevenueData}>
  <XAxis dataKey="month" />
  <YAxis />
  <Tooltip />
  <Legend />
  <Line type="monotone" dataKey="revenue" name="Revenue (₹)" />
</LineChart>

                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* CHARTS ROW 2 */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {/* Attendance trend */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, height: "100%" }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Attendance Trend (Week)
                </Typography>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={attendanceTrendData}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip />
  <Legend />
  <Line type="monotone" dataKey="present" name="Present" />
  <Line type="monotone" dataKey="absent" name="Absent" />
</LineChart>

                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Inventory usage pie */}
          {/* <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, height: "100%" }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Inventory Usage Breakdown
                </Typography>
                <ResponsiveContainer width="100%" height={250}>
                  
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid> */}
        </Grid>

        {/* REPORT GENERATOR: Filters + Download */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mb: 2,
                alignItems: "center",
              }}
            >
              <Typography variant="h6">Report Generator</Typography>
              <TableChartIcon sx={{ color: "#4c8ef7" }} />
            </Box>

            {/* Filters */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} md={4}>
                <TextField
  select
  fullWidth
  size="small"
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
                  size="small"
                  label="COLO"
                  value={coloFilter}
                  onChange={(e) => setColoFilter(e.target.value)}
                >
                  {colos.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="From"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="To"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Download buttons */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 1.5,
                mb: 2,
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
                Download Excel
              </Button>
            </Box>

            {/* Preview table */}
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              {previewTitle}
            </Typography>

            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f0f3fa" }}>
                  {["ID", "COLO", "Metric", "Value", "Period"].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 600, fontSize: "0.9rem" }}>
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {previewRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.colo}</TableCell>
                    <TableCell>{row.metric}</TableCell>
                    <TableCell>{row.value}</TableCell>
                    <TableCell>{row.period}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <Typography
              variant="caption"
              sx={{ color: "gray", display: "block", mt: 1 }}
            >
              * This is a sample preview. In production, data will come from the
              backend based on selected filters and will generate real PDF/Excel
              files.
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
