import { Dialog, DialogTitle, DialogContent, Typography, Chip, Box } from "@mui/material";

export default function TaskDetailModal({ task, onClose }) {
  if (!task) return null;

  return (
    <Dialog open={!!task} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Task Details</DialogTitle>
      <DialogContent>
        <Typography><b>Title:</b> {task.title}</Typography>
        <Typography><b>Status:</b> {task.status}</Typography>
        <Typography><b>Priority:</b> {task.priority}</Typography>
        <Typography><b>Assigned To:</b> {task.assignedTo}</Typography>
        <Box sx={{ mt: 2 }}>
          <Chip
            label={task.gpsValid ? "GPS Verified" : "GPS Pending"}
            color={task.gpsValid ? "success" : "warning"}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
}
