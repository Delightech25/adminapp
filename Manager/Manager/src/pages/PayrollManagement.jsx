import React, { useState, useMemo } from "react";
import CloseIcon from "@mui/icons-material/Close";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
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
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import PaymentIcon from "@mui/icons-material/Payment";
import VerifiedIcon from "@mui/icons-material/Verified";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";

// -------------------- PAYROLL DATA --------------------
const payrollData = [
  {
    workerId: "WRK-103",
    name: "Manoj Singh",
    role: "Supervisor",
    vendor: "TechCare Pvt Ltd",
    month: "2025-12",
    attendanceDays: 25,
    totalHours: 200,
    overtimeHours: 0,
    leaves: 0,
    baseRate: 650,
    otRate: 120,
    deductions: 100,
    grossSalary: 16250,
    netSalary: 16150,
    status: "Paid",
    remarks: "Payroll processed & transferred",
  },
];

// -------------------- STATUS COLORS --------------------
const statusColor = (s) => {
  if (s === "Paid") return "success";
  if (s === "Verified") return "primary";
  if (s === "Pending") return "warning";
  return "default";
};

// -------------------- COMPONENT --------------------
export default function ManagerPayrollView() {
  const [monthFilter, setMonthFilter] = useState("2025-12");
  const [search, setSearch] = useState("");
  const [selectedPayroll, setSelectedPayroll] = useState(null);

  // -------- FILTER: SUPERVISORS ONLY --------
  const filteredPayroll = payrollData.filter((p) => {
    const s = search.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(s) ||
      p.workerId.toLowerCase().includes(s) ||
      p.vendor.toLowerCase().includes(s);

    return (
      p.role === "Supervisor" &&
      p.month === monthFilter &&
      matchesSearch
    );
  });

  // -------- SUMMARY --------
  const summary = useMemo(() => {
    const total = filteredPayroll.length;
    const paid = filteredPayroll.filter((p) => p.status === "Paid").length;
    const pending = filteredPayroll.filter((p) => p.status !== "Paid").length;
    const totalPayout = filteredPayroll.reduce(
      (sum, p) => sum + p.netSalary,
      0
    );

    return { total, paid, pending, totalPayout };
  }, [filteredPayroll]);

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
        }}
      >
        {/* HEADER */}
        <Typography variant="h4" fontWeight={800} mb={3}>
          Supervisor Payroll (Manager View)
        </Typography>

        {/* SUMMARY */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography>Total Supervisors</Typography>
              <Typography variant="h4">{summary.total}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography>Paid</Typography>
              <Typography variant="h4">{summary.paid}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography>Pending</Typography>
              <Typography variant="h4">{summary.pending}</Typography>
            </CardContent></Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography>Total Payout</Typography>
              <Typography variant="h4">₹{summary.totalPayout}</Typography>
            </CardContent></Card>
          </Grid>
        </Grid>

        {/* FILTERS */}
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              select
              size="small"
              label="Month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
            >
              <MenuItem value="2025-12">December 2025</MenuItem>
              <MenuItem value="2025-11">November 2025</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search supervisor / ID / vendor"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>
        </Grid>

        {/* TABLE */}
        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
            <Box component="tr">
              {[
                "ID",
                "Name",
                "Vendor",
                "Attendance",
                "Gross",
                "Net",
                "Status",
                "View",
              ].map((h) => (
                <Box component="th" key={h} sx={{ p: 1.4, fontWeight: 700 }}>
                  {h}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="tbody">
            {filteredPayroll.map((p) => (
              <Box component="tr" key={p.workerId} sx={{ borderBottom: "1px solid #eee" }}>
                <Box component="td" sx={{ p: 1.4 }}>{p.workerId}</Box>
                <Box component="td" sx={{ p: 1.4 }}>{p.name}</Box>
                <Box component="td" sx={{ p: 1.4 }}>{p.vendor}</Box>
                <Box component="td" sx={{ p: 1.4 }}>
                  {p.attendanceDays} days / {p.totalHours} hrs
                </Box>
                <Box component="td" sx={{ p: 1.4 }}>₹{p.grossSalary}</Box>
                <Box component="td" sx={{ p: 1.4 }}><b>₹{p.netSalary}</b></Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  <Chip
                    label={p.status}
                    size="small"
                    color={statusColor(p.status)}
                    icon={
                      p.status === "Paid" ? (
                        <PaymentIcon />
                      ) : p.status === "Verified" ? (
                        <VerifiedIcon />
                      ) : (
                        <WorkHistoryIcon />
                      )
                    }
                  />
                </Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  <IconButton onClick={() => setSelectedPayroll(p)}>
                    <VisibilityIcon />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* DETAIL VIEW */}
        <Dialog open={!!selectedPayroll} onClose={() => setSelectedPayroll(null)} fullWidth>
          <DialogTitle>
            Payroll Details
            <IconButton sx={{ float: "right" }} onClick={() => setSelectedPayroll(null)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            {selectedPayroll && (
              <>
                <Typography><b>Supervisor:</b> {selectedPayroll.name}</Typography>
                <Typography><b>Vendor:</b> {selectedPayroll.vendor}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography><b>Attendance:</b> {selectedPayroll.attendanceDays} days</Typography>
                <Typography><b>Total Hours:</b> {selectedPayroll.totalHours}</Typography>
                <Typography><b>Overtime:</b> {selectedPayroll.overtimeHours} hrs</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography><b>Gross Salary:</b> ₹{selectedPayroll.grossSalary}</Typography>
                <Typography><b>Net Salary:</b> ₹{selectedPayroll.netSalary}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography><b>Status:</b> {selectedPayroll.status}</Typography>
                <Typography><b>Remarks:</b> {selectedPayroll.remarks}</Typography>
              </>
            )}
          </DialogContent>

          <DialogActions>
            <Button variant="contained" onClick={() => setSelectedPayroll(null)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
