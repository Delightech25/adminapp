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
  Avatar,
  Button,
} from "@mui/material";

import PeopleIcon from "@mui/icons-material/People";
import AssignmentIcon from "@mui/icons-material/Assignment";
import InventoryIcon from "@mui/icons-material/Inventory2";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ReportIcon from "@mui/icons-material/Assessment";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import WarningIcon from "@mui/icons-material/Warning";

import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function SupervisorDashboard() {
  const taskStats = [
    { name: "Cleaning", value: 70 },
    { name: "Dusting", value: 55 },
    { name: "Sanitizing", value: 40 },
    { name: "Trash", value: 85 },
  ];

  const teamPerformance = [
    { name: "Week 1", value: 60 },
    { name: "Week 2", value: 70 },
    { name: "Week 3", value: 65 },
    { name: "Week 4", value: 80 },
  ];

  const stockTrend = [
    { name: "W1", value: 30 },
    { name: "W2", value: 45 },
    { name: "W3", value: 35 },
    { name: "W4", value: 60 },
  ];

  const cardStyle = {
    borderRadius: "16px",
    padding: "6px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
    background: "#ffffff",
  };

  const iconBox = {
    background: "#eef4ff",
    padding: "10px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 45,
    height: 45,
    marginRight: "12px",
  };

  return (
    <Box sx={{ background: "#f3f6fb", minHeight: "100vh", p: 2 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3, ml: 2 }}>
        Supervisor Dashboard
      </Typography>

      {/* Top Row Section */}
      <Grid container spacing={5}>
        {/* Manage Users */}
        <Grid item xs={12} md={5}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={iconBox}>
                  <PeopleIcon sx={{ color: "#4c8ef7", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">User & Role Management</Typography>
              </Box>

              <Typography variant="h3" sx={{ mt: 2 }}>56</Typography>
              <Typography sx={{ color: "gray" }}>Active Accounts</Typography>

              <Box sx={{ mt: 2 }}>
                <Chip label="Internal" color="primary" size="small" sx={{ mr: 1 }} />
                <Chip label="Vendor" color="warning" size="small" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory */}
        <Grid item xs={12} md={5}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#f1e9ff" }}>
                  <InventoryIcon sx={{ color: "#8a63ff", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">Stock Availability</Typography>
              </Box>

              <Typography variant="h3" sx={{ mt: 2 }}>36%</Typography>
              <Typography sx={{ color: "gray" }}>Available in Storage</Typography>

              <Button variant="contained" size="small" sx={{ mt: 2 }}>
                View Locations
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Attendance */}
        <Grid item xs={12} md={5}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#e7f8ed" }}>
                  <ScheduleIcon sx={{ color: "#2ecc71", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">Helper Attendance</Typography>
              </Box>

              <Typography variant="h3" sx={{ mt:  2 }}>92%</Typography>
              <Typography sx={{ color: "gray" }}>Verified Attendance</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Reports */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#eee8ff" }}>
                  <ReportIcon sx={{ color: "#7e57c2", fontSize: 30 }} />
                </Box>
                <Typography variant="h6">Reports</Typography>
              </Box>

              <Typography variant="h4" sx={{ mt: 2 }}>12</Typography>
              <Typography sx={{ color: "gray" }}>Team Performance Reports</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Requests */}
        <Grid item xs={12} md={5}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#fff4e6" }}>
                  <AddShoppingCartIcon sx={{ color: "#ff9800", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">Requests</Typography>
              </Box>

              <Typography variant="h4" sx={{ mt: 2 }}>18</Typography>
              <Typography sx={{ color: "gray" }}>Pending Inventory / Service Requests</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Suggestions */}
        <Grid item xs={12} md={5}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#e8f5ff" }}>
                  <LightbulbIcon sx={{ color: "#03a9f4", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">Suggestions</Typography>
              </Box>

              <Typography variant="h4" sx={{ mt: 1 }}>8</Typography>
              <Typography sx={{ color: "gray" }}>Ideas Submitted</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Housekeeping Tasks */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 4 }}>Housekeeping Task Status</Typography>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={taskStats}>
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#4c8ef7" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Team Performance */}
        <Grid item xs={12} md={5}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Team Performance Trend</Typography>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={teamPerformance}>
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#7e57c2" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Stock Usage Trend */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 4 }}>Stock Usage Trend</Typography>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={stockTrend}>
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#a45deb" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alerts */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 4 }}>Alerts</Typography>

              <List>
                <ListItem>
                  <ListItemIcon><WarningIcon sx={{ color: "#f2c200" }} /></ListItemIcon>
                  <ListItemText primary="Low Stock: Cleaning Liquids running below threshold" />
                </ListItem>

                <ListItem>
                  <ListItemIcon><WarningIcon sx={{ color: "red" }} /></ListItemIcon>
                  <ListItemText primary="Attendance Alert: Helper #23 missed 2 consecutive days" />
                </ListItem>

                <ListItem>
                  <ListItemIcon><WarningIcon sx={{ color: "#4c8ef7" }} /></ListItemIcon>
                  <ListItemText primary="Pending Task: Server room dusting overdue by 1 day" />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
