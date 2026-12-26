import React from 'react';
import {useNavigate } from "react-router-dom";

const ManageStudents = () => {
     const navigate = useNavigate();
  return (
    <div>
       <div style={{ marginTop: "20px" }}>
         <button onClick={() => navigate("/admin/studentslist")}>
      Students list
    </button>
    </div>
       <div style={{ marginTop: "20px" }}>
         <button onClick={() => navigate("/admin/notifications")}>
      Student Notifications
    </button>
    </div>
    </div>
  )
}

export default ManageStudents
