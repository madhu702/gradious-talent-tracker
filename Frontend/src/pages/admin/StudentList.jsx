import React, { useEffect, useState } from "react";
import axios from "axios";
const VITE_API_URL = import.meta.env.VITE_API_URL;

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token"); 
        const res = await axios.get(
          // "http://localhost:4000/api/admin/students",
          `${VITE_API_URL}/admin/students`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        setStudents(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch students");
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  if (loading) return <p>Loading students...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Registered Students</h2>
      <table
        border="1"
        cellPadding="10"
        style={{ borderCollapse: "collapse", width: "100%" }}
      >
        <thead>
          <tr>
            <th>Roll No</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>CGPA</th>
            <th>Location</th>
            <th>Skills</th>
            <th>Education</th>
            <th>Placement Status</th>
            <th>Resume</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student._id}>
              <td>{student.rollNo}</td>
              <td>
                {student.firstName} {student.lastName}
              </td>
              <td>{student.email}</td>
              <td>{student.department}</td>
              <td>{student.cgpa}</td>
              <td>{student.location}</td>
              <td>{student.qualifications.skills.join(", ")}</td>
              <td>{student.qualifications.education}</td>
              <td>{student.placementStatus}</td>
              
              <td>
                {student?.resume?.filePath ? (
                  <>
                    <a
                      href={`https://docs.google.com/gview?url=${encodeURIComponent(
                        student.resume.filePath,
                      )}&embedded=true`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View
                    </a>
                    {" | "}
                    <a
                      href={`${VITE_API_URL}/student/resume/download?url=${encodeURIComponent(
                        student.resume.filePath,
                      )}&name=${encodeURIComponent(student.resume.fileName)}`}
                    >
                      Download
                    </a>
                  </>
                ) : (
                  "No Resume"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StudentList;
