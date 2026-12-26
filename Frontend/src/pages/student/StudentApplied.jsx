import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getStudentAppliedDrives } from "../../services/driveApi";

const StudentApplied = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplied();
  }, []);

  const fetchApplied = async () => {
    try {
      const data = await getStudentAppliedDrives();
      setApplications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <h3 style={{ textAlign: "center" }}>Loading...</h3>;

  const validApplications = applications.filter(app => app.driveId);

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "auto" }}>
      <h2>Applied Jobs</h2>

      {validApplications.length === 0 ? (
        <p>You haven’t applied to any jobs yet.</p>
      ) : (
        validApplications.map((app) => (
          <div
            key={app._id}
            style={cardStyle}
            onClick={() =>
             
           navigate(`/student/drives/${app.driveId._id}`)
            }
          >
            <h3>{app.driveId?.jobRole || "Drive Deleted"}</h3>
            <p>{app.driveId?.companyName || "-"}</p>
            <p>{app.driveId?.location?.join(", ") || "-"}</p>

            <span style={appliedTag}>
              {app.status} ✓
            </span>
          </div>
        ))
      )}
    </div>
  );
};

const cardStyle = {
  border: "1px solid #ddd",
  borderRadius: "8px",
  padding: "15px",
  marginBottom: "15px",
  cursor: "pointer",
  backgroundColor: "#fff",
};

const appliedTag = {
  color: "#0a66c2",
  fontWeight: "bold",
  background: "#dbeafe",
  padding: "4px 12px",
  borderRadius: "4px",
  display: "inline-block",
  fontSize: "0.875rem",
  border: "1px solid #bfdbfe",
};

export default StudentApplied;


