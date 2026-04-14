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
} from "@mui/material";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import StarIcon from "@mui/icons-material/Star";
import AssignmentIcon from "@mui/icons-material/Assignment";
import InventoryIcon from "@mui/icons-material/Inventory2";
import ScheduleIcon from "@mui/icons-material/Schedule";

import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function Dashboard() {
  const barData = [
    { name: "COLO A", value: 80 },
    { name: "COLO B", value: 60 },
    { name: "COLO C", value: 50 },
    { name: "COLO D", value: 30 },
  ];

  const efficiency = [
    { name: "Day 1", value: 40 },
    { name: "Day 2", value: 55 },
    { name: "Day 3", value: 50 },
    { name: "Day 4", value: 80 },
  ];

  const usage = [
    { name: "W1", value: 20 },
    { name: "W2", value: 50 },
    { name: "W3", value: 40 },
    { name: "W4", value: 70 },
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
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3, ml: 1 }}>
        Dashboard
      </Typography>

      {/* Top Row – Tasks, Inventory, Attendance */}
      <Grid container spacing={3}>
        {/* Tasks Overview */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <Box sx={iconBox}>
                  <AssignmentIcon sx={{ color: "#4c8ef7", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">Tasks Overview</Typography>
              </Box>

              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                120
              </Typography>

              <Box sx={{ mt: 8 }}>
                <Typography>
                  Total Task:  34 <br />
                 <Chip label="Pending" size="small" color="warning" /> {"80"} <br />
                  Completed:    6
                </Typography>
                {/* <Grid container rowSpacing={1.8}>
                  <Grid item xs={6}>Total Tasks</Grid>
                  <Grid item xs={6} sx={{ textAlign: "right" }}>34</Grid><br />

                  <Grid item xs={6}><Chip label="Pending" size="small" color="warning" /></Grid>
                  <Grid item xs={6} sx={{ textAlign: "right" }}>80</Grid>

                  <Grid item xs={6}>Completed</Grid>
                  <Grid item xs={6} sx={{ textAlign: "right" }}>6</Grid>

                  <Grid item xs={6}>Overdue</Grid>
                  <Grid item xs={6} sx={{ textAlign: "right" }}>6</Grid>
                </Grid> */}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#f1e9ff" }}>
                  <InventoryIcon sx={{ color: "#8a63ff", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">Inventory</Typography>
              </Box>
              <Typography variant="h3" sx={{ mt: 1 }}>15%</Typography>
              <Typography sx={{ color: "gray" }}>Present</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Attendance */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#e7f8ed" }}>
                  <ScheduleIcon sx={{ color: "#2ecc71", fontSize: 28 }} />
                </Box>
                <Typography variant="h6">Attendance</Typography>
              </Box>
              <Typography variant="h3" sx={{ mt: 1 }}>95%</Typography>
              <Typography sx={{ color: "gray" }}>Late</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Ratings */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ ...iconBox, background: "#eee8ff" }}>
                  <StarIcon sx={{ color: "#7e57c2", fontSize: 30 }} />
                </Box>
                <Typography variant="h6">Ratings</Typography>
              </Box>
              <Typography variant="h4" sx={{ mt: 1 }}>4.5</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        {/* COLO */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>COLO Task Completion</Typography>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#4c8ef7" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Efficiency */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Efficiency Trend</Typography>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={efficiency}>
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#7e57c2" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory Usage */}
        <Grid item xs={12} md={4}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Inventory Usage Trend</Typography>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={usage}>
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
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Alerts</Typography>

              <List>
                <ListItem>
                  <ListItemIcon><WarningIcon sx={{ color: "#f2c200" }} /></ListItemIcon>
                  <ListItemText primary="Unsubmitted Inventory flagged Overdue" />
                </ListItem>

                <ListItem>
                  <ListItemIcon><CheckCircleIcon sx={{ color: "#4c8ef7" }} /></ListItemIcon>
                  <ListItemText primary="Suggestion generated for Task #456" />
                </ListItem>

                <ListItem>
                  <ListItemIcon><WarningIcon sx={{ color: "red" }} /></ListItemIcon>
                  <ListItemText primary="Task #87 marked as Critical" />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
