import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ShallLayout from "./layout/ShallLayout";


// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import UserManagement from "./pages/UserManagement";
import Attendance from "./pages/Attendance";
import Workermanagement from "./pages/Workermanagement";
import InventoryManagement from "./pages/InventoryManagement";  
import InventorySupervisor from "./pages/InventoryvSupervisor";       
import PaymentManagement from "./pages/PaymentManagement";
import PayrollManagement from "./pages/PayrollManagement";
import PurgingManagement from "./pages/PurgingManagement";
import JoiningFormalities from "./pages/JoiningFormalities";
import WorkerPipeline from "./pages/WorkerPipeline";
import Notifications from "./pages/Notifications";
import Feedback from "./pages/Feedback";
import Reports from "./pages/Reports";
import AlertsManagement from "./pages/AlertsManagement";
import OrderManagement from "./pages/OrderManagement";
import TaskManagement from "./pages/TaskManagement";
import LocationsManagement from "./pages/LocationsManagement";
import SubmitFeedback from "./pages/SubmitFeedback";  


function App() {
  return (
    <BrowserRouter>
    <Routes>
         <Route path="/signup" element={<Signup />} />  
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
       
        </Routes>

      <ShallLayout>
        <Routes>

          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/worker" element={<Workermanagement/>} />
          <Route path="/locations" element={<LocationsManagement />} /> 
          <Route path="/inventory" element={<InventoryManagement />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/workers" element={<Workermanagement />} />
          <Route path="/tasks" element={<TaskManagement />} />
          <Route path="/orders" element={<OrderManagement />} /> 
          <Route path="/payment-management" element={<PaymentManagement />} />
          <Route path="/payroll-management" element={<PayrollManagement />} />
          <Route path="/purging-management" element={<PurgingManagement />} />
          <Route path="/joining-formalities" element={<JoiningFormalities />} />
          <Route path="/worker-pipeline" element={<WorkerPipeline />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/alerts" element={<AlertsManagement />} />  
          <Route path="/inventory-supervisor" element={<InventorySupervisor />} />
          <Route path="/notifications" element={<Notifications />} />

        
          <Route path="/submit-feedback" element={<SubmitFeedback />} />

        </Routes>
      </ShallLayout>
    </BrowserRouter>
  );
}

export default App;
