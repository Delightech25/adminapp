import React, { useMemo, useState, useRef, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Divider,
  Chip,
  Button,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AssignmentIcon from "@mui/icons-material/Assignment";
import HistoryIcon from "@mui/icons-material/History";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AppsIcon from "@mui/icons-material/Apps";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { IconButton } from "@mui/material";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function LocationDetail({
  location,
  onBack,
  onUpdateLocation,
  highlightSection,
  onRackClick,
  onTaskClick,
}) {
  const rackStats = useMemo(() => {
    if (!location.racks) {
      return { total: 0, active: 0, busy: 0, maintenance: 0 };
    }
    return location.racks.reduce(
      (acc, r) => {
        acc.total += 1;
        if (r.status === "Active") acc.active += 1;
        else if (r.status === "Busy") acc.busy += 1;
        else acc.maintenance += 1;
        return acc;
      },
      { total: 0, active: 0, busy: 0, maintenance: 0 }
    );
  }, [location.racks]);

  const tasks = location.tasks || [];
  const inv = location.inventory || {
    required: [],
    available: false,
    pendingReturn: false,
  };

  const computeAlerts = () => {
    const alerts = [];
    if (location.movementNotification) {
      alerts.push("Recent client location change – verify tasks & racks.");
    }
    if (!inv.available) {
      alerts.push("Inventory shortage for this location.");
    }
    if (inv.pendingReturn) {
      alerts.push("Pending inventory return from helpers.");
    }
    if (tasks.some((t) => !t.gpsValid)) {
      alerts.push("Some tasks have GPS validation pending.");
    }
    if (tasks.some((t) => t.status === "Pending")) {
      alerts.push("Some tasks are still in Pending state.");
    }
    return alerts;
  };

  const [alertsCleared, setAlertsCleared] = useState(false);

  useEffect(() => {
    // when location changes, reset alerts
    setAlertsCleared(false);
  }, [location.id]);

  const alerts = alertsCleared ? [] : computeAlerts();

  // refs for scroll to section
  const tasksRef = useRef(null);
  const historyRef = useRef(null);
  const racksRef = useRef(null);
  const gpsRef = useRef(null);

  useEffect(() => {
    let ref = null;
    if (highlightSection === "tasks") ref = tasksRef;
    if (highlightSection === "history") ref = historyRef;
    if (highlightSection === "racks") ref = racksRef;
    if (highlightSection === "gps") ref = gpsRef;

    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [highlightSection]);

  // ---- ACTIONS ----
  const handleGenerateReport = () => {
    console.log("Generate report for location", location);
    window.alert("Report generation stub – connect to backend later.");
  };

  const handleNotifySupervisor = () => {
    console.log("Notify supervisor for location", location);
    window.alert("Supervisor notified (UI stub).");
  };

  const handleMarkUnderMaintenance = () => {
    const updated = { ...location, status: "Maintenance" };
    onUpdateLocation(updated);
  };

  const handleClearAlerts = () => {
    setAlertsCleared(true);
  };

  const handleAutoAssignTasks = () => {
    const helpers = [
      "Ravi Kumar",
      "Anita Sharma",
      "Manoj Singh",
      "Priya Gupta",
    ];
    const updatedTasks = tasks.map((t, index) => ({
      ...t,
      assignedTo: helpers[index % helpers.length],
    }));
    const updated = {
      ...location,
      tasks: updatedTasks,
      taskCount: updatedTasks.length,
    };
    onUpdateLocation(updated);
    window.alert("Auto-assign tasks done (demo).");
  };

  const handleExportRackLayout = () => {
    console.log("Export rack layout for location", location.racks);
    window.alert("Export Rack Layout stub – connect to export logic.");
  };

  if (!location) {
  return <Typography>Loading location details...</Typography>;
}


  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          mb: 3,
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton onClick={onBack}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {location.dataCenter} → {location.colo} → {location.hall}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Zone: {location.zone} • Racks {location.rackStart}–
              {location.rackEnd}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Chip
            label={location.status}
            color={
              location.status === "Active"
                ? "success"
                : location.status === "Busy"
                ? "warning"
                : "error"
            }
            sx={{ fontWeight: 600 }}
          />
          <Chip
            icon={<LocationOnIcon />}
            label={`${location.lat?.toFixed(3)}, ${location.lng?.toFixed(3)}`}
            variant="outlined"
            size="small"
          />
        </Box>
      </Box>

      {/* Top summary cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Racks
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {rackStats.total}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Active: {rackStats.active} • Busy: {rackStats.busy} •
                Maintenance: {rackStats.maintenance}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Linked Tasks
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {location.taskCount}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Location-based assignment & tracking
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent
              sx={{ display: "flex", flexDirection: "column", gap: 1 }}
            >
              <Typography variant="subtitle2" color="text.secondary">
                Client Movement Alerts
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <NotificationsActiveIcon
                  sx={{
                    color: location.movementNotification ? "#f97316" : "gray",
                  }}
                />
                <Typography variant="body2">
                  {location.movementNotification
                    ? "Recent location change detected"
                    : "No recent changes"}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Inventory2Icon />
                <Typography variant="subtitle2">
                  Inventory Pre-Check (UI)
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Required items: {inv.required.length}
              </Typography>
              <Chip
                size="small"
                label={inv.available ? "Available" : "Shortage"}
                color={inv.available ? "success" : "error"}
                sx={{ mt: 1, mr: 1 }}
              />
              <Chip
                size="small"
                label={inv.pendingReturn ? "Pending Return" : "No Pending"}
                color={inv.pendingReturn ? "warning" : "default"}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* LEFT COLUMN */}
        <Grid item xs={12} md={6}>
          {/* Hierarchy Details */}
          <Card sx={{ mb: 3, borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>
                Location Hierarchy (FR-L1)
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography>Data Center: {location.dataCenter}</Typography>
              <Typography>COLO: {location.colo}</Typography>
              <Typography>Hall: {location.hall}</Typography>
              <Typography>Zone: {location.zone}</Typography>
              <Typography>
                Racks: {location.rackStart}–{location.rackEnd}
              </Typography>
            </CardContent>
          </Card>

          {/* Tasks List */}
          <Card sx={{ mb: 3, borderRadius: 3 }} ref={tasksRef}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 1,
                  alignItems: "center",
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Tasks for this Location
                </Typography>
                <Chip
                  icon={<AssignmentIcon />}
                  label={`${tasks.length} tasks`}
                  size="small"
                  color="primary"
                />
              </Box>
              <Divider sx={{ mb: 2 }} />
              {tasks.length ? (
                tasks.map((t,index) => (
                  <Card
                    key={`${t.id}-${index}`}
                    sx={{
                      p: 1.5,
                      mb: 1.5,
                      cursor: "pointer",
                      borderRadius: 2,
                      border: "1px solid #E5E7EB",
                      "&:hover": {
                        borderColor: "#60A5FA",
                        boxShadow: "0 4px 16px rgba(15,23,42,0.06)",
                      },
                    }}
                    onClick={() => onTaskClick && onTaskClick(t)}

                  >
                    <Typography sx={{ fontWeight: 600 }}>{t.title}</Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      ID: {t.id} • Assigned: {t.assignedTo}
                    </Typography>
                    <Box
                      sx={{
                        mt: 1,
                        display: "flex",
                        gap: 1,
                        flexWrap: "wrap",
                      }}
                    >
                      <Chip
                        size="small"
                        label={t.status}
                        color={
                          t.status === "Completed"
                            ? "success"
                            : t.status === "In Progress"
                            ? "info"
                            : "warning"
                        }
                      />
                      <Chip
                        size="small"
                        label={`Priority: ${t.priority}`}
                        color={t.priority === "High" ? "error" : "default"}
                      />
                      <Chip
                        size="small"
                        label={t.gpsValid ? "GPS OK" : "GPS Pending"}
                        icon={<LocationOnIcon />}
                        color={t.gpsValid ? "success" : "warning"}
                      />
                    </Box>
                  </Card>
                ))
              ) : (
                <Typography>No tasks linked yet.</Typography>
              )}
            </CardContent>
          </Card>

          {/* Client Movement History */}
          <Card sx={{ mb: 3, borderRadius: 3 }} ref={historyRef}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <HistoryIcon />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Client Location Changes
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              {location.clientHistory && location.clientHistory.length ? (
                location.clientHistory.map((h, index) => (
                  <Card key={`${h.id}-${index}`} sx={{ p: 1.5, mb: 1.5, borderRadius: 2 }}>
                    <Typography sx={{ fontWeight: 600 }}>
                      {h.client}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      {h.date}
                    </Typography>
                    <Typography>
                      Moved from <b>{h.from}</b> to <b>{h.to}</b>
                    </Typography>
                    <Chip
                      size="small"
                      icon={<NotificationsActiveIcon />}
                      label="Supervisor & Admin Notified"
                      color="info"
                      sx={{ mt: 1 }}
                    />
                  </Card>
                ))
              ) : (
                <Typography>No client movement recorded.</Typography>
              )}
            </CardContent>
          </Card>

          {/* Actions + Alerts Panel */}
          <Card sx={{ mb: 3, borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Actions & Controls
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {/* ACTION BUTTONS */}
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1.5,
                  mb: 2.5,
                }}
              >
                <Button
                  size="small"
                  variant="contained"
                  sx={{ textTransform: "none" }}
                  onClick={handleGenerateReport}
                >
                  Generate Report
                </Button>

                <Button
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: "none" }}
                  onClick={handleNotifySupervisor}
                >
                  Notify Supervisor
                </Button>

                <Button
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: "none" }}
                  onClick={handleMarkUnderMaintenance}
                >
                  Mark Under Maintenance
                </Button>

                <Button
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: "none" }}
                  onClick={handleClearAlerts}
                >
                  Clear Alerts
                </Button>

                <Button
                  size="small"
                  variant="contained"
                  color="secondary"
                  sx={{ textTransform: "none" }}
                  onClick={handleAutoAssignTasks}
                >
                  Auto Assign Tasks
                </Button>

                <Button
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: "none" }}
                  onClick={handleExportRackLayout}
                >
                  Export Rack Layout
                </Button>
              </Box>

              {/* ALERTS LIST */}
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Alerts
              </Typography>

              {alerts.length === 0 ? (
                <Typography variant="body2" sx={{ color: "gray" }}>
                  No active alerts.
                </Typography>
              ) : (
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: "#FEF3C7",
                    border: "1px solid #FBBF24",
                  }}
                >
                  {alerts.map((a, idx) => (
  <Typography
    key={`alert-${idx}`}
    variant="body2"
    sx={{ mb: idx === alerts.length - 1 ? 0 : 0.5 }}
  >

                      • {a}
                    </Typography>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* RIGHT COLUMN */}
        <Grid item xs={12} md={6}>
          {/* Rack Visualization */}
          <Card sx={{ mb: 3, borderRadius: 3 }} ref={racksRef}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 1,
                }}
              >
                <AppsIcon />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Rack Visualization
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={1}>
                {location.racks &&
                  location.racks.map((r) => (
                    <Grid item xs={3} key={r.rackNumber}>
                      <Card
                        sx={{
                          p: 1.2,
                          textAlign: "center",
                          borderRadius: 2,
                          background:
                            r.status === "Active"
                              ? "#E8F5E9"
                              : r.status === "Busy"
                              ? "#FFF7ED"
                              : "#FEF2F2",
                          border:
                            r.status === "Maintenance"
                              ? "2px solid #EF4444"
                              : "1px solid #E5E7EB",
                          cursor: "pointer",
                          "&:hover": {
                            boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
                          },
                        }}
                        onClick={() => onRackClick && onRackClick(r)}

                      >
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          R{r.rackNumber}
                        </Typography>
                        <Chip
                          label={r.status}
                          size="small"
                          color={
                            r.status === "Active"
                              ? "success"
                              : r.status === "Busy"
                              ? "warning"
                              : "error"
                          }
                          sx={{ mt: 0.5 }}
                        />
                        <Typography
                          variant="caption"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          {r.client}
                        </Typography>
                        <Chip
                          label={`Tasks: ${r.taskCount}`}
                          size="small"
                          color="primary"
                          sx={{ mt: 0.5 }}
                        />
                      </Card>
                    </Grid>
                  ))}
              </Grid>
            </CardContent>
          </Card>

          {/* GPS & Geo-fence */}
          <Card sx={{ borderRadius: 3 }} ref={gpsRef}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 1,
                }}
              >
                <LocationOnIcon />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  GPS & Geo-Fencing
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" sx={{ mb: 1 }}>
                Latitude: {location.lat}
                <br />
                Longitude: {location.lng}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                (Demo) Helper movement & entry to this Data Center is tracked
                via GPS and validated against geo-fence rules.
              </Typography>

              <Box
                sx={{
                  mt: 2,
                  height: 260,
                  borderRadius: 3,
                  overflow: "hidden",
                  border: "1px solid #E5E7EB",
                }}
              >
                <MapContainer
                  center={[location.lat, location.lng]}
                  zoom={14}
                  scrollWheelZoom
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[location.lat, location.lng]}>
                    <Popup>
                      {location.colo} / {location.hall}
                    </Popup>
                  </Marker>
                </MapContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Bottom note */}
      <Box sx={{ mt: 3, textAlign: "right" }}>
        <Button
          size="small"
          variant="outlined"
          disabled
          sx={{ textTransform: "none" }}
        >
          Auto-update tasks & routing when client location changes
          (FR-L5 – backend logic)
        </Button>
      </Box>
    </Box>
  );
}
