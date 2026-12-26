import { useEffect, useState } from "react";
import api from "../../services/api";
const VITE_API_URL = import.meta.env.VITE_API_URL;

const StudentProfileUpdate = () => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resumeFile, setResumeFile] = useState(null);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/student/profile");
      setStudent(res.data);
    } catch (err) {
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading)
    return <h3 style={{ textAlign: "center" }}>Loading profile...</h3>;
  if (error)
    return <p style={{ color: "red", textAlign: "center" }}>{error}</p>;
  if (!student) return <p style={{ textAlign: "center" }}>Profile not found</p>;

  const handleChange = (field, value) => {
    setStudent({ ...student, [field]: value });
  };

  const handleQualificationsChange = (field, value) => {
    setStudent({
      ...student,
      qualifications: { ...student.qualifications, [field]: value },
    });
  };

  const handleUpdate = async () => {
    try {
      const res = await api.put("/student/profile", student);
      setStudent(res.data);
      setSuccess("Profile updated successfully!");
      setError("");
    } catch (err) {
      setError("Failed to update profile");
      setSuccess("");
    }
  };

  //resume upload
  const handleResumeChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  const handleUploadResume = async () => {
    if (!resumeFile) {
      alert("Select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      const res = await api.post("/student/profile/resume", formData);
      alert(res.data.message);
      //refresh resume to show new resume
      fetchProfile();
    } catch (err) {
      console.error(err);
      alert("Resume upload failed");
    }
  };

  return (
    <div style={container}>
      <h2>Student Profile</h2>

      <ProfileItem label="First Name">
        <input
          type="text"
          value={student.firstName}
          onChange={(e) => handleChange("firstName", e.target.value)}
        />
      </ProfileItem>

      <ProfileItem label="Last Name">
        <input
          type="text"
          value={student.lastName}
          onChange={(e) => handleChange("lastName", e.target.value)}
        />
      </ProfileItem>

      <ProfileItem label="Email">
        <input
          type="email"
          value={student.email}
          onChange={(e) => handleChange("email", e.target.value)}
        />
      </ProfileItem>

      <ProfileItem label="Roll No">
        <input
          type="text"
          value={student.rollNo}
          onChange={(e) => handleChange("rollNo", e.target.value)}
        />
      </ProfileItem>

      <ProfileItem label="Department">
        <input
          type="text"
          value={student.department || ""}
          onChange={(e) => handleChange("department", e.target.value)}
        />
      </ProfileItem>

      <ProfileItem label="CGPA">
        <input
          type="number"
          value={student.cgpa || ""}
          onChange={(e) => handleChange("cgpa", e.target.value)}
          step="0.01"
          min="0"
          max="10"
        />
      </ProfileItem>

      <ProfileItem label="Mobile No">
        <input
          type="text"
          value={student.mobileNo || ""}
          onChange={(e) => handleChange("mobileNo", e.target.value)}
        />
      </ProfileItem>

      <ProfileItem label="Location">
        <input
          type="text"
          value={student.location || ""}
          onChange={(e) => handleChange("location", e.target.value)}
        />
      </ProfileItem>

      <h3 style={{ marginTop: "20px" }}>Qualifications</h3>

      <ProfileItem label="Education">
        <input
          type="text"
          value={student.qualifications?.education || ""}
          onChange={(e) =>
            handleQualificationsChange("education", e.target.value)
          }
        />
      </ProfileItem>

      <ProfileItem label="Skills">
        <input
          type="text"
          value={student.qualifications?.skills?.join(", ") || ""}
          onChange={(e) =>
            handleQualificationsChange(
              "skills",
              e.target.value.split(",").map((s) => s.trim()),
            )
          }
          placeholder="Comma separated skills"
        />
      </ProfileItem>

      <div style={{ marginTop: "20px" }}>
        <h3>Upload Resume</h3>
        <input type="file" accept=".pdf" onChange={handleResumeChange} />
        <button onClick={handleUploadResume} style={{ marginLeft: "10px" }}>
          Upload
        </button>
      </div>

      {student?.resume?.filePath && (
        <div style={{ marginTop: "10px" }}>
          <p>
            <strong>Uploaded Resume:</strong>
            {student.resume.fileName}
          </p>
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
        </div>
      )}

      <button style={updateButton} onClick={handleUpdate}>
        Update Profile
      </button>

      {success && (
        <p style={{ color: "green", marginTop: "10px" }}>{success}</p>
      )}
      {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
    </div>
  );
};

export default StudentProfileUpdate;

/* ---------- helper ---------- */

const ProfileItem = ({ label, children }) => (
  <div style={item}>
    <span style={{ fontWeight: "bold" }}>{label}:</span>
    <span>{children}</span>
  </div>
);

/* ---------- styles ---------- */

const container = {
  maxWidth: "500px",
  margin: "80px auto",
  padding: "20px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  backgroundColor: "#fff",
};

const item = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "12px",
  fontSize: "15px",
};

const updateButton = {
  marginTop: "20px",
  padding: "10px 20px",
  border: "none",
  borderRadius: "5px",
  backgroundColor: "#4CAF50",
  color: "#fff",
  cursor: "pointer",
};

const logoutButton = {
  marginTop: "10px",
  padding: "10px 20px",
  border: "none",
  borderRadius: "5px",
  backgroundColor: "#f44336",
  color: "#fff",
  cursor: "pointer",
};
