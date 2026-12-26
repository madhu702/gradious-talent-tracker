import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import "./App.css";
import { useState, useEffect } from "react";
// Pages
import Login from "./pages/auth/Login";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentDrivesList from "./pages/student/UpdateDrives";
import StudentApplications from "./pages/admin/DriveAppplications";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDrives from "./pages/admin/Drives";

import Unauthorized from "./pages/common/Unauthorized";
import NotFound from "./pages/common/NotFound";
import CreateDrive from "./pages/admin/CreateDrive";
import StudentHome from "./pages/student/StudentHome";
import DriveDetails from "./pages/student/DriveDetails";
import StudentApplied from "./pages/student/StudentApplied";
import StudentProfileSetup from "./pages/student/StudentProfileSetup";
import Register from "./pages/auth/Register";
import StudentProfile from "./pages/student/StudentProfile";
import StudentNotifications from "./pages/student/StudentNotifications";
import DriveApplications from "./pages/admin/DriveAppplications";
import StudentProfileUpdate from "./pages/student/StudentProfileUpdate";
import AdminNotifications from "./pages/admin/Notifications";
import ManageStudents from "./pages/admin/ManageStudents";
import StudentList from "./pages/admin/StudentList";

// function App() {
  // const role = localStorage.getItem("role"); // ADMIN or STUDENT
  function App() {
  const [role, setRole] = useState(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole);
  }, []);

  return (
    <div className="app-layout">
      <BrowserRouter>
        <Navbar />
        <main className="main-content">
          <Routes>
            {/* Public */}
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* STUDENT */}
            <Route
              path="/student/profile/setup"
              element={<StudentProfileSetup />}
            />
            <Route path="/student/profile" element={<StudentProfile />} />
            <Route
              path="/student/profile/update"
              element={<StudentProfileUpdate />}
            />
            <Route
              path="/student/notifications"
              element={<StudentNotifications />}
            />

            <Route path="/student/dashboard" element={<StudentDashboard />} />

            <Route path="/student/drives" element={<StudentDrivesList />} />

            <Route
              path="/student/applications"
              element={<StudentApplications />}
            />
            <Route path="/student/applied" element={<StudentApplied />} />

            <Route path="/student/home" element={<StudentHome />} />
            <Route path="/student/drives/:driveId" element={<DriveDetails />} />

            {/* ADMIN */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />

            <Route
              path="/admin/drives"
              element={
                // <ProtectedRoute role={role} allowedRoles={["ADMIN"]}>
                  <AdminDrives />
                  //{" "}
                // </ProtectedRoute>
              }
            />
            <Route
              path="/admin/drives/create"
              element={
                <ProtectedRoute role={role} allowedRoles={["ADMIN"]}>
                  <CreateDrive />
                </ProtectedRoute>
              }
            />

            <Route path="/admin/drives" element={<AdminDrives />} />
            <Route
              path="/admin/drives/:driveId/applications"
              element={<DriveApplications />}
            />

            <Route path="/admin/studentslist" element={<StudentList />} />
            <Route path="/admin/managestudents" element={<ManageStudents />} />
            <Route
              path="/admin/notifications"
              element={<AdminNotifications />}
            />

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </BrowserRouter>
    </div>
  );
}

export default App;
