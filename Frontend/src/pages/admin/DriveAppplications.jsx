import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getDriveApplications } from "../../services/driveApi";
import axios from "axios";
import NotifyStudentForm from "./NotifyStudentForm";
const VITE_API_URL = import.meta.env.VITE_API_URL;

const DriveApplications = () => {
  const { driveId } = useParams();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  //filter application
  const [minCgpa, setMinCgpa] = useState("");
  const [skillFilter, setSkillFilter] = useState("");

  const userRole = localStorage.getItem("role");
  const token = localStorage.getItem("token");
  const adminId = localStorage.getItem("adminId"); // or userId from token

  useEffect(() => {
    if (userRole !== "ADMIN") {
      alert("Access denied. Admins only.");
      navigate(-1);
      return;
    }
    fetchApplications();
  }, [driveId, userRole, navigate]);

  const fetchApplications = async () => {
    try {
      const data = await getDriveApplications(driveId);
      setApplications(data || []);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 403) {
        alert("Access denied. Admins only.");
        navigate(-1);
      } else {
        alert("Failed to fetch applications");
      }
    } finally {
      setLoading(false);
    }
  };

  //filter applications
  const filteredApplications = applications.filter((app) => {
    const student = app.studentId || {};
    const skills = (student.qualifications?.skills || []).map((s) =>
      s.toLowerCase(),
    );

    const cgpaMatch = !minCgpa || Number(student.cgpa) >= Number(minCgpa);

    const skillMatch =
      !skillFilter ||
      skills.some((skill) => skill.includes(skillFilter.toLowerCase()));

    return cgpaMatch && skillMatch;
  });

  //  Send notification to all applicants
  const sendNotification = async () => {
    if (!message) {
      alert("Please enter a message");
      return;
    }
    const studentIds = applications.map((app) => app.studentId._id.toString());
    console.log("Sending notification to student IDs:", studentIds);

    setSending(true);
    try {
      await axios.post(
        // "http://localhost:4000/api/admin/notify",
        `${VITE_API_URL}/admin/notify`,
        { message, studentIds, adminId },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      alert("Notification sent successfully!");
      setShowModal(false);
      setMessage("");
    } catch (err) {
      console.error(err);
      alert("Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const res = await axios.put(
        // `http://localhost:4000/api/admin/application/${applicationId}/status`,
        `${VITE_API_URL}/admin/application/${applicationId}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      // Update local state 
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? {
                ...app,
                status: res.data.application.status,
                updatedAt: res.data.application.updatedAt,
              }
            : app,
        ),
      );

      alert(`Status updated to "${newStatus}" successfully!`);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  if (loading) return <h3>Loading applications...</h3>;
  if (!applications.length) return <h3>No students applied yet.</h3>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Applications</h2>
      <button onClick={() => navigate(-1)} style={{ marginBottom: "20px" }}>
        ← Back
      </button>

      {/* Notify All button */}
      <button
        onClick={() => setShowModal(true)}
        style={{ marginLeft: "20px", padding: "5px 10px" }}
      >
        Notify All Applicants
      </button>

      
      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
        <div>
          <label>Min CGPA</label>
          <br />
          <input
            type="number"
            step="0.1"
            value={minCgpa}
            onChange={(e) => setMinCgpa(e.target.value)}
            placeholder="e.g. 7.5"
          />
        </div>

        <div>
          <label>Skill</label>
          <br />
          <input
            type="text"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="e.g. React, Java"
          />
        </div>

        <div style={{ alignSelf: "flex-end" }}>
          <button
            onClick={() => {
              setMinCgpa("");
              setSkillFilter("");
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <table
        border="1"
        cellPadding="10"
        style={{ marginTop: "20px", width: "100%" }}
      >
        <thead>
          <tr>
            <th>Student Name</th>
            <th>Email</th>
            <th>CGPA</th>
            <th>Branch / Department</th>
            <th>Location</th>
            <th>Mobile No</th>
            <th>Education</th>
            <th>Skills</th>
            <th>Resume</th>
            <th>Status</th>
            <th>Last Updated</th>
            <th>Notify</th>
          </tr>
        </thead>
        <tbody>
          {filteredApplications.map((app) => {
            const student = app.studentId || {};
            const qualifications = student.qualifications || {};
            const resume = student.resume || {};
            return (
              <tr key={app._id}>
                <td>
                  {student.firstName} {student.lastName}
                </td>
                <td>{student.email || "-"}</td>
                <td>{student.cgpa || "-"}</td>
                <td>{student.department || "-"}</td>
                <td>{student.location || "-"}</td>
                <td>{student.mobileNo || "-"}</td>
                <td>{qualifications.education || "-"}</td>
                <td>{(qualifications.skills || []).join(", ") || "-"}</td>

                <td>
                  {resume?.filePath ? (
                    <>
                      <a
                        href={`https://docs.google.com/gview?url=${encodeURIComponent(
                          resume.filePath,
                        )}&embedded=true`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Resume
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
                    "N/A"
                  )}
                </td>

                <td>
                  <select
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app._id, e.target.value)
                    }
                  >
                    <option value="Applied">Applied</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interview">Interview</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </td>
                <td>
                  {app.updatedAt
                    ? new Date(app.updatedAt).toLocaleString()
                    : "-"}
                </td>

                <td>
                  <NotifyStudentForm
                    studentId={student._id}
                    token={localStorage.getItem("token")}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Modal */}
      {showModal && (
        <div style={modalBackdrop}>
          <div style={modalStyle}>
            <label>
              Message:
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{ width: "100%", height: "100px", marginBottom: "10px" }}
              />
            </label>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button onClick={() => setShowModal(false)}>Cancel</button>
              <button onClick={sendNotification} disabled={sending}>
                {sending ? "Sending..." : "Send"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- STYLES ---------------- */

const modalBackdrop = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalStyle = {
  backgroundColor: "#fff",
  padding: "20px",
  borderRadius: "8px",
  width: "400px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
};

export default DriveApplications;
