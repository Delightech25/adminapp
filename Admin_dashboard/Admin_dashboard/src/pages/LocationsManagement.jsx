import React, { useState, useMemo, useEffect } from "react";
import api from "../api/api";

import { Box } from "@mui/material";

import LocationList from "../components/location/LocationList";
import LocationDetail from "../components/location/LocationDetail";
import TaskDetailModal from "../components/location/TaskDetailModal";

// ----------------------------------------------------
// MAIN COMPONENT
// ----------------------------------------------------
export default function LocationManagement() {

  const [mode, setMode] = useState("list"); // "list" | "detail"
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [highlightSection, setHighlightSection] = useState(null);

  const [selectedTask, setSelectedTask] = useState(null);

  // ----------------------------------------------------
  // FILTERED LIST
  // ----------------------------------------------------
// ----------------------------------------------------
// FILTERED LIST (MUST BE ABOVE UI RENDER)
// ----------------------------------------------------
const filteredLocations = useMemo(() => {
  return locations.filter((loc) => {
    const matchStatus =
      statusFilter === "All" || loc.status === statusFilter;

    const s = search.toLowerCase();
    const matchSearch =
      !s ||
      (loc.colo && loc.colo.toLowerCase().includes(s)) ||
      (loc.hall && loc.hall.toLowerCase().includes(s)) ||
      (loc.zone && loc.zone.toLowerCase().includes(s)) ||
      (loc.dataCenter && loc.dataCenter.toLowerCase().includes(s));

    return matchStatus && matchSearch;
  });
}, [locations, statusFilter, search]);


  // ----------------------------------------------------
  // FETCH LOCATIONS
  // ----------------------------------------------------
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await api.get("/api/locations");
        setLocations(res.data);
      } catch (err) {
        console.error("Failed to load locations", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  // ----------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------
  const handleOpenDetails = async (locId, section = null) => {
    try {
      const res = await api.get(`/api/locations/${locId}`);
      setSelectedLocation(res.data);
      setMode("detail");
      setHighlightSection(section);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Failed to load location detail", err);
    }
  };

  const handleBackToList = () => {
    setMode("list");
    setSelectedLocation(null);
    setHighlightSection(null);
  };
  const handleTaskClick = (task) => {
  setSelectedTask(task);
};


  const handleUpdateLocation = (updatedLocation) => {
    setLocations((prev) =>
      prev.map((loc) =>
        loc.id === updatedLocation.id ? updatedLocation : loc
      )
    );
  };

  const refreshLocations = async () => {
  setLoading(true);
  try {
    const res = await api.get("/api/locations");
    setLocations(res.data);
  } catch (err) {
    console.error("Refresh failed", err);
  } finally {
    setLoading(false);
  }
};


// ----------------------------------------------------
// UI GUARDS
// ----------------------------------------------------
if (loading) {
  return <Box sx={{ p: 3 }}>Loading locations...</Box>;
}

if (!loading && locations.length === 0) {
  return <Box sx={{ p: 3 }}>No locations found.</Box>;
}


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
      {mode === "list" && (
       <LocationList
  locations={filteredLocations}
  totalCount={locations.length}
  statusFilter={statusFilter}
  onStatusFilterChange={setStatusFilter}
  search={search}
  onSearchChange={setSearch}
  onOpenDetails={handleOpenDetails}
  onRefresh={refreshLocations}
/>

      )}

      {mode === "detail" && selectedLocation && (
        <LocationDetail
  location={selectedLocation}
  onBack={handleBackToList}
  onUpdateLocation={handleUpdateLocation}
  highlightSection={highlightSection}
  onTaskClick={handleTaskClick}
/>


      )}
    </Box>
    <TaskDetailModal
  task={selectedTask}
  onClose={() => setSelectedTask(null)}
/>

  </Box>
);
}

            