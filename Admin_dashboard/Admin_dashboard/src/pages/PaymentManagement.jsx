import React, { useState, useMemo, useEffect } from "react";
import api from "../api/api";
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
  Snackbar,
  Alert,
  Divider,
  Tooltip,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import ScheduleIcon from "@mui/icons-material/Schedule";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import BusinessIcon from "@mui/icons-material/Business";

// ------------------------------------------------------
// WORKERS ASSIGNED TO EACH VENDOR
// ------------------------------------------------------
// const vendorWorkers = {
//   // "Delightech Vendor Services": [
//   //   { name: "Ravi Kumar", role: "Helper", phone: "9876543210", colo: "COLO A" },
//   //   { name: "Manoj Singh", role: "Helper", phone: "9876501234", colo: "COLO B" },
//   // ],
//   // "TechCare Pvt Ltd": [
//   //   { name: "Anita Sharma", role: "Supervisor", phone: "9876555511", colo: "COLO C" },
//   // ],
//   // "Star Maintenance": [
//   //   { name: "Suresh R", role: "Helper", phone: "9876001122", colo: "COLO A" },
//   //   { name: "Lakshmi Devi", role: "Helper", phone: "9876123456", colo: "COLO A" },
//   // ],
//   "CleanPro Services": [],
// };

// ------------------------------------------------------
// SAMPLE PAYMENT DATA
// ------------------------------------------------------
// const paymentData = [
//   {
//     id: "INV-2025-001",
//     vendor: "Delightech Vendor Services",
//     service: "Facility Cleaning – Monthly",
//     amount: 12000,
//     status: "Pending",
//     invoiceDate: "2025-12-01",
//     dueDate: "2025-12-10",
//     agreementId: "AGR-101",
//     notes: "Awaiting vendor confirmation of service completion.",
//     settlementStatus: "Under Review",
//     lastReminder: "2025-12-05",
//     nextReminder: "2025-12-08",
//     reminderCount: 1,
//     autoReminder: true,
//   },
//   {
//     id: "INV-2025-002",
//     vendor: "TechCare Pvt Ltd",
//     service: "Server Room Deep Cleaning – Quarterly",
//     amount: 18000,
//     status: "Processing",
//     invoiceDate: "2025-11-28",
//     dueDate: "2025-12-05",
//     agreementId: "AGR-102",
//     notes: "Finance team reviewing attached reports and checklists.",
//     settlementStatus: "Partially Paid",
//     lastReminder: "2025-12-03",
//     nextReminder: "2025-12-09",
//     reminderCount: 2,
//     autoReminder: true,
//   },
//   {
//     id: "INV-2025-003",
//     vendor: "Star Maintenance",
//     service: "Washroom Sanitization – Weekly",
//     amount: 8000,
//     status: "Paid",
//     invoiceDate: "2025-11-20",
//     dueDate: "2025-11-25",
//     agreementId: "AGR-103",
//     notes: "Payment completed via bank transfer.",
//     settlementStatus: "Settled",
//     lastReminder: "2025-11-22",
//     nextReminder: null,
//     reminderCount: 1,
//     autoReminder: false,
//   },
//   {
//     id: "INV-2025-004",
//     vendor: "CleanPro Services",
//     service: "Emergency Cleaning Call-out",
//     amount: 9500,
//     status: "Overdue",
//     invoiceDate: "2025-11-10",
//     dueDate: "2025-11-15",
//     agreementId: "AGR-104",
//     notes: "Escalation required – vendor payment overdue.",
//     settlementStatus: "Not Started",
//     lastReminder: "2025-11-25",
//     nextReminder: "2025-12-01",
//     reminderCount: 3,
//     autoReminder: true,
//   },
// ];

// CHIP COLOR HELPERS
const statusColor = (status) => {
  if (status === "Paid") return "success";
  if (status === "Processing") return "info";
  if (status === "Pending") return "warning";
  if (status === "Overdue") return "error";
  return "default";
};

const settlementColor = (status) => {
  if (status === "Settled") return "success";
  if (status === "Partially Paid") return "info";
  if (status === "Under Review") return "warning";
  return "default";
};

