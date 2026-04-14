// -------------------------------------------
// INVENTORY SUPERVISOR VIEW (With Filters + MUI Tabs)
// -------------------------------------------

import React, { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Tabs,
  Tab,
} from "@mui/material";

import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import PersonIcon from "@mui/icons-material/Person";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import VisibilityIcon from "@mui/icons-material/Visibility";

// DEMO ISSUE RECORDS
const initialIssueRecords = [
  {
    id: "ISSUE-001",
    userName: "Ravi Kumar",
    role: "Helper",
    itemName: "Trash Bags (Large)",
    issuedQty: 5,
    issueDate: "2025-12-01",
    colo: "COLO A",
    status: "Issued",
  },
  {
    id: "ISSUE-002",
    userName: "Anita Sharma",
    role: "Supervisor",
    itemName: "Floor Cleaner 5L",
    issuedQty: 1,
    issueDate: "2025-12-02",
    colo: "COLO B",
    status: "Returned",
  },
  {
    id: "ISSUE-003",
    userName: "Ravi Kumar",
    role: "Helper",
    itemName: "Gloves (Disposable)",
    issuedQty: 10,
    issueDate: "2025-12-03",
    colo: "COLO A",
    status: "Approved",
  },
];

const colos = ["COLO A", "COLO B", "COLO C"];
const roles = ["Helper", "Supervisor"];

export default function InventorySupervisor() {
  const [issueRecords] = useState(initialIssueRecords);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [dialogView, setDialogView] = useState(false);

  const [tab, setTab] = useState(0); // Issued = 0, Returned = 1, Approved = 2
  const [search, setSearch] = useState("");
  const [filterUser, setFilterUser] = useState("All");
  const [filterRole, setFilterRole] = useState("All");
  const [filterColo, setFilterColo] = useState("All");

  // TAB → STATUS MAP
  const tabStatus = ["Issued", "Returned", "Approved"];

  // FILTERED DATA
  const filteredData = useMemo(() => {
    return issueRecords.filter((r) => {
      const s = search.toLowerCase();

      const matchSearch =
        r.userName.toLowerCase().includes(s) ||
        r.itemName.toLowerCase().includes(s) ||
        r.id.toLowerCase().includes(s);

      const matchTab = r.status === tabStatus[tab];

      const matchUser = filterUser === "All" || r.userName === filterUser;
      const matchRole = filterRole === "All" || r.role === filterRole;
      const matchColo = filterColo === "All" || r.colo === filterColo;

      return matchSearch && matchTab && matchUser && matchRole && matchColo;
    });
  }, [issueRecords, tab, search, filterUser, filterRole, filterColo]);

  // SUMMARY COUNTS
  const summary = {
    issued: issueRecords.filter((r) => r.status === "Issued").length,
    returned: issueRecords.filter((r) => r.status === "Returned").length,
    approved: issueRecords.filter((r) => r.status === "Approved").length,
  };

  const handleView = (rec) => {
    setSelectedRecord(rec);
    setDialogView(true);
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
        {/* PAGE TITLE */}
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
          Inventory Supervisor
        </Typography>

        {/* SUMMARY CARDS */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <LocalShippingIcon sx={{ color: "#1E88E5", mr: 1 }} />
                <Typography>Issued</Typography>
                <Typography variant="h4">{summary.issued}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <PersonIcon sx={{ color: "#FB8C00", mr: 1 }} />
                <Typography>Returned</Typography>
                <Typography variant="h4">{summary.returned}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Inventory2Icon sx={{ color: "#43A047", mr: 1 }} />
                <Typography>Approved</Typography>
                <Typography variant="h4">{summary.approved}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* TABS */}
        <Tabs
          value={tab}
          onChange={(e, newVal) => setTab(newVal)}
          sx={{ mb: 3 }}
          textColor="primary"
          indicatorColor="primary"
        >
          <Tab label="Issued Items" />
          <Tab label="Returned Items" />
          <Tab label="Approved Items" />
        </Tabs>

        {/* FILTERS */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Filter by User"
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {[...new Set(issueRecords.map((r) => r.userName))].map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Role"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {roles.map((role) => (
                <MenuItem key={role} value={role}>
                  {role}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="COLO"
              value={filterColo}
              onChange={(e) => setFilterColo(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {colos.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        {/* TABLE */}
        <Card>
          <CardContent>
            {filteredData.length === 0 ? (
              <Typography>No records found...</Typography>
            ) : (
              <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
                <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                  <Box component="tr">
                    {[
                      "Issue ID",
                      "User",
                      "Role",
                      "Item",
                      "Qty",
                      "COLO",
                      "Date",
                      "Status",
                      "View",
                    ].map((h) => (
                      <Box component="th" key={h} sx={{ p: 1.2, fontWeight: 600 }}>
                        {h}
                      </Box>
                    ))}
                  </Box>
                </Box>

                <Box component="tbody">
                  {filteredData.map((rec) => (
                    <Box
                      component="tr"
                      key={rec.id}
                      sx={{ borderBottom: "1px solid #eee" }}
                    >
                      <Box component="td" sx={{ p: 1.2 }}>{rec.id}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{rec.userName}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{rec.role}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{rec.itemName}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{rec.issuedQty}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{rec.colo}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{rec.issueDate}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>
                        <Chip label={rec.status} size="small" />
                      </Box>
                      <Box component="td" sx={{ p: 1.2 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleView(rec)}
                          startIcon={<VisibilityIcon />}
                        >
                          View
                        </Button>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* VIEW POPUP */}
      <Dialog open={dialogView} onClose={() => setDialogView(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Issued Item Details</DialogTitle>
        <DialogContent dividers>
          {selectedRecord && (
            <>
              <Typography><b>ID:</b> {selectedRecord.id}</Typography>
              <Typography><b>User:</b> {selectedRecord.userName}</Typography>
              <Typography><b>Role:</b> {selectedRecord.role}</Typography>
              <Typography><b>Item:</b> {selectedRecord.itemName}</Typography>
              <Typography><b>Qty:</b> {selectedRecord.issuedQty}</Typography>
              <Typography><b>COLO:</b> {selectedRecord.colo}</Typography>
              <Typography><b>Status:</b> {selectedRecord.status}</Typography>
              <Typography><b>Date:</b> {selectedRecord.issueDate}</Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogView(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
