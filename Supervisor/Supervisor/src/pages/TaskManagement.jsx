// SupervisorTaskManagement.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  Box,
  Card,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  Select,
  InputLabel,
  FormControl,
  Stack,
  Divider,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CloseIcon from "@mui/icons-material/Close";

// Haversine distance in meters
function distanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const supervisorInfo = {
  name: "Supervisor",
  colo: "COLO A",
};
/**
 * Supervisor context (replace with logged-in user)
 * Supervisor will only see tasks for this COLO and may only assign helpers
 * that belong to their team.
 */
// const supervisorInfo = {
//   name: "Anita Sharma",
//   colo: "COLO B",
// };

// /** Sample inventory — in production, fetch from Inventory API. */
// const sampleInventory = [
//   { id: "I-1", name: "Floor Cleaner 5L", qty: 12 },
//   { id: "I-2", name: "Gloves (pair)", qty: 30 },
//   { id: "I-3", name: "Mop Stick", qty: 8 },
//   { id: "I-4", name: "Trash Bags (Large)", qty: 20 },
// ];

// /** Sample helpers with supervisor association */
// const sampleHelpers = [
//   { name: "Ravi Kumar", supervisor: "Anita Sharma" },
//   { name: "Suresh Das", supervisor: "Anita Sharma" },
//   { name: "Manoj Singh", supervisor: "Other Supervisor" }, // not in Anita's team
// ];

// /** Sample tasks spanning COLOs — supervisors only see tasks in their COLO */
// const initialTasks = [
//   {
//     id: "TASK-300",
//     title: "Server Room Dusting",
//     requiredItems: [{ itemId: "I-2", name: "Gloves (pair)", qty: 1 }],
//     assignedTo: [],
//     colo: "COLO B",
//     hall: "Hall 2",
//     zone: "Zone 1",
//     priority: "High",
//     status: "Created",
//     dueDate: "2025-12-20",
//     recurring: "Weekly",
//     checklist: ["Power down rack fans", "Dust panels", "Wipe connectors"],
//     gpsLocation: { lat: "17.4270", lng: "78.4410" },
//     history: [{ when: new Date().toISOString(), action: "Created", by: "System" }],
//   },
//   {
//     id: "TASK-301",
//     title: "Lobby Cleaning",
//     requiredItems: [{ itemId: "I-1", name: "Floor Cleaner 5L", qty: 0.5 }],
//     assignedTo: [
//       {
//         name: "Manoj Singh",
//         status: "Assigned",
//         outstandingInventory: [
//           { itemId: "I-3", name: "Mop Stick", qty: 1, issuedOn: "2025-12-09", returned: false },
//         ],
//         lastKnownLocation: null,
//       },
//     ],
//     colo: "COLO A",
//     hall: "Hall 1",
//     zone: "",
//     priority: "Medium",
//     status: "Assigned",
//     dueDate: "2025-12-18",
//     recurring: "Daily",
//     checklist: ["Sweep", "Mop", "Empty bins"],
//     gpsLocation: null,
//     history: [{ when: new Date().toISOString(), action: "Created", by: "System" }],
//   },
// ];

