// -------------------------------------------
// INVENTORY MANAGEMENT – ADVANCED UI VERSION
// -------------------------------------------

import React, { useState, useMemo, useEffect} from "react";
import api from "../api/api"; // ✅ correct api import

import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";

// ---------------------
// Status Chip Color
// ---------------------
function statusColor(status) {
  if (status === "OK") return "success";
  if (status === "Low Stock") return "warning";
  if (status === "Out of Stock") return "error";
  return "default";
}

export default function InventoryManagement() {
  // ---------------------
  // STATE
  // ---------------------
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [dialogView, setDialogView] = useState(false);
  const [dialogEdit, setDialogEdit] = useState(false);
  const [dialogAdd, setDialogAdd] = useState(false);
  const [dialogIssue, setDialogIssue] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);
  const [editItem, setEditItem] = useState({});
  const [newItem, setNewItem] = useState({});
  const [issueQty, setIssueQty] = useState("");

  const categories = ["Cleaning Liquid", "Consumables", "Safety", "Equipment"];
  const colos = ["COLO A", "COLO B", "COLO C"];

  // ---------------------
  // FETCH INVENTORY FROM BACKEND
  // ---------------------
  useEffect(() => {
    api
      .get("/api/inventory")
      .then((res) => {
        const mapped = res.data.data.map((row) => {
          const status =
            row.current_stock === 0
              ? "Out of Stock"
              : row.current_stock <= row.min_stock_level
              ? "Low Stock"
              : "OK";

          return {
            id: row.inventory_id,
            name: row.item_name,
            category: "General", // temporary mapping
            quantity: row.current_stock,
            minStock: row.min_stock_level,
            colo: `Location ${row.location_id}`,
            status,
            lastUpdated: new Date().toISOString().slice(0, 10),
          };
        });

        setInventory(mapped);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Inventory API error:", err);
        setLoading(false);
      });
  }, []);

  // ---------------------
  // SEARCH FILTER (SAFE)
  // ---------------------
  const filtered = useMemo(() => {
    const s = search.toLowerCase();

    return Array.isArray(inventory)
      ? inventory.filter(
          (i) =>
            i.name?.toLowerCase().includes(s) ||
            i.category?.toLowerCase().includes(s) ||
            i.colo?.toLowerCase().includes(s)
        )
      : [];
  }, [search, inventory]);

  // ---------------------
  // HANDLE ADD ITEM (UI ONLY)
  // ---------------------
  const handleAdd = () => {
  api
    .post("/api/inventory", {
      item_name: newItem.name,
      current_stock: newItem.quantity,
      min_stock_level: newItem.minStock,
      location_id: 1, // use valid location_id
    })
    .then((res) => {
      const row = res.data.data;

      const status =
        row.current_stock === 0
          ? "Out of Stock"
          : row.current_stock <= row.min_stock_level
          ? "Low Stock"
          : "OK";

      setInventory([
        ...inventory,
        {
          id: row.inventory_id,
          name: row.item_name,
          category: "General",
          quantity: row.current_stock,
          minStock: row.min_stock_level,
          colo: `Location ${row.location_id}`,
          status,
          lastUpdated: new Date().toISOString().slice(0, 10),
        },
      ]);

      setDialogAdd(false);
      setNewItem({});
    });
};


  // ---------------------
  // HANDLE EDIT ITEM (UI ONLY)
  // ---------------------
 const handleSaveEdit = () => {
  api
    .put(`/api/inventory/${editItem.id}`, {
      item_name: editItem.name,
      current_stock: editItem.quantity,
      min_stock_level: editItem.minStock,
    })
    .then((res) => {
      const row = res.data.data;

      const status =
        row.current_stock === 0
          ? "Out of Stock"
          : row.current_stock <= row.min_stock_level
          ? "Low Stock"
          : "OK";

      setInventory(
        inventory.map((i) =>
          i.id === editItem.id
            ? {
                ...i,
                name: row.item_name,
                quantity: row.current_stock,
                minStock: row.min_stock_level,
                status,
              }
            : i
        )
      );

      setDialogEdit(false);
    });
};


  // ---------------------
  // HANDLE ISSUE ITEM (UI ONLY)
  // ---------------------
 const handleIssue = () => {
  api
    .put(`/api/inventory/${selectedItem.id}/issue`, {
      issueQty: Number(issueQty),
    })
    .then((res) => {
      const row = res.data.data;

      const status =
        row.current_stock === 0
          ? "Out of Stock"
          : row.current_stock <= row.min_stock_level
          ? "Low Stock"
          : "OK";

      setInventory(
        inventory.map((i) =>
          i.id === selectedItem.id
            ? {
                ...i,
                quantity: row.current_stock,
                status,
                lastUpdated: new Date().toISOString().slice(0, 10),
              }
            : i
        )
      );

      setDialogIssue(false);
      setIssueQty("");
    });
};

  // ---------------------
  // RENDER
  // ---------------------
  return (
    <Box sx={{ background: "#e6f0ff", minHeight: "100vh", p: 3 }}>
      <Box
        sx={{
          maxWidth: "1200px",
          margin: "0 auto",
          p: 3,
          background: "white",
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Inventory Management
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddCircleIcon />}
          sx={{ mb: 2 }}
          onClick={() => setDialogAdd(true)}
        >
          Add New Item
        </Button>

        <TextField
          fullWidth
          size="small"
          label="Search Items"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3 }}
        />

        {/* TABLE */}
        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead" sx={{ bgcolor: "#f0f3fa" }}>
            <Box component="tr">
              {[
                "Item Name",
                "Category",
                "Qty",
                "Min Stock",
                "COLO",
                "Status",
                "Last Updated",
                "Actions",
              ].map((h) => (
                <Box component="th" key={h} sx={{ textAlign: "left", p: 1.5 }}>
                  {h}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="tbody">
  {filtered.map((item) => (
    <Box
      component="tr"
      key={item.id}
      sx={{
        borderBottom: "1px solid #eee",
        "&:hover": { bgcolor: "#fafcff" },
      }}
    >
                <Box component="td" sx={{ p: 1.5 }}>{item.name}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{item.category}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{item.quantity}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{item.minStock}</Box>
                <Box component="td" sx={{ p: 1.5 }}>{item.colo}</Box>
                <Box component="td" sx={{ p: 1.5 }}>
                  <Chip label={item.status} color={statusColor(item.status)} />
                </Box>
                <Box component="td" sx={{ p: 1.5 }}>{item.lastUpdated}</Box>

                

                <Box component="td" sx={{ display: "flex", gap: 1, p: 1.5 }}>
                  <IconButton onClick={() => { setSelectedItem(item); setDialogView(true); }}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton onClick={() => { setEditItem(item); setDialogEdit(true); }}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => { setSelectedItem(item); setDialogIssue(true); }}>
                    <LocalShippingIcon />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* VIEW / EDIT / ADD / ISSUE dialogs remain unchanged */}
      <Dialog open={dialogAdd} onClose={() => setDialogAdd(false)}>
  <DialogTitle>Add New Item</DialogTitle>
  <DialogContent dividers>
    <TextField
      fullWidth
      label="Item Name"
      value={newItem.name || ""}
      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
      sx={{ mb: 2 }}
    />

    <TextField
      fullWidth
      label="Category"
      select
      value={newItem.category || ""}
      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
      sx={{ mb: 2 }}
    >
      {categories.map((c) => (
        <MenuItem key={c} value={c}>
          {c}
        </MenuItem>
      ))}
    </TextField>

    <TextField
      fullWidth
      type="number"
      label="Quantity"
      value={newItem.quantity || ""}
      onChange={(e) =>
        setNewItem({ ...newItem, quantity: Number(e.target.value) })
      }
      sx={{ mb: 2 }}
    />

    <TextField
      fullWidth
      type="number"
      label="Min Stock"
      value={newItem.minStock || ""}
      onChange={(e) =>
        setNewItem({ ...newItem, minStock: Number(e.target.value) })
      }
    />
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setDialogAdd(false)}>Cancel</Button>
    <Button variant="contained" onClick={handleAdd}>
      Add Item
    </Button>
  </DialogActions>
</Dialog>

      {/* Your existing dialog code is already correct */}
     <Dialog open={dialogView} onClose={() => setDialogView(false)}>
  <DialogTitle>Item Details</DialogTitle>
  <DialogContent dividers>
    {selectedItem && (
      <>
        <Typography><b>Name:</b> {selectedItem.name}</Typography>
        <Typography><b>Category:</b> {selectedItem.category}</Typography>
        <Typography><b>Quantity:</b> {selectedItem.quantity}</Typography>
        <Typography><b>Min Stock:</b> {selectedItem.minStock}</Typography>
        <Typography><b>COLO:</b> {selectedItem.colo}</Typography>
        <Typography><b>Status:</b> {selectedItem.status}</Typography>
        <Typography><b>Last Updated:</b> {selectedItem.lastUpdated}</Typography>
      </>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setDialogView(false)}>Close</Button>
  </DialogActions>
</Dialog>

<Dialog open={dialogEdit} onClose={() => setDialogEdit(false)}>
  <DialogTitle>Edit Item</DialogTitle>
  <DialogContent dividers>
    <TextField
      fullWidth
      label="Item Name"
      value={editItem.name || ""}
      onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
      sx={{ mb: 2 }}
    />

    <TextField
      fullWidth
      type="number"
      label="Quantity"
      value={editItem.quantity || ""}
      onChange={(e) =>
        setEditItem({ ...editItem, quantity: Number(e.target.value) })
      }
      sx={{ mb: 2 }}
    />

    <TextField
      fullWidth
      type="number"
      label="Min Stock"
      value={editItem.minStock || ""}
      onChange={(e) =>
        setEditItem({ ...editItem, minStock: Number(e.target.value) })
      }
    />
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setDialogEdit(false)}>Cancel</Button>
    <Button variant="contained" onClick={handleSaveEdit}>
      Save
    </Button>
  </DialogActions>
</Dialog>

<Dialog open={dialogIssue} onClose={() => setDialogIssue(false)}>
  <DialogTitle>Issue Item</DialogTitle>
  <DialogContent dividers>
    <TextField
      fullWidth
      type="number"
      label="Quantity to Issue"
      value={issueQty}
      onChange={(e) => setIssueQty(e.target.value)}
    />
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setDialogIssue(false)}>Cancel</Button>
    <Button variant="contained" onClick={handleIssue}>
      Issue
    </Button>
  </DialogActions>
</Dialog>

    </Box>
  );
}
