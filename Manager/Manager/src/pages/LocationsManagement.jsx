import React, { useState, useMemo } from "react";
import { Box } from "@mui/material";

import LocationList from "../components/location/LocationList";
import LocationDetail from "../components/location/LocationDetail";

/* ----------------------------------------------------
   MANAGER DEMO DATA (SUPERVISOR-CENTRIC)
---------------------------------------------------- */
const initialLocations = [
  {
    id: 1,
    dataCenter: "DC-01",
    colo: "COLO A", // internal only
    areaType: "Cell Area", // Cell Area | Common Area | Floor
    hall: "Hall 1",
    zone: "Zone 3",
    cellRange: "Cell 1 – 100",

    supervisor: {
      id: "SUP-001",
      name: "Supervisor A",
    },

    status: "Active",

    lat: 17.385,
    lng: 78.4867,

    /* TASKS LINKED TO LOCATION + SUPERVISOR */
    tasks: [
      {
        id: "TASK-101",
        title: "Daily Cleaning – Cell Area",
        priority: "High",
        status: "In Progress",
        assignedSupervisor: "Supervisor A",
        deadline: "2025-01-18",
      },
      {
        id: "TASK-102",
        title: "Rack Dusting",
        priority: "Medium",
        status: "Completed",
        assignedSupervisor: "Supervisor A",
      },
    ],

    /* INVENTORY LINKED TO LOCATION */
    inventory: {
      required: [
        { item: "Floor Cleaner", qty: 2 },
        { item: "Gloves", qty: 5 },
      ],
      available: true,
      pendingReturn: false,
    },
  },

  {
    id: 2,
    dataCenter: "DC-01",
    colo: "COLO B",
    areaType: "Common Area",
    hall: "Hall 2",
    zone: "Zone 1",
    cellRange: "Lobby + Corridor",

    supervisor: {
      id: "SUP-002",
      name: "Supervisor B",
    },

    status: "Busy",

    lat: 17.45,
    lng: 78.38,

    tasks: [
      {
        id: "TASK-201",
        title: "Common Area Inspection",
        priority: "Medium",
        status: "Pending",
        assignedSupervisor: "Supervisor B",
      },
    ],

    inventory: {
      required: [{ item: "Tool Kit", qty: 1 }],
      available: false,
      pendingReturn: true,
    },
  },
];

/* ----------------------------------------------------
   MAIN COMPONENT
---------------------------------------------------- */
export default function LocationManagement() {
  const [locations, setLocations] = useState(() => initialLocations);
  const [mode, setMode] = useState("list"); // list | detail
  const [selectedLocationId, setSelectedLocationId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  /* ----------------------------------------------------
     FILTERED LOCATIONS (SUPERVISOR-BASED)
  ---------------------------------------------------- */
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      const matchStatus =
        statusFilter === "All" || loc.status === statusFilter;

      const s = search.toLowerCase();
      const matchSearch =
        !s ||
        loc.supervisor.name.toLowerCase().includes(s) ||
        loc.areaType.toLowerCase().includes(s) ||
        loc.hall.toLowerCase().includes(s) ||
        loc.zone.toLowerCase().includes(s);

      return matchStatus && matchSearch;
    });
  }, [locations, statusFilter, search]);

  /* ----------------------------------------------------
     SELECTED LOCATION
  ---------------------------------------------------- */
  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedLocationId) || null,
    [locations, selectedLocationId]
  );

  /* ----------------------------------------------------
     HANDLERS
  ---------------------------------------------------- */
  const handleOpenDetails = (locationId) => {
    setSelectedLocationId(locationId);
    setMode("detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToList = () => {
    setMode("list");
    setSelectedLocationId(null);
  };

  const handleUpdateLocation = (updatedLocation) => {
    setLocations((prev) =>
      prev.map((loc) =>
        loc.id === updatedLocation.id ? updatedLocation : loc
      )
    );
  };

  const handleTaskClick = (task) => {
    console.log("Manager viewing task:", task);
    // later → navigate(`/manager/tasks/${task.id}`)
  };

  /* ----------------------------------------------------
     UI
  ---------------------------------------------------- */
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
            role="manager"
          />
        ) : selectedLocation ? (
          <LocationDetail
            location={selectedLocation}
            onBack={handleBackToList}
            onUpdateLocation={handleUpdateLocation}
            onTaskClick={handleTaskClick}
            role="manager"
          />
        ) : null}
      </Box>
    </Box>
  );
}