export default function SupervisorTaskManagement() {
  // State
  const [tasks, setTasks] = useState([]);
  const [inventory, setInventory] = useState([]);

  // Supervisor-only: filter tasks by supervisorInfo.colo
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [assignHelperName, setAssignHelperName] = useState("");
  const [newTask, setNewTask] = useState({
    title: "",
    requiredItems: [],
    gpsLocation: { lat: "", lng: "" },
    colo: supervisorInfo.colo,
    hall: "",
    zone: "",
    priority: "Medium",
    dueDate: "",
    recurring: "None",
    checklist: [],
  });
  const [editOpen, setEditOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);


// const [inventory, setInventory] = useState(sampleInventory);

  // Inventory lookup
  const inventoryIndex = useMemo(() => {
    const m = new Map();
    inventory.forEach((it) => m.set(it.id, it.qty));
    return m;
  }, [inventory]);

  // Helpers available to this supervisor
const [workers, setWorkers] = useState([]);
const teamHelpers = workers;
  // Tasks visible to this supervisor: only tasks in their COLO
  const visibleTasks = tasks.filter((t) => t.colo === supervisorInfo.colo && (
    !search ||
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.id.toLowerCase().includes(search.toLowerCase())
  ));

  // Utility: push history
  const pushHistory = (task, action, by = supervisorInfo.name) => {
    const entry = { when: new Date().toISOString(), action, by };
    return { ...task, history: [...(task.history || []), entry] };
  };

  // ---------- Assignment checks (FR-T3 & FR-T4) ----------
  const canAssignToHelper = (task, helperName) => {
    // FR-T4: Check outstanding inventory for helper across visible tasks (or across all tasks)
    const outstanding = tasks
      .flatMap((t) => (t.assignedTo || []).map((w) => ({ ...w, taskId: t.id })))
      .filter((w) => w.name === helperName)
      .flatMap((w) => w.outstandingInventory || [])
      .filter((oi) => !oi.returned);

    if (outstanding.length > 0) {
      const item = outstanding[0];
      return { ok: false, reason: `Helper ${helperName} has outstanding inventory: ${item.name} (qty ${item.qty}) issued on ${item.issuedOn}. Return it before assigning.` };
    }

    // FR-T3: Check required items availability in inventory
    for (const req of task.requiredItems || []) {
      const avail = inventoryIndex.get(req.itemId) || 0;
      if (avail < req.qty) {
        return { ok: false, reason: `Insufficient stock for '${req.name}' (need ${req.qty}, available ${avail}).` };
      }
    }

    // All good
    return { ok: true };
  };

  // ---------- Assign helper (reserves inventory & marks outstanding) ----------
const handleAssign = async (taskId) => {
  if (!assignHelperName) return;

  const helperName = assignHelperName.trim();
  if (!helperName) return;

  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;

  const check = canAssignToHelper(task, helperName);
  if (!check.ok) {
    alert(check.reason);
    return;
  }

  try {
    await axios.post("/api/tasks/assign-workers", {
      task_id: taskId,
      worker_ids: [helperName],
    });

    // (you can paste your inventory logic HERE if needed)

  } catch (err) {
    console.error(err);
  }
};

  //   const helperName = assignHelperName.trim();
  //   if (!helperName) return;
  //   const task = tasks.find((t) => t.id === taskId);
  //   if (!task) return;

  //   // validation
  //   const check = canAssignToHelper(task, helperName);
  //   if (!check.ok) {
  //     alert(check.reason);
  //     return;
  //   }

  //   // decrement inventory (reserve)
  //   const invUpdated = inventory.map((it) => {
  //     const req = (task.requiredItems || []).find((r) => r.itemId === it.id);
  //     if (!req) return it;
  //     return { ...it, qty: Math.max(0, it.qty - req.qty) };
  //   });

  //   // add worker to task.assignedTo
  //   const outstanding = (task.requiredItems || []).map((r) => ({
  //     itemId: r.itemId,
  //     name: r.name,
  //     qty: r.qty,
  //     issuedOn: new Date().toISOString(),
  //     returned: false,
  //   }));

  //   const updatedTasks = tasks.map((t) => {
  //     if (t.id !== taskId) return t;
  //     const newWorker = {
  //       name: helperName,
  //       status: "Assigned",
  //       outstandingInventory: outstanding,
  //       lastKnownLocation: null,
  //     };
  //     const newStatus = t.status === "Created" ? "Assigned" : t.status;
  //     return pushHistory({ ...t, assignedTo: [...(t.assignedTo || []), newWorker], status: newStatus }, `Assigned to ${helperName}`);
  //   });

  //   setInventory(invUpdated);
  //   setTasks(updatedTasks);
  //   setAssignOpen(false);
  //   setAssignHelperName("");
  // };

  // ---------- Mark inventory returned by a worker (FR-T4 handling) ----------
  // Also restocks inventory quantities (simple approach)
  const markInventoryReturned = (taskId, workerName) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const worker = task.assignedTo.find((w) => w.name === workerName);
    if (!worker) return;

    // mark returned in tasks
    const updatedTasks = tasks.map((t) => {
      if (t.id !== taskId) return t;
      return {
        ...t,
        assignedTo: t.assignedTo.map((w) => {
          if (w.name !== workerName) return w;
          const returned = (w.outstandingInventory || []).map((oi) => ({ ...oi, returned: true, returnedOn: new Date().toISOString() }));
          return { ...w, outstandingInventory: returned };
        }),
        history: [...(t.history || []), { when: new Date().toISOString(), action: `Inventory returned by ${workerName}`, by: supervisorInfo.name }],
      };
    });

    // restock inventory (add back quantities)
    worker.outstandingInventory?.forEach((oi) => {
      setInventory((inv) => inv.map((it) => (it.id === oi.itemId ? { ...it, qty: it.qty + oi.qty } : it)));
    });

    setTasks(updatedTasks);
  };

  // ---------- Workflow transitions (FR-T2) ----------
  const changeTaskStatus = (taskId, newStatus) => {
    const updated = tasks.map((t) => {
      if (t.id !== taskId) return t;
      const t2 = pushHistory({ ...t, status: newStatus }, `Status -> ${newStatus}`, supervisorInfo.name);
      return t2;
    });
    setTasks(updated);
  };

  // ---------- Verify GPS (FR-T5) ----------
  const verifyGpsForWorker = (task, worker) => {
    if (!task.gpsLocation || !task.gpsLocation.lat || !task.gpsLocation.lng) {
      return { ok: false, message: "Task has no GPS" };
    }
    if (!worker.lastKnownLocation) {
      return { ok: false, message: "Worker has no reported GPS" };
    }
    const d = distanceMeters(parseFloat(task.gpsLocation.lat), parseFloat(task.gpsLocation.lng), parseFloat(worker.lastKnownLocation.lat), parseFloat(worker.lastKnownLocation.lng));
    const tol = 50; // meters
    return { ok: d <= tol, distanceMeters: Math.round(d), message: d <= tol ? "OK" : `Worker is ${Math.round(d)}m away (tol ${tol}m)` };
  };

  // ---------- Create Task ----------
  const handleCreateTask = () => {
    const id = "TASK-" + Math.floor(Math.random() * 9000 + 100);
    const obj = { ...newTask, id, status: "Created", assignedTo: [], history: [{ when: new Date().toISOString(), action: "Created", by: supervisorInfo.name }] };
    setTasks((s) => [obj, ...s]);
    setCreateOpen(false);
    setNewTask({
      title: "",
      requiredItems: [],
      gpsLocation: { lat: "", lng: "" },
      colo: supervisorInfo.colo,
      hall: "",
      zone: "",
      priority: "Medium",
      dueDate: "",
      recurring: "None",
      checklist: [],
    });
  };

  // ---------- Simple UI helpers ----------
  const priorityColor = (p) => (p === "High" ? "error" : p === "Medium" ? "warning" : "default");
  const statusColor = (s) => (s === "Completed" ? "success" : s === "In Progress" ? "info" : s === "Verified" ? "primary" : "default");



  useEffect(() => {
  axios.get("/api/users/workers")
    .then(res => setWorkers(res.data))
    .catch(err => console.error(err));
}, []);