// ------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------
export default function PaymentManagement() {
  const [search, setSearch] = useState("");
  const [payments, setPayments] = useState([]);
  const [paymentAmount, setPaymentAmount] = useState("");
const [paymentMode, setPaymentMode] = useState("");
const [paymentRemarks, setPaymentRemarks] = useState("");
const [attendanceSummary, setAttendanceSummary] = useState(null);
const [loadingAttendance, setLoadingAttendance] = useState(false);

  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const [invoiceDetails, setInvoiceDetails] = useState(null);
  const [invoicePayments, setInvoicePayments] = useState([]);
  const [ setSummary] = useState({
  totalInvoices: 0,
  totalPaid: 0,
  totalOutstanding: 0,
  overdueCount: 0,
});

const [snackbar, setSnackbar] = useState({
  open: false,
  message: "",
  severity: "success", // success | error | warning | info
});

const showSnackbar = (message, severity = "success") => {
  setSnackbar({
    open: true,
    message,
    severity,
  });
};

const handleAddPayment = async () => {
  try {
    await api.post(
      `/api/payments/invoices/${invoiceDetails.invoice_id}/pay`,
      {
        amount: Number(paymentAmount),
        paymentMode,
        remarks: paymentRemarks,
      }
    );

    showSnackbar("Payment saved successfully", "success");

    await handleViewInvoice(invoiceDetails.invoice_id);
    await fetchInvoices();
    await fetchSummary();

    setPaymentAmount("");
    setPaymentMode("");
    setPaymentRemarks("");
  } catch (error) {
    console.error("ADD PAYMENT ERROR:", error);
    showSnackbar("Failed to save payment", "error");
  }
};




   

const fetchSummary = async () => {
  try {
    const res = await api.get("/api/payments/summary");
    setSummary(res.data);
  } catch (error) {
    console.error("FETCH SUMMARY ERROR:", error);
  }
};


const handleViewInvoice = async (invoiceId) => {
  try {
    setLoadingAttendance(true);

    const invoiceRes = await api.get(`/api/payments/invoices/${invoiceId}`);
    setInvoiceDetails(invoiceRes.data.invoice);
    setInvoicePayments(invoiceRes.data.payments || []);

    const attendanceRes = await api.get(
      `/api/payments/invoices/${invoiceId}/attendance`
    );

    setAttendanceSummary(attendanceRes.data);
  } catch (error) {
    console.error("VIEW INVOICE ERROR:", error);
    setAttendanceSummary(null);
  } finally {
    setLoadingAttendance(false);
  }
};



  const handleSendReminder = async (invoiceId) => {
  try {
    await api.post(`/api/payments/invoices/${invoiceId}/reminder`);
    showSnackbar("Reminder sent successfully", "info");
    await fetchInvoices();
  } catch (error) {
    console.error("SEND REMINDER ERROR:", error);
    showSnackbar("Failed to send reminder", "error");
  }
};




  const fetchInvoices = async () => {
  try {
    const res = await api.get("/api/payments/invoices");

    const mapped = res.data.map((i) => ({
      id: i.invoice_id,
      vendor: i.vendor_name,
      service: i.service_description,
      amount: Number(i.invoice_amount),
      status: i.status,
      settlementStatus: i.settlement_status,
      invoiceDate: i.invoice_date,
      dueDate: i.due_date,
      reminderCount: i.reminders,
    }));

    setPayments(mapped);
  } catch (err) {
    console.error("FETCH PAYMENTS ERROR:", err);
    setPayments([]);
  }
};

  useEffect(() => {
const fetchInvoices = async () => {
  try {
    const res = await api.get("/api/payments/invoices");

    const mapped = res.data.map((i) => ({
      id: i.invoice_id,
      vendor: i.vendor_name,
      service: i.service_description,
      amount: Number(i.invoice_amount),
      status: i.status,
      settlementStatus: i.settlement_status,
      invoiceDate: i.invoice_date,
      dueDate: i.due_date,
      reminderCount: i.reminders,
    }));

    setPayments(mapped);
  } catch (err) {
    console.error("FETCH PAYMENTS ERROR:", err);
    setPayments([]);
  }
};


  fetchInvoices();
  fetchSummary();
}, []);

  // SUMMARY
  const summary = useMemo(() => {
  if (!Array.isArray(payments)) {
    return {
      totalInvoices: 0,
      totalPaid: 0,
      totalOutstanding: 0,
      overdueCount: 0,
    };
  }

  const totalInvoices = payments.length;

  const totalPaid = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalOutstanding = payments
    .filter((p) => p.status !== "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const overdueCount = payments.filter(
    (p) => p.status === "Overdue"
  ).length;

 const handleViewInvoice = async (invoiceId) => {
  try {
    const res = await api.get(`/api/payments/invoices/${invoiceId}`);

    setInvoiceDetails(res.data.invoice);
    setInvoicePayments(res.data.payments || []);
  } catch (error) {
    console.error("VIEW INVOICE FETCH ERROR:", error);
    setInvoiceDetails(null);
    setInvoicePayments([]);
  }
};



  return { totalInvoices, totalPaid, totalOutstanding, overdueCount };
}, [payments]);

  // FILTER
const filteredPayments = useMemo(() => {
  if (!Array.isArray(payments)) return [];

  const s = typeof search === "string" ? search.toLowerCase() : "";

  return payments.filter((p) => {
    const matches =
      p.id.toLowerCase().includes(s) ||
      p.vendor.toLowerCase().includes(s) ||
      p.service.toLowerCase().includes(s);

    const matchStatus =
      statusFilter === "All" || p.status === statusFilter;

    return matches && matchStatus;
  });
}, [payments, search, statusFilter]);

console.log("search value:", search, typeof search);

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        {/* HEADER */}
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
          Payment Management
        </Typography>

        {/* SUMMARY */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography>Total Invoices</Typography>
                <Typography variant="h4">{summary.totalInvoices}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography>Total Paid</Typography>
                <Typography variant="h5">₹{summary.totalPaid}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography>Outstanding</Typography>
                <Typography variant="h5">₹{summary.totalOutstanding}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography>Overdue</Typography>
                <Typography variant="h4">{summary.overdueCount}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* SEARCH */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={6}>
            <TextField
  fullWidth
  size="small"
  label="Search invoices, vendors, services"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>

          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Processing">Processing</MenuItem>
              <MenuItem value="Paid">Paid</MenuItem>
              <MenuItem value="Overdue">Overdue</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {/* TABLE */}
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Invoices & Payments
        </Typography>

        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
            <Box component="tr">
              {[
                "Invoice ID",
                "Vendor",
                "Service",
                "Amount",
                "Status",
                "Settlement",
                "Reminders",
                "Invoice Date",
                "Due Date",
                "Actions",
              ].map((h) => (
                <Box key={h} component="th" sx={{ p: 1.2, fontWeight: 700 }}>
                  {h}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="tbody">
            {filteredPayments.map((p) => (
              <Box
                component="tr"
                key={p.id}
                sx={{
                  borderBottom: "1px solid #eee",
                  "&:hover": { background: "#fafcff" },
                }}
              >
                <Box component="td" sx={{ p: 1.2 }}>{p.id}</Box>
                <Box component="td" sx={{ p: 1.2 }}>{p.vendor}</Box>
                <Box component="td" sx={{ p: 1.2 }}>{p.service}</Box>
                <Box component="td" sx={{ p: 1.2 }}>₹{p.amount}</Box>

                <Box component="td" sx={{ p: 1.2 }}>
                  <Chip label={p.status} color={statusColor(p.status)} size="small" />
                </Box>

                <Box component="td" sx={{ p: 1.2 }}>
                  <Chip
                    label={p.settlementStatus}
                    size="small"
                    color={settlementColor(p.settlementStatus)}
                    icon={p.settlementStatus === "Settled" ? <DoneAllIcon /> : undefined}
                  />
                </Box>

                <Box component="td" sx={{ p: 1.2 }}>
                  <Tooltip title={`Next: ${p.nextReminder || "N/A"} | Last: ${p.lastReminder}`}>
                    <Chip
                      size="small"
                      color={p.status === "Overdue" ? "error" : "info"}
                      label={`Reminders: ${p.reminderCount}`}
                      icon={<NotificationsActiveIcon />}
                    />
                  </Tooltip>
                </Box>

                <Box component="td" sx={{ p: 1.2 }}>{p.invoiceDate}</Box>
                <Box component="td" sx={{ p: 1.2 }}>{p.dueDate}</Box>

                <Box component="td" sx={{ p: 1.2 }}>
                  
                  <IconButton onClick={() => handleViewInvoice(p.id)}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton
  color="warning"
  disabled={p.status === "Paid"}
  onClick={() => handleSendReminder(p.id)}
>
  <NotificationsActiveIcon />
</IconButton>


                </Box>


              </Box>
            ))}
          </Box>
        </Box>

        {/* POPUP */}
        <Dialog
  open={Boolean(invoiceDetails)}
  onClose={() => {
setInvoiceDetails(null);
setAttendanceSummary(null);
setInvoicePayments([]);

  }}
  maxWidth="sm"
  fullWidth
>

          <DialogTitle>
            Invoice Details
            <IconButton sx={{ float: "right" }} onClick={() => setSelectedInvoice(null)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
  {invoiceDetails && (
    <>
      <Typography><b>Invoice ID:</b> {invoiceDetails.invoice_id}</Typography>
      <Typography><b>Vendor:</b> {invoiceDetails.vendor_name}</Typography>
      <Typography><b>Service:</b> {invoiceDetails.service_description}</Typography>

      <Divider sx={{ my: 2 }} />

      <Typography><b>Amount:</b> ₹{invoiceDetails.invoice_amount}</Typography>
      <Typography><b>Status:</b> {invoiceDetails.status}</Typography>
      <Typography><b>Settlement:</b> {invoiceDetails.settlement_status}</Typography>
      <Typography><b>Invoice Date:</b> {invoiceDetails.invoice_date}</Typography>
      <Typography><b>Due Date:</b> {invoiceDetails.due_date}</Typography>


<Divider sx={{ my: 2 }} />

<Typography variant="h6" sx={{ fontWeight: 700 }}>
  Attendance Summary
</Typography>

{loadingAttendance ? (
  <Typography>Loading attendance...</Typography>
) : attendanceSummary && attendanceSummary.workers?.length ? (
  <>
    <Typography sx={{ mt: 1 }}>
      <b>Total Workers:</b> {attendanceSummary.totalWorkers}
    </Typography>
    <Typography sx={{ mb: 2 }}>
      <b>Total Hours Worked:</b> {attendanceSummary.totalHours} hrs
    </Typography>

    {attendanceSummary.workers.map((w, i) => (
      <Box
        key={i}
        sx={{
          p: 1,
          mb: 1,
          borderRadius: 2,
          background: "#f5f7ff",
          border: "1px solid #d0d6ff",
        }}
      >
        <Typography><b>Name:</b> {w.name}</Typography>
        <Typography><b>Days Present:</b> {w.daysPresent}</Typography>
        <Typography><b>Hours Worked:</b> {w.hoursWorked}</Typography>
      </Box>
    ))}
  </>
) : (
  <Typography sx={{ color: "gray" }}>
    No attendance data available.
  </Typography>
)}

      <Divider sx={{ my: 2 }} />

      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        Payment History
      </Typography>


      {invoicePayments.length ? (
        invoicePayments.map((p) => (
          <Box key={p.payment_id} sx={{ mt: 1 }}>
            <Typography>
              ₹{p.paid_amount} on {p.payment_date}
            </Typography>
            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
              {p.remarks}
            </Typography>
          </Box>
        ))
      ) : (
        <Typography sx={{ color: "gray" }}>
          No payments recorded.
        </Typography>
        
      )}
    </>
  )}
</DialogContent>


          <DialogActions>

            <Button
  variant="contained"
  onClick={handleAddPayment}
  disabled={!paymentAmount || !paymentMode}
>
  Save Payment
</Button>

            <Button onClick={() => setSelectedInvoice(null)} color="primary" sx={{ m: 2 }}>
                Close
              </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
  open={snackbar.open}
  autoHideDuration={3000}
  onClose={() => setSnackbar({ ...snackbar, open: false })}
  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
>
  <Alert
    onClose={() => setSnackbar({ ...snackbar, open: false })}
    severity={snackbar.severity}
    variant="filled"
  >
    {snackbar.message}
  </Alert>
</Snackbar>

      </Box>
    </Box>
  );
}
