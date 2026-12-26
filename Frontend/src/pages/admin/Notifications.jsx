import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
const VITE_API_URL = import.meta.env.VITE_API_URL;


const Notifications = () => {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const userRole = localStorage.getItem("role");
  const token = localStorage.getItem("token");
  const adminId = localStorage.getItem("adminId");

  // Fetch all registered students
  useEffect(() => {
    if (userRole !== "ADMIN") {
      alert("Access denied. Admins only.");
      navigate(-1);
      return;
    }
    fetchAllStudents();
  }, []);

  const fetchAllStudents = async () => {
    try {
      // const res = await axios.get("http://localhost:4000/api/admin/students", {
      const res = await axios.get(`${VITE_API_URL}/admin/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  // Send notification to ALL students
  const sendNotification = async () => {
    if (!message) {
      alert("Please enter a message");
      return;
    }

    if (!students.length) {
      alert("No students found");
      return;
    }

    const studentIds = students.map((student) => student._id.toString());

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

      alert("Notification sent to all registered students!");
      setShowModal(false);
      setMessage("");
    } catch (err) {
      console.error(err);
      alert("Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <h3>Loading students...</h3>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Notify All Students</h2>

      <button
        onClick={() => setShowModal(true)}
        style={{ marginTop: "20px", padding: "8px 15px" }}
      >
        Notify All Students
      </button>

      {/* Modal */}
      {showModal && (
        <div style={modalBackdrop}>
          <div style={modalStyle}>
            <h3>Notify All Students</h3>

            <label>
              Message:
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{
                  width: "100%",
                  height: "100px",
                  marginTop: "5px",
                }}
              />
            </label>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "15px",
              }}
            >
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

export default Notifications;