useEffect(() => {
  axios.get("/api/tasks")
    .then(res => setTasks(res.data.data))
    .catch(err => console.error(err));
}, []);
useEffect(() => {
  setInventory([
    { id: "I-1", name: "Gloves", qty: 10 },
    { id: "I-2", name: "Mop", qty: 5 },
  ]);
}, []);

// ✅ NO extra brace here


  return (
    <Box sx={{ background: "#f7f9ff", minHeight: "100vh", p: 3 }}>
      <Box sx={{ background: "white", p: 3, borderRadius: 2, maxWidth: 1200, mx: "auto" }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
          Supervisor Task Management — {supervisorInfo.colo}
        </Typography>

        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          <Button variant="contained" startIcon={<AddCircleIcon />} onClick={() => setCreateOpen(true)}>Create Task</Button>
          <Chip label={`Team Helpers: ${teamHelpers.length}`} />
          <Chip label={`Inventory Items: ${inventory.length}`} />
        </Stack>

        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={6}><TextField fullWidth size="small" label="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} /></Grid>
        </Grid>

        {/* Tasks table (only this COLO) */}
        <Card sx={{ p: 2 }}>
          <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
            <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
              <Box component="tr">
                {["ID", "Title", "Required Items", "Workers", "Location", "Priority", "Status", "Due", "Actions"].map((h) => (
                  <Box component="th" key={h} sx={{ p: 1.2, fontWeight: 700, textAlign: "left" }}>{h}</Box>
                ))}
              </Box>
            </Box>

            <Box component="tbody">
              {visibleTasks.map((task) => (
                <Box component="tr" key={task.id} sx={{ borderBottom: "1px solid #eee", "&:hover": { bgcolor: "#fbfcff" } }}>
                  <Box component="td" sx={{ p: 1.2 }}>{task.id}</Box>
                  <Box component="td" sx={{ p: 1.2 }}>{task.title}</Box>
                  <Box component="td" sx={{ p: 1.2 }}>
                    {(task.requiredItems || []).map((r, i) => <Chip key={i} label={`${r.name}×${r.qty}`} size="small" sx={{ mr: 0.5, mb: 0.5 }} />) || <Typography variant="body2">—</Typography>}
                  </Box>
                  <Box component="td" sx={{ p: 1.2 }}>
                    {(task.assignedTo || []).map((w, i) => <Chip key={i} label={`${w.name} (${w.status})`} size="small" sx={{ mr: 0.5, mb: 0.5 }} />)}
                    <Box sx={{ mt: 0.5 }}><Chip label={`${(task.assignedTo || []).length} workers`} size="small" /></Box>
                  </Box>
                  <Box component="td" sx={{ p: 1.2 }}><Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><LocationOnIcon fontSize="small" /><Typography variant="body2">{[task.colo, task.hall, task.zone].filter(Boolean).join(" / ") || "-"}</Typography></Box></Box>
                  <Box component="td" sx={{ p: 1.2 }}><Chip label={task.priority} color={priorityColor(task.priority)} size="small" /></Box>
                  <Box component="td" sx={{ p: 1.2 }}><Chip label={task.status} color={statusColor(task.status)} size="small" /></Box>
                  <Box component="td" sx={{ p: 1.2 }}>{task.dueDate || "-"}</Box>
                  <Box component="td" sx={{ p: 1.2, display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <IconButton onClick={() => { setSelectedTask(task); setViewOpen(true); }}><VisibilityIcon /></IconButton>
                    <IconButton onClick={() => { setEditTask(task); setEditOpen(true); }}><EditIcon /></IconButton>
                    <IconButton onClick={() => { setAssignOpen(true); setSelectedTask(task); }}><AssignmentIndIcon /></IconButton>

                    {/* workflow quick actions */}
                    {task.status === "Assigned" && <Button size="small" variant="outlined" onClick={() => changeTaskStatus(task.id, "In Progress")}>Start</Button>}
                    {task.status === "In Progress" && <Button size="small" variant="contained" onClick={() => changeTaskStatus(task.id, "Completed")}>Mark Completed</Button>}
                    {task.status === "Completed" && <Button size="small" variant="contained" color="info" onClick={() => changeTaskStatus(task.id, "Verified")}>Verify</Button>}
                    {task.status === "Verified" && <Button size="small" variant="contained" color="success" onClick={() => { if (task.status === "Verified") changeTaskStatus(task.id, "Closed"); }}>Close</Button>}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Card>
      </Box>

      {/* Create Task Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Create Task (COLO: {supervisorInfo.colo})</DialogTitle>
        <DialogContent dividers>
          <TextField fullWidth label="Title" sx={{ mb: 2 }} value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
          <Typography sx={{ fontWeight: 600 }}>Required Inventory</Typography>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Item</InputLabel>
                <Select value={newTask._selItem || ""} label="Item" onChange={(e) => setNewTask({ ...newTask, _selItem: e.target.value })}>
                  {inventory.map((it) => <MenuItem key={it.id} value={it.id}>
  {it.name}
</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={4} md={4}><TextField type="number" label="Qty" fullWidth size="small" value={newTask._selQty || ""} onChange={(e) => setNewTask({ ...newTask, _selQty: e.target.value })} /></Grid>
            <Grid item xs={2} md={2} sx={{ display: "flex", alignItems: "center" }}><Button onClick={() => {
              if (!newTask._selItem || !newTask._selQty) return;
              const it = inventory.find((i) => i.id === newTask._selItem);
              const arr = newTask.requiredItems || [];
              const idx = arr.findIndex(a => a.itemId === it.id);
              if (idx >= 0) arr[idx].qty = Number(arr[idx].qty) + Number(newTask._selQty);
              else arr.push({ itemId: it.id, name: it.name, qty: Number(newTask._selQty) });
              setNewTask({ ...newTask, requiredItems: arr, _selItem: "", _selQty: "" });
            }}>Add</Button></Grid>
          </Grid>
          <Box sx={{ mb: 2 }}>{(newTask.requiredItems || []).map((r, i) => <Chip key={i} label={`${r.name}×${r.qty}`} onDelete={() => setNewTask({ ...newTask, requiredItems: newTask.requiredItems.filter((_, idx) => idx !== i) })} sx={{ mr: 0.5 }} />)}</Box>

          <Grid container spacing={2}>
            <Grid item xs={12} md={4}><TextField fullWidth label="Hall" value={newTask.hall} onChange={(e) => setNewTask({ ...newTask, hall: e.target.value })} /></Grid>
            <Grid item xs={12} md={4}><TextField fullWidth label="Zone" value={newTask.zone} onChange={(e) => setNewTask({ ...newTask, zone: e.target.value })} /></Grid>
            <Grid item xs={12} md={4}><TextField fullWidth type="date" label="Due Date" InputLabelProps={{ shrink: true }} value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} /></Grid>
          </Grid>

          <Typography sx={{ mt: 2, fontWeight: 600 }}>GPS (optional)</Typography>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={6}><TextField fullWidth label="Latitude" value={newTask.gpsLocation.lat} onChange={(e) => setNewTask({ ...newTask, gpsLocation: { ...newTask.gpsLocation, lat: e.target.value } })} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Longitude" value={newTask.gpsLocation.lng} onChange={(e) => setNewTask({ ...newTask, gpsLocation: { ...newTask.gpsLocation, lng: e.target.value } })} /></Grid>
          </Grid>

          <Typography sx={{ mt: 2, fontWeight: 600 }}>Checklist</Typography>
          <TextField fullWidth label="Add checklist item and press Enter" onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const v = (e.target.value || "").trim();
              if (!v) return;
              setNewTask({ ...newTask, checklist: [...(newTask.checklist || []), v] });
              e.target.value = "";
            }
          }} />
          <List dense>{(newTask.checklist || []).map((c, i) => <ListItem key={i}><ListItemText primary={`• ${c}`} /><IconButton size="small" onClick={() => setNewTask({ ...newTask, checklist: newTask.checklist.filter((_, idx) => idx !== i) })}><CloseIcon fontSize="small" /></IconButton></ListItem>)}</List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateTask}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* Assign Dialog (only helpers from this supervisor's team) */}
      <Dialog open={assignOpen} onClose={() => { setAssignOpen(false); setAssignHelperName(""); setSelectedTask(null); }} fullWidth maxWidth="sm">
        <DialogTitle>Assign Helper (Team)</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 1 }}><b>Task:</b> {selectedTask?.title}</Typography>
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Helper</InputLabel>
            <Select value={assignHelperName} label="Helper" onChange={(e) => setAssignHelperName(e.target.value)}>
{teamHelpers.map((h) => (
  <MenuItem key={h.emp_id} value={h.emp_id}>
    {h.username}
  </MenuItem>
))}            </Select>
          </FormControl>

          <Typography variant="body2" color="text.secondary">System will validate required inventory and outstanding returns before assigning.</Typography>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2">Required Items</Typography>
          {(selectedTask?.requiredItems || []).length ? selectedTask.requiredItems.map((r, i) => <Chip key={i} label={`${r.name}×${r.qty}`} sx={{ mr: 0.5 }} />) : <Typography variant="body2">No required items.</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setAssignOpen(false); setAssignHelperName(""); setSelectedTask(null); }}>Cancel</Button>
          <Button variant="contained" onClick={() => handleAssign(selectedTask?.id)} disabled={!assignHelperName || !selectedTask}>Assign</Button>
        </DialogActions>
      </Dialog>
      {/* View Dialog: monitor, inventory status, GPS verification */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Task Details & Workflow</DialogTitle>
        <DialogContent dividers>
          {selectedTask && (
            <>
              <Typography><b>ID:</b> {selectedTask.id}</Typography>
              <Typography><b>Title:</b> {selectedTask.title}</Typography>
              <Typography sx={{ mt: 1 }}><b>Location:</b> {[selectedTask.colo, selectedTask.hall, selectedTask.zone].filter(Boolean).join(" / ")}</Typography>
              <Typography><b>Priority:</b> {selectedTask.priority}</Typography>
              <Typography><b>Status:</b> {selectedTask.status}</Typography>
              <Typography><b>Due:</b> {selectedTask.dueDate}</Typography>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Required Inventory</Typography>
              {(selectedTask.requiredItems || []).length ? selectedTask.requiredItems.map((r, i) => <Chip key={i} label={`${r.name}×${r.qty}`} sx={{ mr: 0.5 }} />) : <Typography variant="body2">—</Typography>}

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Assigned Workers</Typography>
              <List dense>
                {(selectedTask.assignedTo || []).length ? selectedTask.assignedTo.map((w, i) => (
                  <ListItem key={i} secondaryAction={
                    <Stack direction="row" spacing={1}>
                      {/* Set worker states */}
                      {w.status === "Assigned" && <Button size="small" onClick={() => {
                        setTasks(ts => ts.map(t => t.id === selectedTask.id ? pushHistory({ ...t, assignedTo: t.assignedTo.map(ww => ww.name === w.name ? { ...ww, status: "In Progress" } : ww) }, `Worker ${w.name} In Progress`) : t));
                      }}>Set In Progress</Button>}
                      {w.status === "In Progress" && <Button size="small" onClick={() => {
                        setTasks(ts => ts.map(t => t.id === selectedTask.id ? pushHistory({ ...t, assignedTo: t.assignedTo.map(ww => ww.name === w.name ? { ...ww, status: "Completed" } : ww) }, `Worker ${w.name} Completed`) : t));
                      }}>Mark Completed</Button>}
                      {/* Inventory return */}
                      {(w.outstandingInventory || []).some(o => !o.returned) && <Button size="small" onClick={() => markInventoryReturned(selectedTask.id, w.name)}>Mark Inventory Returned</Button>}
                    </Stack>
                  }>
                    <ListItemText primary={`${w.name} — ${w.status}`} secondary={`Outstanding: ${(w.outstandingInventory || []).filter(o => !o.returned).map(o => `${o.name}×${o.qty}`).join(", ") || "none"}`} />
                  </ListItem>
                )) : <ListItem><ListItemText primary="No workers assigned." /></ListItem>}
              </List>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Checklist</Typography>
              <List dense>{(selectedTask.checklist || []).map((c, i) => <ListItem key={i}><ListItemText primary={`• ${c}`} /></ListItem>)}</List>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Workflow History</Typography>
              <List dense>{(selectedTask.history || []).map((h, i) => <ListItem key={i}><ListItemText primary={`${new Date(h.when).toLocaleString()} — ${h.action} (${h.by})`} /></ListItem>)}</List>

              <Divider sx={{ my: 2 }} />

              <Typography sx={{ fontWeight: 600 }}>Verification (GPS)</Typography>
              <Typography variant="body2" color="text.secondary">Assigned GPS: {selectedTask.gpsLocation ? `${selectedTask.gpsLocation.lat}, ${selectedTask.gpsLocation.lng}` : "—"}</Typography>

              {(selectedTask.assignedTo || []).map((w, idx) => {
                const loc = w.lastKnownLocation;
                const res = loc ? verifyGpsForWorker(selectedTask, w) : null;
                return (
                  <Box key={idx} sx={{ mt: 1 }}>
                    <Typography variant="body2"><b>{w.name}</b> reported: {loc ? `${loc.lat}, ${loc.lng}` : "No GPS"}</Typography>
                    {res && <Typography variant="body2" color={res.ok ? "success.main" : "error.main"}>{res.ok ? `Within ${res.distanceMeters}m` : res.message}</Typography>}
                  </Box>
                );
              })}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>Close</Button>
          {/* Supervisor workflow controls */}
          {selectedTask && selectedTask.status === "Created" && <Button variant="contained" onClick={() => changeTaskStatus(selectedTask.id, "Assigned")}>Set Assigned</Button>}
          {selectedTask && selectedTask.status === "Completed" && <Button variant="contained" color="info" onClick={() => changeTaskStatus(selectedTask.id, "Verified")}>Verify</Button>}
          {selectedTask && selectedTask.status === "Verified" && <Button variant="contained" color="success" onClick={() => changeTaskStatus(selectedTask.id, "Closed")}>Close</Button>}
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Edit Task</DialogTitle>
        <DialogContent dividers>
          {editTask && (
            <>
              <TextField fullWidth label="Title" sx={{ mb: 2 }} value={editTask.title} onChange={(e) => setEditTask({ ...editTask, title: e.target.value })} />
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}><TextField fullWidth label="Hall" value={editTask.hall || ""} onChange={(e) => setEditTask({ ...editTask, hall: e.target.value })} /></Grid>
                <Grid item xs={12} md={4}><TextField fullWidth label="Zone" value={editTask.zone || ""} onChange={(e) => setEditTask({ ...editTask, zone: e.target.value })} /></Grid>
                <Grid item xs={12} md={4}><TextField fullWidth type="date" label="Due Date" InputLabelProps={{ shrink: true }} value={editTask.dueDate || ""} onChange={(e) => setEditTask({ ...editTask, dueDate: e.target.value })} /></Grid>
              </Grid>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>GPS</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}><TextField fullWidth label="Latitude" value={editTask.gpsLocation?.lat || ""} onChange={(e) => setEditTask({ ...editTask, gpsLocation: { ...(editTask.gpsLocation || {}), lat: e.target.value } })} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="Longitude" value={editTask.gpsLocation?.lng || ""} onChange={(e) => setEditTask({ ...editTask, gpsLocation: { ...(editTask.gpsLocation || {}), lng: e.target.value } })} /></Grid>
              </Grid>

              <Typography sx={{ mt: 2, fontWeight: 600 }}>Checklist</Typography>
              <TextField fullWidth label="Add checklist item and press Enter" onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const v = (e.target.value || "").trim();
                  if (!v) return;
                  setEditTask({ ...editTask, checklist: [...(editTask.checklist || []), v] });
                  e.target.value = "";
                }
              }} />
              <List dense>{(editTask.checklist || []).map((c, i) => <ListItem key={i}><ListItemText primary={`• ${c}`} /><IconButton size="small" onClick={() => setEditTask({ ...editTask, checklist: editTask.checklist.filter((_, idx) => idx !== i) })}><CloseIcon fontSize="small" /></IconButton></ListItem>)}</List>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => {
            setTasks(ts => ts.map(t => t.id === editTask.id ? pushHistory(editTask, "Edited", supervisorInfo.name) : t));
            setEditOpen(false);
            setEditTask(null);
          }}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
