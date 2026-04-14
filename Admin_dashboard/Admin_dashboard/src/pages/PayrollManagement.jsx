import React, { useState, useMemo, useEffect } from "react";
import api from "../api/api";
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
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VerifiedIcon from "@mui/icons-material/Verified";
import PaymentIcon from "@mui/icons-material/Payment";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";

// const payrollData = [
//   {
//     workerId: "WRK-101",
//     name: "Ravi Kumar",
//     role: "Helper",
//     vendor: "Delightech Vendor",
//     month: "2025-12",

//     attendanceDays: 24,
//     totalHours: 192, // calculated from attendance
//     overtimeHours: 12,
//     leaves: 2,

//     baseRate: 400, // per day
//     otRate: 80, // per hour
//     deductions: 200, // penalties or leave cuts

//     grossSalary: 24 * 400 + 12 * 80,
//     netSalary: 24 * 400 + 12 * 80 - 200,

//     status: "Pending", // Pending / Verified / Approved / Paid
//     remarks: "Awaiting supervisor approval",
//   },
//   {
//     workerId: "WRK-102",
//     name: "Anita Sharma",
//     role: "Helper",
//     vendor: "CleanPro Services",
//     month: "2025-12",

//     attendanceDays: 26,
//     totalHours: 208,
//     overtimeHours: 4,
//     leaves: 1,

//     baseRate: 450,
//     otRate: 90,
//     deductions: 0,

//     grossSalary: 26 * 450 + 4 * 90,
//     netSalary: 26 * 450 + 4 * 90,

//     status: "Verified",
//     remarks: "Verified by site supervisor",
//   },
//   {
//     workerId: "WRK-103",
//     name: "Manoj Singh",
//     role: "Supervisor",
//     vendor: "TechCare Pvt Ltd",
//     month: "2025-12",

//     attendanceDays: 25,
//     totalHours: 200,
//     overtimeHours: 0,
//     leaves: 0,

//     baseRate: 650,
//     otRate: 120,
//     deductions: 100,

//     grossSalary: 25 * 650,
//     netSalary: 25 * 650 - 100,

//     status: "Paid",
//     remarks: "Payroll processed & transferred",
//   },
// ];

// Payroll status chip colors
const statusColor = (s) => {
  if (s === "Paid") return "success";
  if (s === "Approved") return "info";
  if (s === "Verified") return "primary";
  if (s === "Pending") return "warning";
  return "default";
};

export default function PayrollManagement() {

  // ✅ ALL STATES FIRST
  const [payrolls, setPayrolls] = useState([]);
  const [summary, setSummary] = useState({
    total_workers: 0,
    paid_workers: 0,
    pending_approval: 0,
    total_payout: 0,
  });
 const [monthFilter, setMonthFilter] = useState("2025-12");

  const [search, setSearch] = useState("");
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deductionAmount, setDeductionAmount] = useState("");
const [loadingDeduction, setLoadingDeduction] = useState(false);


  // ✅ FUNCTIONS AFTER STATES
//   const fetchPayrolls = async () => { try {
//     setLoading(true);
//     const res = await api.get("/api/payroll", {
//       params: { month: `${monthFilter}-01` },
//     });
//     setPayrolls(res.data);
//   } catch (err) {
//     console.error("PAYROLL LIST ERROR:", err);
//     setPayrolls([]);
//   } finally {
//     setLoading(false);
//   }
// };
  const fetchPayrollSummary = async () => {  try {
    const res = await api.get("/api/payroll/summary", {
      params: { month: `${monthFilter}-01` },
    });
    setSummary(res.data);
  } catch (err) {
    console.error("PAYROLL SUMMARY ERROR:", err);
  } };

  const fetchPayrolls = async (month) => {
  try {
    const res = await api.get("/api/payroll/records", {
      params: { month }
    });

    setPayrolls(res.data || []);
  } catch (error) {
    console.error("FETCH PAYROLL ERROR:", error);
    setPayrolls([]);
  }
};
const fetchPayrollByMonth = async (month) => {
  try {
    const res = await api.get("/api/payroll/records", {
      params: { month }
    });

    setPayrolls(res.data || []);
  } catch (error) {
    console.error("FETCH PAYROLL ERROR:", error);
    setPayrolls([]);
  }
};


