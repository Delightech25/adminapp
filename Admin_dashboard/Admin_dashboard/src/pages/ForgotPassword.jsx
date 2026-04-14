import React from "react";
import { Link } from "react-router-dom";

import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Avatar,

} from "@mui/material";

export default function ForgotPassword() {
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Reset email sent");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#e6f0ff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Card sx={{ width: 420, borderRadius: 4, boxShadow: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
            <Avatar sx={{ bgcolor: "#1E88E5", width: 56, height: 56 }}>
              DC
            </Avatar>
          </Box>

          <Typography variant="h5" align="center" sx={{ fontWeight: 600, mb: 2 }}>
            Forgot Password
          </Typography>

          <Typography align="center" sx={{ mb: 3, color: "gray" }}>
            Enter your email and we will send you a reset link.
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              margin="normal"
              type="email"
              required
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              sx={{ mt: 2, py: 1.2, fontWeight: 600, bgcolor: "#1E88E5" }}
            >
              Send Reset Link
            </Button>

            <Typography align="center" sx={{ mt: 2 }}>
              Back to{" "}
            <Link to="/login">Back to Login</Link>

            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
