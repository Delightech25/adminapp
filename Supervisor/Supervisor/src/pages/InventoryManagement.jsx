import React, { useEffect,useState, useMemo } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Select,
  InputLabel,
  FormControl,
  Grid,
  Divider,
  Stack,
} from "@mui/material";

import Inventory2Icon from "@mui/icons-material/Inventory2";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";

// const initialInventory = [
//   {
//     id: 1,
//     name: "Floor Cleaner 5L",
//     category: "Cleaning Liquid",
//     quantity: 12,
//     minStock: 5,
//     colo: "COLO A",
//     status: "OK",
//     lastUpdated: "2025-12-01",
//     serialNumbers: ["SN-A-001", "SN-A-002", "SN-A-003"],
//     consumptionLogs: [
//       {
//         when: "2025-12-05T09:10:00",
//         qty: 2,
//         issuedTo: "Ravi Kumar",
//         issuedBy: "Supervisor",
//       },
//     ],
//   },
//   {
//     id: 2,
//     name: "Trash Bags (Large)",
//     category: "Consumables",
//     quantity: 4,
//     minStock: 10,
//     colo: "COLO B",
//     status: "Low Stock",
//     lastUpdated: "2025-11-30",
//     serialNumbers: ["TB-B-101"],
//     consumptionLogs: [],
//   },
//   {
//     id: 3,
//     name: "Gloves (Disposable)",
//     category: "Safety",
//     quantity: 0,
//     minStock: 20,
//     colo: "COLO A",
//     status: "Out of Stock",
//     lastUpdated: "2025-11-28",
//     serialNumbers: [],
//     consumptionLogs: [
//       {
//         when: "2025-11-28T08:00:00",
//         qty: 20,
//         issuedTo: "Task-Server Dusting",
//         issuedBy: "Admin",
//       },
//     ],
//   },
// ];

function statusColor(status) {
  if (status === "OK") return "success";
  if (status === "Low Stock") return "warning";
  if (status === "Out of Stock") return "error";
  return "default";
}

export default function SupervisorInventory() {
  const [inventory, setInventory] = useState([]);

  const [search, setSearch] = useState("");
  const [coloFilter, setColoFilter] = useState("All");

  // View / Issue dialogs
  const [dialogView, setDialogView] = useState(false);
  const [dialogIssue, setDialogIssue] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [issueQty, setIssueQty] = useState("");
  const [issueTo, setIssueTo] = useState("");

  const colos = useMemo(() => {
    const set = new Set(inventory.map((i) => i.colo));
    return ["All", ...Array.from(set)];
  }, [inventory]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return inventory.filter((i) => {
      const matchSearch =
        !s ||
        i.name.toLowerCase().includes(s) ||
        i.category.toLowerCase().includes(s) ||
        i.colo.toLowerCase().includes(s);
      const matchColo = coloFilter === "All" || i.colo === coloFilter;
      return matchSearch && matchColo;
    });
  }, [search, coloFilter, inventory]);

  // Low-stock counters for alert banner (FR-I1)
  const lowStockCount = inventory.reduce(
    (acc, it) => {
      if (it.status === "Low Stock") acc.low++;
      if (it.status === "Out of Stock") acc.out++;
      return acc;
    },
    { low: 0, out: 0 }
  );

  // Open View dialog
  const openView = (item) => {
    setSelectedItem(item);
    setDialogView(true);
  };

  const closeView = () => {
    setSelectedItem(null);
    setDialogView(false);
  };

  // Open Issue dialog
  const openIssue = (item) => {
    setSelectedItem(item);
    setIssueQty("");
    setIssueTo("");
    setDialogIssue(true);
  };

  const closeIssue = () => {
    setSelectedItem(null);
    setIssueQty("");
    setIssueTo("");
    setDialogIssue(false);
  };

  // Handle issue (FR-I3: automated consumption tracking)
