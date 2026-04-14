import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Rating,
  Grid
} from "@mui/material";
import api from "../api/api";

export default function SubmitFeedback() {
    const [searchParams] = useSearchParams();
  const prefilledWorker = searchParams.get("worker") || "";
  const prefilledTask = searchParams.get("task") || ""; 
const [navigate, setNavigate] = useState(null); 
const workerName = prefilledWorker;
const taskTitle = prefilledTask;
  const [form, setForm] = useState({
  workerName: prefilledWorker,
  taskTitle: prefilledTask,
  rating: 0,
  notes: ""
});


  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.workerName || !form.taskTitle || !form.rating) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      await api.post("/api/feedback/worker", {
        worker_emp_id: "EMP001", // later get from auth context
        worker_name: form.workerName,
        task_title: form.taskTitle,
        rating: form.rating,
        feedback_notes: form.notes
      });

      alert("Feedback submitted successfully");

      setForm({
        workerName: "",
        taskTitle: "",
        rating: 0,
        notes: ""
      });
    } catch (error) {
      console.error("SUBMIT FEEDBACK ERROR", error);
      alert("Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Card sx={{ maxWidth: 600, mx: "auto", borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Submit Worker Feedback
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Worker Name"
                value={form.workerName}
                onChange={(e) =>
                  setForm({ ...form, workerName: e.target.value })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Task Title"
                value={form.taskTitle}
                onChange={(e) =>
                  setForm({ ...form, taskTitle: e.target.value })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Typography sx={{ mb: 1 }}>Rating</Typography>
              <Rating
                value={form.rating}
                onChange={(e, v) =>
                  setForm({ ...form, rating: v })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Feedback Notes"
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Feedback"}
              </Button>
            </Grid>
            <Button
  variant="outlined"
  onClick={() =>
    navigate(
      `/submit-feedback?worker=${encodeURIComponent(workerName)}&task=${encodeURIComponent(taskTitle)}`
    )
  }
>
  Give Feedback
</Button>

          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
}
