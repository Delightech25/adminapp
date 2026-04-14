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
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import VisibilityIcon from "@mui/icons-material/Visibility";

/* ---------------- DEMO DATA ---------------- */
const inventoryLogs = [
  {
    id: "INV-001",
    supervisor: "Supervisor A",
    item: "Trash Bags (Large)",
    qty: 5,
    colo: "COLO A",
    date: "2025-12-01",
    status: "Issued",
  },
  {
    id: "INV-002",
    supervisor: "Supervisor B",
    item: "Floor Cleaner 5L",
    qty: 1,
    colo: "COLO B",
    date: "2025-12-02",
    status: "Returned",
  },
  {
    id: "INV-003",
    supervisor: "Supervisor A",
    item: "Gloves (Disposable)",
    qty: 10,
    colo: "COLO A",
    date: "2025-12-03",
    status: "Approved",
  },
];

const supervisors = ["Supervisor A", "Supervisor B"];
const colos = ["COLO A", "COLO B", "COLO C"];
const tabStatus = ["Issued", "Returned", "Approved"];

/* ---------------- MAIN COMPONENT ---------------- */
export default function InventoryManager() {
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [filterSupervisor, setFilterSupervisor] = useState("All");
  const [filterColo, setFilterColo] = useState("All");

  const [selected, setSelected] = useState(null);

  /* ---------------- FILTER LOGIC ---------------- */
  const filteredData = useMemo(() => {
    return inventoryLogs.filter((r) => {
      const matchTab = r.status === tabStatus[tab];

      const matchSearch =
        r.item.toLowerCase().includes(search.toLowerCase()) ||
        r.id.toLowerCase().includes(search.toLowerCase());

      const matchSupervisor =
        filterSupervisor === "All" || r.supervisor === filterSupervisor;

      const matchColo = filterColo === "All" || r.colo === filterColo;

      return matchTab && matchSearch && matchSupervisor && matchColo;
    });
  }, [tab, search, filterSupervisor, filterColo]);

  /* ---------------- SUMMARY ---------------- */
  const summary = {
    issued: inventoryLogs.filter((i) => i.status === "Issued").length,
    returned: inventoryLogs.filter((i) => i.status === "Returned").length,
    approved: inventoryLogs.filter((i) => i.status === "Approved").length,
  };

  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
        }}
      >
        {/* TITLE */}
        <Typography variant="h4" fontWeight={700} mb={3}>
          Inventory Overview (Manager)
        </Typography>

        {/* SUMMARY CARDS */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <LocalShippingIcon color="primary" />
                <Typography>Issued</Typography>
                <Typography variant="h4">{summary.issued}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <AssignmentReturnIcon color="warning" />
                <Typography>Returned</Typography>
                <Typography variant="h4">{summary.returned}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Inventory2Icon color="success" />
                <Typography>Approved</Typography>
                <Typography variant="h4">{summary.approved}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* TABS */}
        <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label="Issued" />
          <Tab label="Returned" />
          <Tab label="Approved" />
        </Tabs>

        {/* FILTERS */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search Item / ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              size="small"
              label="Supervisor"
              value={filterSupervisor}
              onChange={(e) => setFilterSupervisor(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {supervisors.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={4}>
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
              <Typography color="gray">No records found</Typography>
            ) : (
              <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
                <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                  <Box component="tr">
                    {[
                      "ID",
                      "Supervisor",
                      "Item",
                      "Qty",
                      "COLO",
                      "Date",
                      "Status",
                      "View",
                    ].map((h) => (
                      <Box key={h} component="th" sx={{ p: 1.2, fontWeight: 600 }}>
                        {h}
                      </Box>
                    ))}
                  </Box>
                </Box>

                <Box component="tbody">
                  {filteredData.map((r) => (
                    <Box key={r.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
                      <Box component="td" sx={{ p: 1.2 }}>{r.id}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{r.supervisor}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{r.item}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{r.qty}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{r.colo}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>{r.date}</Box>
                      <Box component="td" sx={{ p: 1.2 }}>
                        <Chip label={r.status} size="small" />
                      </Box>
                      <Box component="td" sx={{ p: 1.2 }}>
                        <Button
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => setSelected(r)}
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

      {/* VIEW DIALOG */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth>
        <DialogTitle>Inventory Record</DialogTitle>
        <DialogContent dividers>
          {selected && (
            <>
              <Typography><b>ID:</b> {selected.id}</Typography>
              <Typography><b>Supervisor:</b> {selected.supervisor}</Typography>
              <Typography><b>Item:</b> {selected.item}</Typography>
              <Typography><b>Quantity:</b> {selected.qty}</Typography>
              <Typography><b>COLO:</b> {selected.colo}</Typography>
              <Typography><b>Status:</b> {selected.status}</Typography>
              <Typography><b>Date:</b> {selected.date}</Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
