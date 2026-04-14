import React, { useEffect, useState } from "react";
import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Typography
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function NotificationBell() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/api/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("NOTIFICATION FETCH ERROR", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);
  

  return (
    <>
      <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
        {/* <Badge badgeContent={notifications.length} color="error">
          <Badge badgeContent={unreadCount} color="error"> */}

          <NotificationsIcon />
        {/* </Badge>
        </Badge> */}
      </IconButton>


      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        {notifications.length === 0 && (
          <MenuItem>No notifications</MenuItem>
        )}

        {notifications.map((n) => (
          <MenuItem
  key={n.id}
  onClick={async () => {
    try {
      await api.put(`/api/notifications/${n.id}/read`);
      navigate(n.redirect_url);
      setAnchorEl(null);
      fetchNotifications(); // refresh list + badge
    } catch (err) {
      console.error("MARK READ ERROR", err);
    }
  }}
>
  <Typography
    variant="body2"
    sx={{ fontWeight: n.is_read ? 400 : 700 }}
  >
    {n.title}
    <br />
    {n.message}
  </Typography>
</MenuItem>

          
        ))}
      </Menu>
      
    </>
  );
}
