// -------------------------------------------
// MANAGER PAYMENTS – TABLE VIEW
// -------------------------------------------

import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  Tooltip,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import WarningIcon from "@mui/icons-material/Warning";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";

// ------------------------------------------------------
// SUPERVISOR CONTRACT DATA
// ------------------------------------------------------
const vendorSupervisors = {
  "TechCare Pvt Ltd": [
    { name: "Anita Sharma", phone: "9876555511", colo: "COLO C" },
  ],
  "CleanPro Services": [
    { name: "Suresh Rao", phone: "9876012345", colo: "COLO B" },
  ],
};

// ------------------------------------------------------
// SUPERVISOR PAYMENTS
// ------------------------------------------------------
const supervisorPayments = [
  {
    id: "INV-2025-002",
    vendor: "TechCare Pvt Ltd",
    service: "Supervisor Operations – Quarterly",
    amount: 18000,
    status: "Processing",
    settlement: "Partially Paid",
    dueDate: "2025-12-05",
    reminders: 2,
    notes: "Checklist verification pending",
  },
  {
    id: "INV-2025-004",
    vendor: "CleanPro Services",
    service: "Supervisor Emergency Call-out",
    amount: 9500,
    status: "Overdue",
    settlement: "Not Started",
    dueDate: "2025-11-15",
    reminders: 3,
    notes: "Escalation required",
  },
];

// ------------------------------------------------------
// MANAGER OWN PAYMENTS
// ------------------------------------------------------
const managerPayments = [
  {
    id: "PAY-301",
    vendor: "TechCare Pvt Ltd",
    contract: "CON-101",
    amount: 18000,
    dueDate: "2025-12-05",
    status: "Processing",
  },
  {
    id: "PAY-302",
    vendor: "CleanPro Services",
    contract: "CON-102",
    amount: 9500,
    dueDate: "2025-11-15",
    status: "Overdue",
  },
];

// ------------------------------------------------------
// CHIP HELPERS
// ------------------------------------------------------
const statusColor = (s) =>
  s === "Paid"
    ? "success"
    : s === "Overdue"
    ? "error"
    : s === "Processing"
    ? "info"
    : "warning";

// ------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------
export default function ManagerPaymentView() {
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredSupervisorPayments = useMemo(() => {
    return supervisorPayments.filter(
      (p) => statusFilter === "All" || p.status === statusFilter
    );
  }, [statusFilter]);

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: 4,
        }}
      >
        <Typography variant="h4" fontWeight={800} mb={2}>
          Payments – Manager
        </Typography>

        {/* TABS */}
        <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label="Supervisor Payments" />
          <Tab label="My Payments" />
        </Tabs>

        {/* ---------------- SUPERVISOR PAYMENTS TABLE ---------------- */}
        {tab === 0 && (
          <>
            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
              <TextField
                select
                size="small"
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Processing">Processing</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
                <MenuItem value="Overdue">Overdue</MenuItem>
              </TextField>
            </Box>

            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
                <Box component="tr">
                  {[
                    "Invoice",
                    "Vendor",
                    "Service",
                    "Amount",
                    "Status",
                    "Settlement",
                    "Reminders",
                    "Due Date",
                    "View",
                  ].map((h) => (
                    <Box component="th" key={h} sx={{ p: 1.2, fontWeight: 700 }}>
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filteredSupervisorPayments.map((p) => (
                  <Box key={p.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
                    <Box component="td" sx={{ p: 1.2 }}>{p.id}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{p.vendor}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{p.service}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>₹{p.amount}</Box>

                    <Box component="td" sx={{ p: 1.2 }}>
                      <Chip label={p.status} size="small" color={statusColor(p.status)} />
                    </Box>

                    <Box component="td" sx={{ p: 1.2 }}>
                      <Chip label={p.settlement} size="small" />
                    </Box>

                    <Box component="td" sx={{ p: 1.2 }}>
                      <Tooltip title={`Reminders sent: ${p.reminders}`}>
                        <Chip
                          size="small"
                          icon={<NotificationsActiveIcon />}
                          label={p.reminders}
                        />
                      </Tooltip>
                    </Box>

                    <Box component="td" sx={{ p: 1.2 }}>{p.dueDate}</Box>

                    <Box component="td" sx={{ p: 1.2 }}>
                      <IconButton onClick={() => setSelected(p)}>
                        <VisibilityIcon />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </>
        )}

        {/* ---------------- MANAGER PAYMENTS TABLE ---------------- */}
        {tab === 1 && (
          <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
            <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
              <Box component="tr">
                {["Payment ID", "Vendor", "Contract", "Amount", "Due Date", "Status", "Action"].map(
                  (h) => (
                    <Box component="th" key={h} sx={{ p: 1.2, fontWeight: 700 }}>
                      {h}
                    </Box>
                  )
                )}
              </Box>
            </Box>

            <Box component="tbody">
              {managerPayments.map((p) => (
                <Box key={p.id} component="tr" sx={{ borderBottom: "1px solid #eee" }}>
                  <Box component="td" sx={{ p: 1.2 }}>{p.id}</Box>
                  <Box component="td" sx={{ p: 1.2 }}>{p.vendor}</Box>
                  <Box component="td" sx={{ p: 1.2 }}>{p.contract}</Box>
                  <Box component="td" sx={{ p: 1.2 }}>₹{p.amount}</Box>
                  <Box component="td" sx={{ p: 1.2 }}>{p.dueDate}</Box>

                  <Box component="td" sx={{ p: 1.2 }}>
                    <Chip label={p.status} size="small" color={statusColor(p.status)} />
                  </Box>

                  <Box component="td" sx={{ p: 1.2 }}>
                    {p.status === "Overdue" && (
                      <Button
                        size="small"
                        color="error"
                        startIcon={<WarningIcon />}
                        onClick={() => alert("Escalated to Finance")}
                      >
                        Escalate
                      </Button>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </Box>

      {/* ---------------- VIEW DIALOG ---------------- */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth>
        <DialogTitle>
          Invoice Details
          <IconButton sx={{ float: "right" }} onClick={() => setSelected(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {selected && (
            <>
              <Typography><b>Vendor:</b> {selected.vendor}</Typography>
              <Typography><b>Service:</b> {selected.service}</Typography>
              <Typography><b>Amount:</b> ₹{selected.amount}</Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6">
                <SupervisorAccountIcon /> Supervisors
              </Typography>

              {vendorSupervisors[selected.vendor]?.map((s, i) => (
                <Typography key={i}>
                  • {s.name} ({s.colo}) — {s.phone}
                </Typography>
              ))}

              <Divider sx={{ my: 2 }} />
              <Typography>{selected.notes}</Typography>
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
