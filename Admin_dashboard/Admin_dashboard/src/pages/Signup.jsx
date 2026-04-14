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

export default function Signup() {
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Signup submitted");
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

          <Typography variant="h5" align="center" sx={{ fontWeight: 600, mb: 3 }}>
            Create Account
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <TextField fullWidth label="Full Name" margin="normal" required />

            <TextField fullWidth label="Email" margin="normal" type="email" required />

            <TextField fullWidth label="Phone Number" margin="normal" required />

            <TextField
              fullWidth
              label="Password"
              type="password"
              margin="normal"
              required
            />

            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              margin="normal"
              required
            />

            <Button
              fullWidth
              type="submit"
              
              variant="contained"
              sx={{ mt: 2, py: 1.2, fontWeight: 600, bgcolor: "#1E88E5" }}
            >
              Sign Up
            </Button>

            <Typography align="center" sx={{ mt: 2 }}>
              Already have an account?{" "}
              <Link to="/login">Login</Link>

            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
