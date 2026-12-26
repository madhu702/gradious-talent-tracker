import { useState } from "react";
import axios from "axios";
const VITE_API_URL = import.meta.env.VITE_API_URL;

export default function NotifyStudentForm({ studentId, token }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();

    if (!message) return alert("Please enter a message");
    setLoading(true);

    try {
      await axios.post(
        // "http://localhost:4000/api/admin/notify",
        `${VITE_API_URL}/admin/notify`,
        {
          message,
          studentIds: [studentId],
        },
        {
          headers: { Authorization: `Bearer ${token}`} },
      );

      alert("Notification sent!");
      setMessage("");
    } catch (err) {
      console.error(err);
      alert("Failed to send notification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSend}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "5px",
        minWidth: "150px",
      }}
    >
      <textarea
        placeholder="Enter message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
      />

      <button type="submit" disabled={loading}>
        {loading ? "Sending..." : "Send"}
      </button>
    </form>
  );
}

