import React, { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";

/* ---------------- MOCK ISSUES DATA ---------------- */
const issuesData = [
  {
    id: "ISS-101",
    type: "Inventory",
    title: "Inventory Not Submitted",
    colo: "COLO B",
    priority: "High",
    status: "Pending",
    description: "Inventory was not submitted for the last 2 days.",
    relatedTask: "Monthly Inventory Audit",
    relatedWorker: "Ramesh",
    supervisorResponse: "Supervisor reminded store team, awaiting update.",
  },
  {
    id: "ISS-102",
    type: "Task",
    title: "Critical Task Delay",
    colo: "COLO A",
    priority: "Critical",
    status: "Escalated",
    description: "Task #87 delayed beyond SLA and marked critical.",
    relatedTask: "Cooling System Repair",
    relatedWorker: "Anil",
    supervisorResponse: "Technician unavailable, replacement requested.",
  },
];

export default function ManagerIssues() {
  const [issues, setIssues] = useState(issuesData);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const getPriorityColor = (priority) => {
    if (priority === "Critical") return "error";
    if (priority === "High") return "warning";
    return "default";
  };

  const getStatusColor = (status) => {
    if (status === "Resolved") return "success";
    if (status === "Escalated") return "warning";
    return "default";
  };

  /* ---------------- MANAGER ACTIONS ---------------- */
  const updateStatus = (status) => {
    setIssues((prev) =>
      prev.map((i) =>
        i.id === selectedIssue.id ? { ...i, status } : i
      )
    );
    setSelectedIssue(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Issues & Alerts
      </Typography>

      {/* ================= ISSUES TABLE ================= */}
      <Card>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>COLO</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">View</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {issues.map((issue) => (
                <TableRow
                  key={issue.id}
                  sx={{
                    bgcolor:
                      issue.priority === "Critical"
                        ? "#ffebee"
                        : "inherit",
                  }}
                >
                  <TableCell>{issue.type}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {issue.title}
                  </TableCell>
                  <TableCell>{issue.colo}</TableCell>
                  <TableCell>
                    <Chip
                      label={issue.priority}
                      color={getPriorityColor(issue.priority)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={issue.status}
                      color={getStatusColor(issue.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => setSelectedIssue(issue)}>
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {issues.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No issues available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ================= ISSUE VIEW DIALOG ================= */}
      <Dialog
        open={Boolean(selectedIssue)}
        onClose={() => setSelectedIssue(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Issue Details</DialogTitle>

        <DialogContent dividers>
          {selectedIssue && (
            <>
              <Typography><b>Type:</b> {selectedIssue.type}</Typography>
              <Typography><b>Title:</b> {selectedIssue.title}</Typography>
              <Typography><b>COLO:</b> {selectedIssue.colo}</Typography>
              <Typography><b>Priority:</b> {selectedIssue.priority}</Typography>
              <Typography><b>Status:</b> {selectedIssue.status}</Typography>

              <Typography sx={{ mt: 2 }}>
                <b>Description:</b><br />
                {selectedIssue.description}
              </Typography>

              <Typography sx={{ mt: 2 }}>
                <b>Related Task:</b> {selectedIssue.relatedTask}
              </Typography>

              <Typography sx={{ mt: 1 }}>
                <b>Related Worker:</b> {selectedIssue.relatedWorker}
              </Typography>

              <Typography sx={{ mt: 2 }}>
                <b>Supervisor Response:</b><br />
                {selectedIssue.supervisorResponse || "No response yet"}
              </Typography>
            </>
          )}
        </DialogContent>

        <DialogActions>
          {selectedIssue?.status === "Pending" && (
            <>
              <Button onClick={() => updateStatus("Acknowledged")}>
                Acknowledge
              </Button>
              <Button color="warning" onClick={() => updateStatus("Escalated")}>
                Escalate
              </Button>
            </>
          )}

          {selectedIssue?.status !== "Resolved" && (
            <Button
              color="success"
              onClick={() => updateStatus("Resolved")}
            >
              Mark Resolved
            </Button>
          )}

          <Button onClick={() => setSelectedIssue(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Typography
        variant="caption"
        sx={{ mt: 2, display: "block", color: "gray" }}
      >
        🟡 Manager reviews issues, evaluates supervisor response, and takes
        corrective action.
      </Typography>
    </Box>
  );
}