useEffect(() => {
  if (monthFilter) {
    fetchPayrollByMonth(monthFilter);
  }
}, [monthFilter]);



  // ---------------- FILTERED PAYROLL ----------------
  // const filteredPayroll = payrollData.filter((p) => {
  //   const s = search.toLowerCase();
  //   const matchesSearch =
  //     p.name.toLowerCase().includes(s) ||
  //     p.workerId.toLowerCase().includes(s) ||
  //     p.role.toLowerCase().includes(s) ||
  //     p.vendor.toLowerCase().includes(s);

  //   return matchesSearch && p.month === monthFilter;
  // });

  // ---------------- SUMMARY ----------------
  // const summary = useMemo(() => {
  //   const total = filteredPayroll.length;
  //   const paid = filteredPayroll.filter((p) => p.status === "Paid").length;
  //   const pending = filteredPayroll.filter((p) => p.status === "Pending").length;
  //   const totalPayout = filteredPayroll.reduce((sum, p) => sum + p.netSalary, 0);

  //   return { total, paid, pending, totalPayout };
  // }, [filteredPayroll]);

  const handleApplyDeduction = async () => {
  if (!deductionAmount || Number(deductionAmount) <= 0) {
    alert("Enter valid deduction amount");
    return;
  }

  try {
    setLoadingDeduction(true);

    await api.put(
      `/api/payroll/deductions/${selectedPayroll.employee_id}`,
      {
        month: monthFilter,   // "2025-12"
        deductions: Number(deductionAmount),
      }
    );

    alert("Deduction applied successfully");

    // Refresh payroll details
    const res = await api.get(`/api/payroll/${selectedPayroll.employee_id}`, {
      params: { month: monthFilter },
    });

    setSelectedPayroll(res.data);
    setDeductionAmount("");
  } catch (error) {
    console.error("DEDUCTION ERROR:", error);
    alert(
      error?.response?.data?.message ||
      "Failed to apply deduction"
    );
  } finally {
    setLoadingDeduction(false);
  }
};


