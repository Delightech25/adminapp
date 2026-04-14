import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  Box,
  Card,
  IconButton,
  CardContent,
  Typography,
  Chip,
  Divider
} from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import NotificationBell from "../components/NotificationBell";
import api from "../api/api";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [navigate] = useState();

  const [applications] = useState();
  const [setSelectedWorker] = useSearchParams();
  const [setViewOpen] = useSearchParams();
  const [searchParams] = useSearchParams();

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/api/alerts");
      setNotifications(res.data || []);
    } catch (error) {
      console.error("FETCH NOTIFICATIONS ERROR", error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/api/alerts/read/${id}`);
    } catch (error) {
      console.error("MARK READ ERROR", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    notifications.forEach(n => {
      if (!n.is_read) {
        markAsRead(n.notification_id);
      }
    });
  }, [notifications]);

  useEffect(() => {
  const appId = searchParams.get("app");

  if (!appId || applications.length === 0) return;

  const match = applications.find(a => a.id === appId);

  if (match) {
    setSelectedWorker(match);
    setViewOpen(true);
  }
}, [applications, searchParams]);


  return (
    <Box sx={{ p: 3 }}>

      {notifications.map(n => (
<Card
  key={n.notification_id}
  sx={{
    mb: 2,
    borderLeft: n.is_read ? "4px solid #ddd" : "4px solid #1976d2",
    cursor: n.redirect_url ? "pointer" : "default"
  }}
  onClick={() => {
    if (n.redirect_url) {
      navigate(n.redirect_url);
    }
  }}
>

          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {n.title}
            </Typography>

            <Typography sx={{ color: "gray", mb: 1 }}>
              {n.message}
            </Typography>

            <Divider sx={{ my: 1 }} />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <Typography variant="caption">
                {new Date(n.created_at).toLocaleString()}
              </Typography>

              <Chip
                label={n.is_read ? "Read" : "Unread"}
                size="small"
                color={n.is_read ? "default" : "primary"}
              />
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

// export default function Topbar() {
//   return (
//     <Box
//       sx={{
//         display: "flex",
//         justifyContent: "flex-end",
//         alignItems: "center",
//         gap: 2,
//         p: 2
//       }}
//     >
//       {/* Notification Bell */}
//       <Box>
        
//       <NotificationBell />
// </Box>
//     </Box>
//   );
// }