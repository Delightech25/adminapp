import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography, Grid } from "@mui/material";
import api from "../api/api";

export default function FeedbackAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/api/feedback/analytics").then(res => {
      setData(res.data);
    });
  }, []);

  if (!data) return null;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Feedback Analytics
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">Average Rating</Typography>
              <Typography variant="h3">{data.averageRating}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">Top Rated Workers</Typography>
              {data.topWorkers.map(w => (
                <Typography key={w.worker_name}>
                  {w.worker_name} – {w.avg_rating} ⭐ ({w.reviews})
                </Typography>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
