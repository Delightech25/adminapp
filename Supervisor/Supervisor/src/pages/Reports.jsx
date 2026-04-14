import React, { useMemo, useState } from "react";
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
  Chip,
} from "@mui/material";

import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import GroupIcon from "@mui/icons-material/Group";
import GetAppIcon from "@mui/icons-material/GetApp";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TableChartIcon from "@mui/icons-material/TableChart";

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
} from "recharts";

/* ---------------- CONTEXT ---------------- */
const supervisor = {
  name: "Ravi Kumar",
  team: "COLO A – Operations Team",
};

/* ---------------- DATA ---------------- */
const taskData = [
  { day: "Mon", completed: 22, pending: 3 },
  { day: "Tue", completed: 25, pending: 2 },
  { day: "Wed", completed: 20, pending: 5 },
  { day: "Thu", completed: 28, pending: 1 },
  { day: "Fri", completed: 25, pending: 4 },
];

const attendanceData = [
  { day: "Mon", present: 18, absent: 2 },
  { day: "Tue", present: 19, absent: 1 },
  { day: "Wed", present: 17, absent: 3 },
  { day: "Thu", present: 20, absent: 0 },
  { day: "Fri", present: 18, absent: 2 },
];

const previewRows = [
  { id: "R-01", metric: "Tasks Completed", value: "120", period: "Dec 2025" },
  { id: "R-02", metric: "Pending Tasks", value: "15", period: "Dec 2025" },
  { id: "R-03", metric: "Attendance %", value: "95%", period: "Dec 2025" },
  { id: "R-04", metric: "Productivity Score", value: "8.6", period: "Dec 2025" },
];

const reportTypes = [
  "Team Task Performance",
  "Attendance Summary",
  "Productivity Report",
];

export default function SupervisorReports() {
  const [reportType, setReportType] = useState(reportTypes[0]);

  const summary = useMemo(
    () => ({
      tasks: 120,
      pending: 15,
      attendance: 95,
      productivity: 8.6,
    }),
    []
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        background: "#f5f7fb",
        p: { xs: 4, md: 6 },
      }}
    >
      {/* ================= HEADER ================= */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>
          Supervisor Dashboard
        </Typography>
        <Typography color="text.secondary">
          {supervisor.team} • Live Performance Overview
        </Typography>
      </Box>

      {/* ================= KPI CARDS ================= */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          {
            label: "Tasks Completed",
            value: summary.tasks,
            icon: <AssignmentTurnedInIcon color="primary" />,
          },
          {
            label: "Pending Tasks",
            value: summary.pending,
            icon: <AccessTimeIcon color="warning" />,
          },
          {
            label: "Attendance %",
            value: `${summary.attendance}%`,
            icon: <GroupIcon color="success" />,
          },
          {
            label: "Productivity Score",
            value: summary.productivity,
            icon: <GroupIcon color="secondary" />,
          },
        ].map((item, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card
              sx={{
                height: "100%",
                borderRadius: 3,
                boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
              }}
            >
              <CardContent>
                {item.icon}
                <Typography variant="body2" color="text.secondary">
                  {item.label}
                </Typography>
                <Typography variant="h4" fontWeight={700}>
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ================= CHARTS ================= */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h4" mb={2}>
                Daily Task Performance
              </Typography>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={taskData}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" fill="#1976d2" />
                  <Bar dataKey="pending" fill="#ffb300" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h4" mb={5}>
                Attendance Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={attendanceData}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line dataKey="present" stroke="#2e7d32" strokeWidth={2} />
                  <Line dataKey="absent" stroke="#d32f2f" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ================= REPORT GENERATOR ================= */}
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
            <Typography variant="h6">Custom Report Generator</Typography>
            <Chip label="Supervisor Only" color="primary" />
          </Box>

          <Grid container spacing={2} mb={3}>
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
          </Grid>

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button startIcon={<PictureAsPdfIcon />} variant="outlined">
              PDF
            </Button>
            <Button startIcon={<GetAppIcon />} variant="contained">
              Excel
            </Button>
          </Box>

          <Typography mt={3} mb={1} fontWeight={600}>
            Report Preview
          </Typography>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Metric</TableCell>
                <TableCell>Value</TableCell>
                <TableCell>Period</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {previewRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.id}</TableCell>
                  <TableCell>{row.metric}</TableCell>
                  <TableCell>{row.value}</TableCell>
                  <TableCell>{row.period}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}
