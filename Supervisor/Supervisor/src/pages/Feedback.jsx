import React, { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  MenuItem,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Rating,
  Divider
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import StarIcon from "@mui/icons-material/Star";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/HourglassEmpty";
import CloseIcon from "@mui/icons-material/Close";

export default function FeedbackManagement() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // ------------------- DEMO DATA --------------------
  const feedbackList = [
    {
      id: "FB-101",
      worker: "Ravi Kumar",
      task: "Daily Cleaning - COLO A",
      rating: 4,
      comment: "Good work, but cleanup took extra time.",
      givenBy: "Site Engineer",
      date: "2025-12-02",
    },
    {
      id: "FB-102",
      worker: "Anita Sharma",
      task: "Dusting - Hall 2",
      rating: 5,
      comment: "Excellent work! Very professional.",
      givenBy: "Site Manager",
      date: "2025-12-03",
    }
  ];

  const suggestions = [
    {
      id: "SG-201",
      title: "Use microfiber cloths for 30% faster cleaning",
      source: "AI Generated",
      status: "Under Review",
      impact: "Pending",
      date: "2025-12-01"
    },
    {
      id: "SG-202",
      title: "Schedule aisle cleaning every 3 hours for heavy-traffic zones",
      source: "Helper Suggestion",
      status: "Approved",
      impact: "Improved cleanliness score by 12%",
      date: "2025-11-28"
    },
    {
      id: "SG-203",
      title: "Auto-alert supervisor when helper location deviates",
      source: "AI Generated",
      status: "Generated",
      impact: "Not yet measured",
      date: "2025-12-03"
    }
  ];

  // --------------- FILTERED SEARCH -------------------
  const filteredFeedback = useMemo(() => {
    return feedbackList.filter(f =>
      f.worker.toLowerCase().includes(search.toLowerCase()) ||
      f.task.toLowerCase().includes(search.toLowerCase()) ||
      f.comment.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const filteredSuggestions = useMemo(() => {
    return suggestions.filter(s =>
      s.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  // --------------- OPEN VIEW DIALOG -------------------
  const openDialog = (item) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  return (
    <Box sx={{ p: 3, background: "#e6f0ff", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1200px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
          Feedback & Suggestions Management
        </Typography>

        {/* SEARCH BAR */}
        <TextField
          fullWidth
          label="Search feedback / suggestions"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 4 }}
        />

        {/* ----------------- FEEDBACK TABLE ----------------- */}
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Worker Feedback
        </Typography>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f1f3f8" }}>
                <Box component="tr">
                  {["ID", "Worker", "Task", "Rating", "Given By", "Date", "Actions"].map((h) => (
                    <Box key={h} component="th" sx={{ p: 1.3, fontWeight: 600 }}>
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filteredFeedback.map((f) => (
                  <Box component="tr" key={f.id} sx={{ borderBottom: "1px solid #eee" }}>
                    <Box component="td" sx={{ p: 1.2 }}>{f.id}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{f.worker}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{f.task}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      <Rating value={f.rating} readOnly />
                    </Box>
                    <Box component="td" sx={{ p: 1.2 }}>{f.givenBy}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{f.date}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>
                      <IconButton onClick={() => openDialog(f)}>
                        <VisibilityIcon />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* ----------------- SUGGESTIONS TABLE ----------------- */}
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Suggestions
        </Typography>

        <Card>
          <CardContent>
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
              <Box component="thead" sx={{ bgcolor: "#f1f3f8" }}>
                <Box component="tr">
                  {["ID", "Title", "Source", "Status", "Impact", "Date", "Actions"].map((h) => (
                    <Box key={h} component="th" sx={{ p: 1.3, fontWeight: 600 }}>
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box component="tbody">
                {filteredSuggestions.map((s) => (
                  <Box component="tr" key={s.id} sx={{ borderBottom: "1px solid #eee" }}>
                    <Box component="td" sx={{ p: 1.2 }}>{s.id}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{s.title}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{s.source}</Box>

                    <Box component="td" sx={{ p: 1.2 }}>
                      <Chip
                        label={s.status}
                        color={
                          s.status === "Approved"
                            ? "success"
                            : s.status === "Under Review"
                            ? "warning"
                            : "default"
                        }
                      />
                    </Box>

                    <Box component="td" sx={{ p: 1.2 }}>{s.impact}</Box>
                    <Box component="td" sx={{ p: 1.2 }}>{s.date}</Box>

                    <Box component="td" sx={{ p: 1.2 }}>
                      <IconButton onClick={() => openDialog(s)}>
                        <VisibilityIcon />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* ----------------- VIEW DIALOG ----------------- */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
            Details
            <IconButton onClick={() => setDialogOpen(false)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            {selectedItem && (
              <>
                {/* Feedback View */}
                {"rating" in selectedItem ? (
                  <>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {selectedItem.worker}
                    </Typography>
                    <Typography sx={{ color: "gray" }}>{selectedItem.task}</Typography>

                    <Rating
                      value={selectedItem.rating}
                      readOnly
                      sx={{ mt: 1, mb: 2 }}
                    />

                    <Typography sx={{ mb: 2 }}>
                      <b>Feedback:</b> {selectedItem.comment}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="caption">
                      Given by: {selectedItem.givenBy} • {selectedItem.date}
                    </Typography>
                  </>
                ) : (
                  /* Suggestion View */
                  <>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      Suggestion Overview
                    </Typography>

                    <Typography sx={{ mt: 1 }}>
                      <b>Title:</b> {selectedItem.title}
                    </Typography>

                    <Typography sx={{ mt: 1 }}>
                      <b>Source:</b> {selectedItem.source}
                    </Typography>

                    <Typography sx={{ mt: 1 }}>
                      <b>Status:</b> {selectedItem.status}
                    </Typography>

                    <Typography sx={{ mt: 1, mb: 1 }}>
                      <b>Impact:</b> {selectedItem.impact}
                    </Typography>

                    {/* Suggestion Lifecycle */}
                    <Divider sx={{ my: 2 }} />

                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      Suggestion Lifecycle
                    </Typography>

                    <Chip label="Generated" color="default" sx={{ mr: 1, mt: 1 }} />
                    <Chip
                      label="Under Review"
                      color={selectedItem.status === "Under Review" ? "warning" : "default"}
                      sx={{ mr: 1, mt: 1 }}
                    />
                    <Chip
                      label="Approved"
                      color={selectedItem.status === "Approved" ? "success" : "default"}
                      sx={{ mr: 1, mt: 1 }}
                    />
                    <Chip
                      label="Implemented"
                      color={selectedItem.impact !== "Pending" ? "success" : "default"}
                      sx={{ mr: 1, mt: 1 }}
                    />
                  </>
                )}
              </>
            )}
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
