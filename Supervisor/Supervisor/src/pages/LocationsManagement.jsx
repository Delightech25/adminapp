import React, { useState, useMemo } from "react";
import { Box } from "@mui/material";

import LocationList from "../components/location/LocationList";
import LocationDetail from "../components/location/LocationDetail";


// ----------------------------------------------------
// DEMO DATA (kept outside component, correct structure)
// ----------------------------------------------------
const initialLocations = [
  {
    id: 1,
    dataCenter: "DC-01",
    colo: "COLO A",
    hall: "Hall 1",
    zone: "Zone 3",
    rackStart: 1,
    rackEnd: 20,
    status: "Active",
    lat: 17.385,
    lng: 78.4867,
    movementNotification: true,
    clientHistory: [
      { date: "2025-11-02", client: "AWS", from: "Rack 5", to: "Rack 10" },
      {
        date: "2025-12-01",
        client: "NETMAGIC",
        from: "Rack 10",
        to: "Rack 15",
      },
    ],
    taskCount: 12,
    tasks: Array.from({ length: 5 }).map((_, i) => ({
      id: `TASK-10${i + 1}`,
      title: i % 2 === 0 ? "Daily Cleaning – Aisle" : "Rack Dusting",
      status: i % 3 === 0 ? "In Progress" : "Completed",
      priority: i % 2 === 0 ? "High" : "Medium",
      assignedTo: i % 2 === 0 ? "Ravi Kumar" : "Anita Sharma",
      gpsValid: true,
      rack: i + 1,
    })),
    racks: Array.from({ length: 20 }).map((_, i) => ({
      rackNumber: i + 1,
      status:
        i % 5 === 0
          ? "Maintenance"
          : i % 3 === 0
          ? "Busy"
          : "Active",
      client: i % 2 === 0 ? "Amazon" : "NetMagic",
      taskCount: Math.floor(Math.random() * 5),
    })),
    inventory: {
      required: [
        { item: "Floor Cleaner", qty: 2 },
        { item: "Gloves", qty: 4 },
        { item: "Dusting Cloth", qty: 5 },
      ],
      available: true,
      pendingReturn: false,
    },
  },
  {
    id: 2,
    dataCenter: "DC-01",
    colo: "COLO B",
    hall: "Hall 2",
    zone: "Zone 1",
    rackStart: 1,
    rackEnd: 15,
    status: "Busy",
    lat: 17.45,
    lng: 78.38,
    movementNotification: false,
    clientHistory: [],
    taskCount: 4,
    tasks: Array.from({ length: 3 }).map((_, i) => ({
      id: `TASK-20${i + 1}`,
      title: "Server Rack Inspection",
      status: i === 0 ? "Pending" : "Completed",
      priority: "Medium",
      assignedTo: "Manoj Singh",
      gpsValid: i !== 0,
      rack: i + 3,
    })),
    racks: Array.from({ length: 15 }).map((_, i) => ({
      rackNumber: i + 1,
      status: i % 2 === 0 ? "Active" : "Busy",
      client: "TCS",
      taskCount: Math.floor(Math.random() * 3),
    })),
    inventory: {
      required: [
        { item: "Tool Kit", qty: 1 },
        { item: "Air Blower", qty: 1 },
      ],
      available: false,
      pendingReturn: true,
    },
  },
];


// ----------------------------------------------------
// MAIN COMPONENT
// ----------------------------------------------------
export default function LocationManagement() {

  // FIX: Lazy initializer → avoids re-render warnings
  const [locations, setLocations] = useState(() => initialLocations);

  const [mode, setMode] = useState("list"); 
  const [selectedLocationId, setSelectedLocationId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [highlightSection, setHighlightSection] = useState(null); // "tasks" | "history" | "racks" | "gps"

  // ----------------------------------------------------
  // FILTERED LIST
  // ----------------------------------------------------
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      const matchStatus =
        statusFilter === "All" || loc.status === statusFilter;

      const s = search.toLowerCase();
      const matchSearch =
        !s ||
        loc.colo.toLowerCase().includes(s) ||
        loc.hall.toLowerCase().includes(s) ||
        loc.zone.toLowerCase().includes(s) ||
        loc.dataCenter.toLowerCase().includes(s);

      return matchStatus && matchSearch;
    });
  }, [locations, statusFilter, search]);

  // ----------------------------------------------------
  // SELECTED LOCATION
  // ----------------------------------------------------
  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedLocationId) || null,
    [locations, selectedLocationId]
  );

  // ----------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------
  const handleOpenDetails = (locId, section = null) => {
    setSelectedLocationId(locId);
    setMode("detail");
    setHighlightSection(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToList = () => {
    setMode("list");
    setSelectedLocationId(null);
    setHighlightSection(null);
  };

  const handleUpdateLocation = (updatedLocation) => {
    setLocations((prev) =>
      prev.map((loc) => (loc.id === updatedLocation.id ? updatedLocation : loc))
    );
  };

  // ----------------------------------------------------
  // UI RENDER
  // ----------------------------------------------------
  return (
    <Box sx={{ p: 3, bgcolor: "#e5edf9", minHeight: "100vh" }}>
      <Box
        sx={{
          maxWidth: "1240px",
          mx: "auto",
          p: 3,
          background: "white",
          borderRadius: 4,
          boxShadow: "0 18px 45px rgba(15,23,42,0.12)",
        }}
      >
        {mode === "list" ? (
          <LocationList
            locations={filteredLocations}
            totalCount={locations.length}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            search={search}
            onSearchChange={setSearch}
            onOpenDetails={handleOpenDetails}
          />
        ) : selectedLocation ? (
          <LocationDetail
            location={selectedLocation}
            onBack={handleBackToList}
            onUpdateLocation={handleUpdateLocation}
            highlightSection={highlightSection}
          />
        ) : null}
      </Box>
    </Box>
  );
}
            