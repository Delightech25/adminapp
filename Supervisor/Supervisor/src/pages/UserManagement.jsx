/**
 * SUPERVISOR TEAM TABLE VIEW WITH VIEW + EDIT
 *
 * ✔ Supervisor can view helpers under them (VIEW dialog)
 * ✔ Supervisor can edit helper details (EDIT dialog)
 * ✔ No delete, no create
 * ✔ Clean Material UI design
 */

import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  FormControl,
  Select,
  InputLabel,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";

// const cardStyle = {
//   borderRadius: "16px",
//   padding: "16px",
//   boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
//   background: "#ffffff",
// };

// // Supervisor Info (sample)
// const supervisorInfo = {
//   name: "Anita Sharma",
//   role: "Supervisor",
//   location: "COLO B / Hall 2",
// };

// // Helpers under this supervisor
// const initialHelpers = [
//   {
//     id: 1,
//     name: "Ravi Kumar",
//     phone: "9876543210",
//     colo: "COLO B / Hall 1",
//     status: "Active",
//     lastAttendance: "2025-12-10",
//   },
//   {
//     id: 2,
//     name: "Manoj Singh",
//     phone: "9876123456",
//     colo: "COLO B / Hall 3",
//     status: "Inactive",
//     lastAttendance: "2025-12-08",
//   },
//   {
//     id: 3,
//     name: "Suresh Das",
//     phone: "9876001122",
//     colo: "COLO B / Hall 2",
//     status: "Active",
//     lastAttendance: "2025-12-11",
//   },
// ];

export default function SupervisorTeamTable() {
  const [helpers, setHelpers] = useState([]);
  const [supervisorInfo, setSupervisorInfo] = useState({});
  const [loading, setLoading] = useState(true);
 const cardStyle = {
  borderRadius: "16px",
  padding: "16px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  background: "#ffffff",
};
  // Dialog states
  const [openView, setOpenView] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedHelper, setSelectedHelper] = useState(null);

  // Open View Dialog
  const openViewDialog = (helper) => {
    setSelectedHelper(helper);
    setOpenView(true);
  };

  const closeViewDialog = () => {
    setOpenView(false);
    setSelectedHelper(null);
  };

  // Open Edit Dialog
  const openEditDialog = (helper) => {
    setSelectedHelper({ ...helper });
    setOpenEdit(true);
  };

  const closeEditDialog = () => {
    setOpenEdit(false);
    setSelectedHelper(null);
  };

const saveHelper = async () => {
  try {
    const token = localStorage.getItem("token");

    await axios.put(
      `http://localhost:8000/api/supervisor/helper/${selectedHelper.id}`,
      selectedHelper,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    fetchSupervisorData(); // refresh data
    closeEditDialog();

  } catch (error) {
    console.log("Update error:", error);
  }
};

useEffect(() => {
  console.log("Component loaded");  // ✅ ADD HERE
  fetchSupervisorData();
}, []);

const fetchSupervisorData = async () => {
  try {
    console.log("Fetching supervisor data..."); // ✅ ADD HERE

    const token = localStorage.getItem("token");

    const profileRes = await axios.get(
      "http://localhost:8000/api/supervisor/profile",
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log("Profile Response:", profileRes.data); // ✅ ADD HERE

    const helpersRes = await axios.get(
      "http://localhost:8000/api/supervisor/helpers",
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log("Helpers Response:", helpersRes.data); // ✅ ADD HERE

    setSupervisorInfo(profileRes.data.data);
    setHelpers(helpersRes.data.data);

  } catch (error) {
    console.log("API Error:", error); // ✅ ADD HERE
  }
};


  return (
    <Box sx={{ background: "#e8f1ff", minHeight: "100vh", p: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Team Under Supervisor
      </Typography>

      {/* SUPERVISOR INFO CARD */}
      <Card sx={{ ...cardStyle, mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Supervisor Overview
          </Typography>

          <Typography><strong>Name:</strong> {supervisorInfo?.name || "N/A"}</Typography>
          <Typography><strong>Role:</strong> {supervisorInfo?.role || "N/A"}</Typography>
<Typography>
  <strong>Assigned COLO:</strong> {supervisorInfo?.colo || "N/A"}
</Typography>
        </CardContent>
      </Card>

      {/* HELPER TABLE */}
      <Card sx={cardStyle}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Assigned Helpers
          </Typography>

          <Box
            component="table"
            sx={{
              width: "100%",
              borderCollapse: "collapse",
              "& th, td": {
                border: "1px solid #e0e0e0",
                padding: "12px",
                textAlign: "left",
              },
              "& th": {
                background: "#f5f5f5",
                fontWeight: 600,
              },
            }}
          >
            <thead>
              <tr>
                <th>Helper Name</th>
                <th>Phone</th>
                <th>COLO</th>
                <th>Status</th>
                <th>Last Attendance</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {helpers.map((h) => (
                <tr key={h.id}>
  <td>{h.name}</td>
  <td>{h.phone}</td>
  <td>{h.colo}</td>

  <td>
    <Chip
      label={h.status}
      size="small"
      color={h.status === "Active" ? "success" : "default"}
    />
  </td>

  <td>{h.lastAttendance}</td>

  <td>
    <IconButton onClick={() => openViewDialog(h)}>
      <VisibilityIcon fontSize="small" />
    </IconButton>

    <IconButton onClick={() => openEditDialog(h)}>
      <EditIcon fontSize="small" />
    </IconButton>
  </td>
</tr>
              ))}
            </tbody>
          </Box>
        </CardContent>
      </Card>

      {/* VIEW HELPER DIALOG */}
      <Dialog open={openView} onClose={closeViewDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Helper Details</DialogTitle>

        <DialogContent dividers>
          {selectedHelper && (
            <Box sx={{ mt: 1 }}>
              <Typography><strong>Name:</strong> {selectedHelper.name}</Typography>
              <Typography><strong>Phone:</strong> {selectedHelper.phone}</Typography>
              <Typography><strong>COLO:</strong> {selectedHelper.colo}</Typography>
              <Typography><strong>Status:</strong> {selectedHelper.status}</Typography>
              <Typography><strong>Last Attendance:</strong> {selectedHelper.lastAttendance}</Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={closeViewDialog}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* EDIT HELPER DIALOG */}
      <Dialog open={openEdit} onClose={closeEditDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Helper Details</DialogTitle>

        <DialogContent dividers>
          {selectedHelper && (
            <Box sx={{ mt: 1 }}>
              <TextField
                label="Name"
                fullWidth
                sx={{ mb: 2 }}
                value={selectedHelper.name}
                onChange={(e) =>
                  setSelectedHelper({ ...selectedHelper, name: e.target.value })
                }
              />

              <TextField
                label="Phone"
                fullWidth
                sx={{ mb: 2 }}
                value={selectedHelper.phone}
                onChange={(e) =>
                  setSelectedHelper({
                    ...selectedHelper,
                    phone: e.target.value,
                  })
                }
              />

              <TextField
                label="COLO"
                fullWidth
                sx={{ mb: 2 }}
                value={selectedHelper.colo}
                onChange={(e) =>
                  setSelectedHelper({
                    ...selectedHelper,
                    colo: e.target.value,
                  })
                }
              />

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={selectedHelper.status}
                  label="Status"
                  onChange={(e) =>
                    setSelectedHelper({
                      ...selectedHelper,
                      status: e.target.value,
                    })
                  }
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={closeEditDialog}>Cancel</Button>
          <Button variant="contained" onClick={saveHelper}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
