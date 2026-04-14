import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
} from "@mui/material";

import PeopleIcon from "@mui/icons-material/People";
import AssignmentIcon from "@mui/icons-material/Assignment";
import ErrorIcon from "@mui/icons-material/Error";
import ScheduleIcon from "@mui/icons-material/Schedule";
import WarningIcon from "@mui/icons-material/Warning";
import VisibilityIcon from "@mui/icons-material/Visibility";

import { useNavigate } from "react-router-dom";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
} from "recharts";

export default function ManagerDashboard() {
  const navigate = useNavigate();

  /* ---------- DATA (TEMP / API LATER) ---------- */
  const taskStatus = [
    { name: "Pending", value: 18 },
    { name: "Completed", value: 12 },
    { name: "Overdue", value: 4 },
  ];

  const attendanceData = [
    { name: "Present", value: 92 },
    { name: "Absent", value: 8 },
  ];

  const COLORS = ["#f39c12", "#2ecc71", "#e74c3c"];

  const cardStyle = {
    borderRadius: 16,
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  };

  /* ---------- UI ---------- */
  return (
    <Box sx={{ p: 3, bgcolor: "#f3f6fb", minHeight: "100vh" }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Manager Dashboard
      </Typography>

      {/* ================= KPI CARDS ================= */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Card sx={cardStyle}>
            <CardContent>
              <PeopleIcon color="primary" />
              <Typography variant="h6">Total Workers</Typography>
              <Typography variant="h3" fontWeight={700}>120</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={cardStyle}>
            <CardContent>
              <ScheduleIcon color="success" />
              <Typography variant="h6">Present Today</Typography>
              <Typography variant="h3" fontWeight={700}>110</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={cardStyle}>
            <CardContent>
              <AssignmentIcon color="secondary" />
              <Typography variant="h6">Active Tasks</Typography>
              <Typography variant="h3" fontWeight={700}>34</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={cardStyle}>
            <CardContent>
              <ErrorIcon color="error" />
              <Typography variant="h6">Issues</Typography>
              <Typography variant="h3" fontWeight={700}>6</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ================= CHARTS ================= */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Task Status */}
        <Grid item xs={12} md={6}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Task Status
              </Typography>

              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={taskStatus}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={90}
                  >
                    {taskStatus.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <Box sx={{ textAlign: "center", mt: 1 }}>
                <Chip label="Pending" color="warning" size="small" sx={{ mr: 1 }} />
                <Chip label="Completed" color="success" size="small" sx={{ mr: 1 }} />
                <Chip label="Overdue" color="error" size="small" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Attendance */}
        <Grid item xs={12} md={6}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Attendance Overview
              </Typography>

              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={attendanceData}>
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#4c8ef7" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ================= ALERTS ================= */}
      <Grid container spacing={6} sx={{ mt: 4 }}>
        <Grid item xs={12}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h5" mb={4}>
                Critical Alerts / Issues
              </Typography>

              <List>
                <ListItem
                  secondaryAction={
                    <Button
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() => navigate("/issues-approvals")}
                    >
                            View
                    </Button>
                  }
                >
                  <ListItemIcon>
                    <WarningIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText primary="Inventory not submitted – COLO B" />
                </ListItem>

                <ListItem
                  secondaryAction={
                    <Button
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() => navigate("/issues-approvals")}
                    >
                      View
                    </Button>
                  }
                >
                  <ListItemIcon>
                    <WarningIcon color="error" />
                  </ListItemIcon>
                  <ListItemText primary="Task #87 marked Critical" />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* NOTE */}
      <Typography
        variant="caption"
        sx={{ display: "block", mt: 2, color: "gray" }}
      >
        🟡 Manager can only view data. Task creation or editing is not allowed.
      </Typography>
    </Box>
  );
}
