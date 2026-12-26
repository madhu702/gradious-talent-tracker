import { useState, useEffect } from "react";
import { getAllDrives } from "../../services/driveApi";

const StudentDrivesList = () => {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      const data = await getAllDrives();
      setDrives(data.drives || []);
    } catch (err) {
      console.error("Error fetching drives", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <h3 style={{ textAlign: "center" }}>Loading drives...</h3>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Student Dashboard</h2>

      {drives.length === 0 ? (
        <p>No drives available.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ border: "1px solid #ddd", padding: "8px" }}>Company</th>
              <th style={{ border: "1px solid #ddd", padding: "8px" }}>Role</th>
              <th style={{ border: "1px solid #ddd", padding: "8px" }}>Package</th>
              <th style={{ border: "1px solid #ddd", padding: "8px" }}>Drive Date</th>
              <th style={{ border: "1px solid #ddd", padding: "8px" }}>Eligibility</th>
              <th style={{ border: "1px solid #ddd", padding: "8px" }}>Status</th>
              <th style={{ border: "1px solid #ddd", padding: "8px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {drives.map((d) => (
              <tr key={d._id}>
                <td style={{ border: "1px solid #ddd", padding: "8px" }}>{d.companyName}</td>
                <td style={{ border: "1px solid #ddd", padding: "8px" }}>{d.jobRole}</td>
                <td style={{ border: "1px solid #ddd", padding: "8px" }}>{d.salaryPackage || "N/A"}</td>
                <td style={{ border: "1px solid #ddd", padding: "8px" }}>{new Date(d.driveDate).toLocaleDateString()}</td>
                <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                  Min CGPA: {d.eligibility?.minCGPA || "-"} <br />
                  Branches: {d.eligibility?.allowedBranches?.join(", ") || "-"} <br />
                  Passout Year: {d.eligibility?.passoutYear || "-"}
                </td>
                <td style={{ border: "1px solid #ddd", padding: "8px" }}>{d.status}</td>
                <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                  <button
                    style={{ padding: "5px 10px", cursor: "pointer" }}
                    onClick={() => alert(`Applied for ${d.companyName}`)}
                  >
                    Apply
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default StudentDrivesList;
