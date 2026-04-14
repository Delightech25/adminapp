import React, { useState, useMemo } from "react";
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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Rating,
  TextField,
  Chip,
  Grid,
  MenuItem,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import ForwardIcon from "@mui/icons-material/Forward";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/* ---------------- MOCK DATA ---------------- */
const feedbackData = [
  {
    id: "FB-101",
    from: "Site Engineer",
    type: "Task Feedback",
    worker: "Ravi Kumar",
    supervisor: "Supervisor A",
    task: "Daily Cleaning – COLO A",
    rating: 4,
    comment: "Good work, but cleanup took extra time.",
    colo: "COLO A",
    date: "2025-12-02",
    managerComment: "",
    forwarded: false,
  },
  {
    id: "FB-102",
    from: "Site Manager",
    type: "Worker Feedback",
    worker: "Ravi Kumar",
    supervisor: "Supervisor A",
    task: "Dusting – Hall 2",
    rating: 5,
    comment: "Excellent work! Very professional.",
    colo: "COLO A",
    date: "2025-11-28",
    managerComment: "",
    forwarded: false,
  },
  {
    id: "FB-103",
    from: "Site Manager",
    type: "Worker Feedback",
    worker: "Anita Sharma",
    supervisor: "Supervisor B",
    task: "Dusting – Hall 3",
    rating: 3,
    comment: "Work quality needs improvement.",
    colo: "COLO B",
    date: "2025-12-01",
    managerComment: "",
    forwarded: false,
  },
];

export default function ManagerFeedback() {
  const [rows, setRows] = useState(feedbackData);
  const [selected, setSelected] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState("");

  /* =================================================
     👔 SUPERVISOR-WISE FEEDBACK ANALYTICS
  ================================================= */
  const supervisorAnalytics = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      if (!map[r.supervisor]) {
        map[r.supervisor] = { total: 0, sum: 0 };
      }
      map[r.supervisor].total += 1;
      map[r.supervisor].sum += r.rating;
    });

    return Object.keys(map).map((s) => ({
      supervisor: s,
      avgRating: (map[s].sum / map[s].total).toFixed(1),
    }));
  }, [rows]);

  /* =================================================
     👤 WORKER PERFORMANCE HISTORY
  ================================================= */
  const workers = [...new Set(rows.map((r) => r.worker))];
  const workerHistory = rows.filter(
    (r) => r.worker === selectedWorker
  );

  /* ---------------- MANAGER ACTIONS ---------------- */
  const handleSaveComment = () => {
    setRows((prev) =>
      prev.map((r) => (r.id === selected.id ? selected : r))
    );
    setSelected(null);
  };

  const handleForward = () => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === selected.id ? { ...r, forwarded: true } : r
      )
    );
    setSelected(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Feedback & Ratings
      </Typography>

      {/* ================= FEEDBACK TABLE ================= */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>From</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>COLO</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">View</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.from}</TableCell>
                  <TableCell>{row.type}</TableCell>
                  <TableCell>
                    <Rating value={row.rating} readOnly size="small" />
                  </TableCell>
                  <TableCell>{row.colo}</TableCell>
                  <TableCell>{row.date}</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => setSelected({ ...row })}>
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ================= SUPERVISOR ANALYTICS ================= */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" mb={2}>
            Supervisor-wise Feedback Analytics
          </Typography>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={supervisorAnalytics}>
              <XAxis dataKey="supervisor" />
              <YAxis domain={[0, 5]} />
              <Tooltip />
              <Bar dataKey="avgRating" fill="#7e57c2" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* ================= WORKER HISTORY ================= */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" mb={2}>
            Worker Performance History
          </Typography>

          <TextField
            select
            label="Select Worker"
            fullWidth
            sx={{ mb: 3 }}
            value={selectedWorker}
            onChange={(e) => setSelectedWorker(e.target.value)}
          >
            <MenuItem value="">Select</MenuItem>
            {workers.map((w) => (
              <MenuItem key={w} value={w}>
                {w}
              </MenuItem>
            ))}
          </TextField>

          {selectedWorker &&
            workerHistory.map((h) => (
              <Box key={h.id} sx={{ mb: 2 }}>
                <Typography fontWeight={600}>
                  {h.date} • {h.task}
                </Typography>
                <Rating value={h.rating} readOnly size="small" />
                <Typography color="gray">{h.comment}</Typography>
              </Box>
            ))}

          {selectedWorker && workerHistory.length === 0 && (
            <Typography>No history found</Typography>
          )}
        </CardContent>
      </Card>

      {/* ================= VIEW DIALOG ================= */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth>
        <DialogTitle>Feedback Details</DialogTitle>

        <DialogContent dividers>
          {selected && (
            <>
              <Typography><b>From:</b> {selected.from}</Typography>
              <Typography><b>Worker:</b> {selected.worker}</Typography>
              <Typography><b>Supervisor:</b> {selected.supervisor}</Typography>
              <Typography><b>Task:</b> {selected.task}</Typography>

              <Rating value={selected.rating} readOnly sx={{ mt: 1 }} />

              <Typography sx={{ mt: 2 }}>
                {selected.comment}
              </Typography>

              <TextField
                label="Manager Comment"
                fullWidth
                multiline
                rows={3}
                sx={{ mt: 2 }}
                value={selected.managerComment}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    managerComment: e.target.value,
                  })
                }
              />

              {selected.forwarded && (
                <Chip label="Forwarded to Admin" sx={{ mt: 2 }} />
              )}
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button onClick={handleSaveComment}>Save Comment</Button>
          {!selected?.forwarded && (
            <Button
              color="warning"
              startIcon={<ForwardIcon />}
              onClick={handleForward}
            >
              Forward to Admin
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Typography
        variant="caption"
        sx={{ display: "block", mt: 2, color: "gray" }}
      >
        📌 Managers review feedback, compare supervisors, and track worker
        performance history for informed decisions.
      </Typography>
    </Box>
  );
}