const handleUpdatePayrollStatus = async (newStatus) => {
  try {
    await api.put(`/api/payroll/status/${selectedPayroll.employee_id}`, {
      month: monthFilter,
      status: newStatus,
    });

    alert(`Payroll marked as ${newStatus}`);

    const res = await api.get(`/api/payroll/${selectedPayroll.employee_id}`, {
      params: { month: monthFilter },
    });

    setSelectedPayroll(res.data);
  } catch (error) {
    console.error("STATUS UPDATE ERROR:", error);
    alert(
      error?.response?.data?.message ||
      "Failed to update payroll status"
    );
  }
};


  const handleUpdateDeductions = async (employeeId, deductions) => {
  try {
    await api.put(`/api/payroll/deductions/${employeeId}`, {
      month: monthFilter,
      deductions
    });

    alert("Deductions updated successfully");

    // refresh payroll list
    fetchPayrolls();
  } catch (error) {
    console.error("DEDUCTION UPDATE ERROR", error);
  }
};

  const filteredPayroll = useMemo(() => {
  if (!Array.isArray(payrolls)) return [];

  const s = search.toLowerCase();

const handleViewPayroll = async (employeeId) => {
  try {
    const res = await api.get(`/api/payroll/details/${employeeId}`,
      {
        params: { month: monthFilter },
      });
    setSelectedPayroll(res.data);
  } catch (err) {
    console.error("PAYROLL VIEW ERROR:", err);
  }
};

  return payrolls.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(s) ||
      p.employee_id?.toLowerCase().includes(s) ||
      p.role?.toLowerCase().includes(s) ||
      p.vendor?.toLowerCase().includes(s);

    return matchesSearch && p.month === monthFilter;
  });
}, [payrolls, search, monthFilter]);


  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 18px rgba(0,0,0,0.08)",
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
          Payroll Summary
        </Typography>

        {/* SUMMARY CARDS */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography variant="subtitle2">Total Workers</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {summary.total_workers}
              </Typography>
            </CardContent></Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography variant="subtitle2">Paid Workers</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {summary.paid}
              </Typography>
            </CardContent></Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography variant="subtitle2">Pending Approval</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {summary.pending}
              </Typography>
            </CardContent></Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card><CardContent>
              <Typography variant="subtitle2">Total Payout</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                ₹{summary.totalPayout}
              </Typography>
            </CardContent></Card>
          </Grid>
        </Grid>

        {/* FILTERS */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              select
              size="small"
              label="Select Month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
            >
              <MenuItem value="2025-12">December 2025</MenuItem>
              <MenuItem value="2025-11">November 2025</MenuItem>
              <MenuItem value="2025-10">October 2025</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search worker, ID, role, vendor"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>
        </Grid>

        {/* PAYROLL TABLE */}
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Payroll Records
        </Typography>

        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
            <Box component="tr">
              {[
                "Worker ID",
                "Name",
                "Role",
                "Vendor",
                "Attendance",
                "Overtime",
                "Gross Salary",
                "Net Salary",
                "Status",
                "Actions",
              ].map((h) => (
                <Box
                  component="th"
                  key={h}
                  sx={{ p: 1.4, textAlign: "left", fontWeight: 700, fontSize: "0.9rem" }}
                >
                  {h}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="tbody">
            {filteredPayroll.map((p) => (
              <Box
                component="tr"
                key={p.workerId}
                sx={{
                  borderBottom: "1px solid #eee",
                  "&:hover": { bgcolor: "#fafcff" },
                }}
              >
                <Box component="td" sx={{ p: 1.4 }}>{p.workerId}</Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  {p.name}
                </Box>

                <Box component="td" sx={{ p: 1.4 }}>{p.role}</Box>

                <Box component="td" sx={{ p: 1.4 }}>{p.vendor}</Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  {p.attendanceDays} days ({p.totalHours} hrs)
                </Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  {p.overtimeHours} hrs
                </Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  ₹{p.grossSalary}
                </Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  <b>₹{p.netSalary}</b>
                </Box>

                <Box component="td" sx={{ p: 1.4 }}>
                  <Chip
                    label={p.status}
                    size="small"
                    color={statusColor(p.status)}
                    icon={
                      p.status === "Paid" ? (
                        <PaymentIcon />
                      ) : p.status === "Approved" ? (
                        <CheckCircleIcon />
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

            {filteredPayroll.length === 0 && (
              <Box component="tr">
                <Box colSpan={10} sx={{ p: 2, textAlign: "center" }}>
                  No records found.
                </Box>
              </Box>
            )}
          </Box>
        </Box>

        {/* PAYROLL DETAIL POPUP */}
        <Dialog open={!!selectedPayroll} onClose={() => setSelectedPayroll(null)} maxWidth="sm" fullWidth>
          <DialogTitle>
            Payroll Details
            <IconButton
              sx={{ float: "right" }}
              onClick={() => setSelectedPayroll(null)}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <Divider />

          <DialogContent sx={{ mt: 2 }}>
            {selectedPayroll && (
              <>
                <Typography><b>Worker ID:</b> {selectedPayroll.workerId}</Typography>
                <Typography><b>Name:</b> {selectedPayroll.name}</Typography>
                <Typography><b>Role:</b> {selectedPayroll.role}</Typography>
                <Typography><b>Vendor:</b> {selectedPayroll.vendor}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography><b>Attendance Days:</b> {selectedPayroll.attendanceDays}</Typography>
                <Typography><b>Total Hours:</b> {selectedPayroll.totalHours}</Typography>
                <Typography><b>Overtime Hours:</b> {selectedPayroll.overtimeHours}</Typography>
                <Typography><b>Leaves:</b> {selectedPayroll.leaves}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography><b>Base Rate:</b> ₹{selectedPayroll.baseRate}/day</Typography>
                <Typography><b>OT Rate:</b> ₹{selectedPayroll.otRate}/hr</Typography>
                <Typography><b>Deductions:</b> ₹{selectedPayroll.deductions}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography><b>Gross Salary:</b> ₹{selectedPayroll.grossSalary}</Typography>
                <Typography><b>Net Salary:</b> ₹{selectedPayroll.netSalary}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography>
                  <b>Status:</b>{" "}
                  <Chip size="small" label={selectedPayroll.status} color={statusColor(selectedPayroll.status)} />
                </Typography>

                <Typography sx={{ mt: 1 }}>
                  <b>Remarks:</b> {selectedPayroll.remarks}
                </Typography>
                <Divider sx={{ my: 2 }} />

<Typography variant="h6" sx={{ fontWeight: 700 }}>
  Payroll Adjustments
</Typography>

<TextField
  fullWidth
  size="small"
  type="number"
  label="Deduction Amount"
  value={deductionAmount}
  onChange={(e) => setDeductionAmount(e.target.value)}
  sx={{ mt: 1 }}
  disabled={selectedPayroll.status === "Paid"}
/>

<Button
  variant="contained"
  color="warning"
  sx={{ mt: 2 }}
  onClick={handleApplyDeduction}
  disabled={loadingDeduction || selectedPayroll.status === "Paid"}
>
  Apply Deduction
</Button>

{selectedPayroll.status === "Paid" && (
  <Typography sx={{ mt: 1, color: "red", fontSize: 13 }}>
    Payroll is locked. Deductions not allowed.
  </Typography>
)}

              </>
            )}

            <Button
  variant="contained"
  color="success"
  disabled={selectedPayroll?.status === "Paid"}
  onClick={async () => {
    await api.post(`/api/payroll/${selectedPayroll.employee_id}/status`, {
      month: `${monthFilter}-01`,
      status: "Paid",
    });
    fetchPayrolls(monthFilter);
    fetchPayrollSummary(monthFilter);
    setSelectedPayroll(null);
  }}
>
  Mark as Paid
</Button>

          </DialogContent>

{/* <DialogActions>
  {selectedPayroll.status === "Pending" && (
  <Button
    variant="contained"
    color="info"
    onClick={() => handleUpdatePayrollStatus("Approved")}
  >
    Approve Payroll
  </Button>
)}

{selectedPayroll.status === "Approved" && (
  <Button
    variant="contained"
    color="success"
    onClick={() => handleUpdatePayrollStatus("Paid")}
  >
    Mark as Paid
  </Button>
)}
</DialogActions>   */}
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
