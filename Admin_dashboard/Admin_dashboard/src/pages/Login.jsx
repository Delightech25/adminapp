import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
} from "@mui/material";

export default function Login({ onLogin }) {
  const navigate = useNavigate(); // ✅ create navigate function

  const handleSubmit = (e) => {
    e.preventDefault();

    if (onLogin) {
      onLogin(); // optional auth logic
    }

    navigate("/dashboard"); // ✅ navigate properly
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#a3bfffab",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Card
        sx={{
          width: 420,
          borderRadius: 4,
          boxShadow: "0px 8px 25px rgba(10, 10, 10, 0.47)",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h4"
            align="center"
            sx={{ fontWeight: 700, mb: 2 }}
          >
            Welcome Back
          </Typography>

          <Typography align="center" sx={{ mb: 3, fontWeight: 600 }}>
            Login
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              margin="normal"
              label="Email or Phone"
              placeholder="Enter your email or phone"
              required
            />

            <TextField
              fullWidth
              margin="normal"
              label="Password"
              type="password"
              placeholder="Enter your password"
              required
            />

            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
              <Link to="/forgot-password" style={{ fontSize: 14 }}>
                Forgot password?
              </Link>
            </Box>

            <Button
              fullWidth
              variant="contained"
              type="submit"
              sx={{
                py: 1.4,
                fontWeight: 600,
                fontSize: "1rem",
                bgcolor: "#1E88E5",
                "&:hover": { bgcolor: "#166dbe" },
                borderRadius: "8px",
              }}
            >
              LOGIN
            </Button>

            <Typography align="center" sx={{ mt: 3 }}>
              Don't have an account?{" "}
              <Link to="/signup" style={{ color: "#1E88E5" }}>
                Create account
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