const handleIssue = async () => {
  if (!selectedItem) return;

  const qtyToIssue = Number(issueQty);
  if (!qtyToIssue || qtyToIssue <= 0) return;

  try {
await axios.put(
  `http://localhost:5000/api/inventory/${selectedItem.id}/issue`,
  {
    issueQty: qtyToIssue,
    issuedTo: issueTo,
  }
);

    fetchInventory(); // refresh
    closeIssue();
  } catch (err) {
    console.error("Issue error:", err);
  }
};

  const cardStyle = {
    borderRadius: "12px",
    padding: "16px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
    background: "#ffffff",
  };

  useEffect(() => {
  fetchInventory();
}, []);

const fetchInventory = async () => {
  try {
    const res = await axios.get("http://localhost:8000/api/inventory");

const formatted = res.data.data.map((item) => {
  let status = "OK";

  if (item.current_stock <= 0) status = "Out of Stock";
  else if (item.current_stock <= item.min_stock_level) status = "Low Stock";

  return {
    id: item.inventory_id,
    name: item.item_name,
    category: item.category || "General",
    quantity: item.current_stock,
    minStock: item.min_stock_level,
    colo: item.location_name || "Unknown",
    status,
    lastUpdated: new Date().toISOString().slice(0, 10),
    serialNumbers: [],
    consumptionLogs: item.logs || [], // ✅ REAL DATA
  };
});

    setInventory(formatted);
  } catch (err) {
    console.error(err);
  }
};

  return (
    <Box sx={{ background: "#f6f9ff", minHeight: "100vh", p: 3 }}>
      <Box sx={{ maxWidth: 1200, margin: "0 auto" }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
          Inventory — Supervisor View
        </Typography>

        {/* ALERT BANNER */}
        {(lowStockCount.low > 0 || lowStockCount.out > 0) && (
          <Card sx={{ ...cardStyle, mb: 2, background: "#fff7e6" }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <WarningAmberIcon color="warning" />
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>
                    Inventory Alerts (Real-time)
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                    {lowStockCount.low} item(s) low stock, {lowStockCount.out} item(s) out of stock.
                    Please review assigned COLO locations.
                  </Typography>
                </Box>
                <Box sx={{ flex: 1 }} />
                <Button
                  size="small"
                  onClick={() => {
                    // quick filter: show only low/out items
                    setSearch("");
                    setColoFilter("All");
                  }}
                >
                  Dismiss
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}

        <Card sx={{ ...cardStyle, mb: 2 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search by name, category or COLO"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>COLO</InputLabel>
                  <Select
                    value={coloFilter}
                    label="COLO"
                    onChange={(e) => setColoFilter(e.target.value)}
                  >
                    {colos.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3} sx={{ textAlign: { xs: "left", md: "right" } }}>
                <Chip
                  label={`Total Items: ${inventory.length}`}
                  sx={{ mr: 1 }}
                />
                <Chip
                  label={`Low: ${lowStockCount.low}`}
                  color="warning"
                  sx={{ mr: 1 }}
                />
                <Chip label={`Out: ${lowStockCount.out}`} color="error" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* TABLE */}
        <Card sx={cardStyle}>
          <CardContent>
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#fafcff" }}>
                <Box component="tr">
                  {[
                    "Item Name",
                    "Category",
                    "Qty",
                    "Min Stock",
                    "Serials / RFID",
                    "COLO",
                    "Status",
                    "Last Updated",
                    "Actions",
                  ].map((h) => (
                    <Box component="th" key={h} sx={{ p: 1.2, textAlign: "left", fontWeight: 700 }}>
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filtered.map((item) => (
                  <Box
                    component="tr"
                    key={item.id}
                    sx={{
                      borderBottom: "1px solid #eee",
                      "&:hover": { bgcolor: "#fbfcff" },
                      background:
                        item.status === "Out of Stock"
                          ? "#fff1f0"
                          : item.status === "Low Stock"
                          ? "#fffaf0"
                          : "transparent",
                    }}
                  >
                    <Box component="td" sx={{ p: 1.2 }}>{item.name}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{item.category}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{item.quantity}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{item.minStock}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      {item.serialNumbers && item.serialNumbers.length > 0 ? (
                        <Chip label={`${item.serialNumbers.length} tags`} size="small" />
                      ) : (
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>—</Typography>
                      )}
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>{item.colo}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      <Chip label={item.status} color={statusColor(item.status)} size="small" />
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>{item.lastUpdated}</Box>
                    <Box component="td" sx={{ p: 1.2, display: "flex", gap: 1 }}>
                      <IconButton onClick={() => openView(item)} size="small" title="View">
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton onClick={() => openIssue(item)} size="small" title="Issue">
                        <LocalShippingIcon />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* VIEW DIALOG: show serials & consumption history (FR-I2 & FR-I3) */}
        <Dialog open={dialogView} onClose={closeView} maxWidth="md" fullWidth>
          <DialogTitle>Item Details</DialogTitle>
          <DialogContent dividers>
            {selectedItem && (
              <Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography><strong>Name:</strong> {selectedItem.name}</Typography>
                    <Typography><strong>Category:</strong> {selectedItem.category}</Typography>
                    <Typography><strong>Quantity:</strong> {selectedItem.quantity}</Typography>
                    <Typography><strong>Min Stock:</strong> {selectedItem.minStock}</Typography>
                    <Typography><strong>COLO:</strong> {selectedItem.colo}</Typography>
                    <Typography><strong>Status:</strong> {selectedItem.status}</Typography>
                    <Typography><strong>Last Updated:</strong> {selectedItem.lastUpdated}</Typography>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography sx={{ mb: 1 }}><strong>Serials / RFID:</strong></Typography>
                    {selectedItem.serialNumbers && selectedItem.serialNumbers.length > 0 ? (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                        {selectedItem.serialNumbers.map((s) => (
                          <Chip key={s} label={s} size="small" />
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>No serials/tags</Typography>
                    )}
                  </Grid>

                  <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6">Consumption History</Typography>

                    {selectedItem.consumptionLogs && selectedItem.consumptionLogs.length > 0 ? (
                      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", mt: 1 }}>
                        <Box component="thead">
                          <Box component="tr">
                            {["When", "Qty", "Issued To", "Issued By"].map((h) => (
                              <Box component="th" key={h} sx={{ p: 1, textAlign: "left", fontWeight: 700 }}>
                                {h}
                              </Box>
                            ))}
                          </Box>
                        </Box>

                        <Box component="tbody">
                          {selectedItem.consumptionLogs.map((log, idx) => (
                            <Box component="tr" key={idx} sx={{ borderBottom: "1px solid #eee" }}>
                              <Box component="td" sx={{ p: 1 }}>{new Date(log.when).toLocaleString()}</Box>
                              <Box component="td" sx={{ p: 1 }}>{log.qty}</Box>
                              <Box component="td" sx={{ p: 1 }}>{log.issuedTo}</Box>
                              <Box component="td" sx={{ p: 1 }}>{log.issuedBy}</Box>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    ) : (
                      <Typography sx={{ mt: 1, color: "text.secondary" }}>No consumption history yet.</Typography>
                    )}
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={closeView}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* ISSUE DIALOG */}
        <Dialog open={dialogIssue} onClose={closeIssue} maxWidth="sm" fullWidth>
          <DialogTitle>Issue Item (Consumption)</DialogTitle>
          <DialogContent dividers>
            {selectedItem && (
              <Box>
                <Typography sx={{ mb: 1 }}><strong>Item:</strong> {selectedItem.name}</Typography>
                <Typography sx={{ mb: 1 }}><strong>Available Qty:</strong> {selectedItem.quantity}</Typography>

                <TextField
                  fullWidth
                  type="number"
                  label="Quantity to issue"
                  value={issueQty}
                  onChange={(e) => setIssueQty(e.target.value)}
                  sx={{ mb: 2 }}
                />

                <TextField
                  fullWidth
                  label="Issue to (helper/task)"
                  value={issueTo}
                  onChange={(e) => setIssueTo(e.target.value)}
                  sx={{ mb: 2 }}
                />

                <Typography variant="body2" color="text.secondary">
                  When you issue, the item quantity will be reduced automatically and a consumption record will be created.
                </Typography>
              </Box>
            )}
          </DialogContent>

          <DialogActions>
            <Button onClick={closeIssue}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleIssue}
              disabled={!selectedItem || Number(issueQty) <= 0}
            >
              Issue
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
