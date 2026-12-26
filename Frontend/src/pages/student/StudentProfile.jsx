import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const StudentProfile = () => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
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

    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
    // navigate("/login");
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  const getCompletionPercentage = () => {
    if (!student) return 0;

    const fields = [
      student.firstName,
      student.email,
      student.rollNo,
      student.department,
      student.cgpa,
      student.mobileNo,
      student.location,
      student.qualifications?.education,
      student.qualifications?.skills?.length > 0,
      student.resume,
    ];

    const filledFields = fields.filter(
      (field) => field && field !== "N/A",
    ).length;
    return Math.round((filledFields / fields.length) * 100);
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-message">
          <p>{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="page-container">
        <div className="error-message">
          <p>Profile not found</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/student/profile/setup")}
          >
            Setup Profile
          </button>
        </div>
      </div>
    );
  }

  const completionPercentage = getCompletionPercentage();

  return (
    <div className="page-container">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-banner">
          <div className="profile-avatar">
            {getInitials(student.firstName, student.lastName)}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">
              {student.firstName} {student.lastName || ""}
            </h1>
            <p className="profile-title">
              {student.department ? `${student.department} Student` : "Student"}
            </p>
            <div className="profile-meta">
              <span className="meta-item">📧 {student.email}</span>
              {student.location && (
                <span className="meta-item">📍 {student.location}</span>
              )}
            </div>
          </div>
          <div className="profile-actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate("/student/profile/update")}
            >
              ✏️ Edit Profile
            </button>
          </div>
        </div>

        {/* Profile Completion */}
        <div className="completion-card">
          <div className="completion-header">
            <span className="completion-title">Profile Completion</span>
            <span className="completion-percentage">
              {completionPercentage}%
            </span>
          </div>
          <div className="completion-bar">
            <div
              className="completion-fill"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
          {completionPercentage < 100 && (
            <p className="completion-tip">
              Complete your profile to increase visibility to recruiters
            </p>
          )}
        </div>
      </div>

      <div className="profile-content">
        {/* Basic Information */}
        <div className="profile-section">
          <h2 className="section-title">Basic Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Roll Number</span>
              <span className="info-value">
                {student.rollNo || "Not provided"}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Department</span>
              <span className="info-value">
                {student.department || "Not provided"}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">CGPA</span>
              <span className="info-value cgpa">
                {student.cgpa ? `${student.cgpa}/10` : "Not provided"}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Mobile Number</span>
              <span className="info-value">
                {student.mobileNo || "Not provided"}
              </span>
            </div>
          </div>
        </div>

        {/* Academic Qualifications */}
        <div className="profile-section">
          <h2 className="section-title">Academic Qualifications</h2>
          <div className="qualification-card">
            <div className="qualification-item">
              <span className="qualification-label">Education</span>
              <span className="qualification-value">
                {student.qualifications?.education || "Not provided"}
              </span>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="profile-section">
          <h2 className="section-title">Skills</h2>
          {student.qualifications?.skills &&
          student.qualifications.skills.length > 0 ? (
            <div className="skills-container">
              {student.qualifications.skills.map((skill, index) => (
                <span key={index} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No skills added yet</p>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/student/profile/update")}
              >
                Add Skills
              </button>
            </div>
          )}
        </div>

        {/* Resume */}
        <div className="profile-section">
          <h2 className="section-title">Resume</h2>

          {student.resume ? (
            <div className="resume-card">
              <div className="resume-info">
                <div className="resume-icon">📄</div>
                <div className="resume-details">
                  <span className="resume-name">
                    {student.resume.fileName || "Resume.pdf"}
                  </span>
                  <span className="resume-meta">Uploaded resume</span>
                </div>
              </div>
              <a
                href={student.resume.filePath} 
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                📥 Download
              </a>
            </div>
          ) : (
            <div className="empty-state">
              <p>No resume uploaded</p>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/student/profile/update")}
              >
                Upload Resume
              </button>
            </div>
          )}
        </div>

        {/* Account Actions */}
        <div className="profile-section">
          <h2 className="section-title">Account</h2>
          <div className="account-actions">
            <button
              className="btn btn-secondary"
              onClick={() => navigate("/student/profile/update")}
            >
              ✏️ Update Profile
            </button>
            <button className="btn btn-danger" onClick={handleLogout}>
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .profile-header {
          background: var(--white);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow);
          margin-bottom: var(--space-6);
          overflow: hidden;
        }

        .profile-banner {
          background: linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%);
          color: var(--white);
          padding: var(--space-8);
          display: flex;
          align-items: flex-start;
          gap: var(--space-6);
        }

        .profile-avatar {
          width: 120px;
          height: 120px;
          background: rgba(255, 255, 255, 0.2);
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        .profile-info {
          flex: 1;
        }

        .profile-name {
          font-size: 2rem;
          font-weight: 700;
          margin: 0 0 var(--space-2) 0;
        }

        .profile-title {
          font-size: 1.25rem;
          opacity: 0.9;
          margin: 0 0 var(--space-4) 0;
        }

        .profile-meta {
          display: flex;
          gap: var(--space-6);
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          opacity: 0.9;
        }

        .profile-actions {
          display: flex;
          gap: var(--space-3);
        }

        .completion-card {
          padding: var(--space-6);
          border-top: 1px solid var(--gray-200);
        }

        .completion-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-3);
        }

        .completion-title {
          font-weight: 600;
          color: var(--gray-700);
        }

        .completion-percentage {
          font-weight: 700;
          color: var(--primary);
          font-size: 1.125rem;
        }

        .completion-bar {
          height: 8px;
          background: var(--gray-200);
          border-radius: var(--radius-sm);
          overflow: hidden;
          margin-bottom: var(--space-2);
        }

        .completion-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--primary), var(--success));
          transition: width 0.3s ease;
        }

        .completion-tip {
          font-size: 0.875rem;
          color: var(--gray-600);
          margin: 0;
        }

        .profile-content {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .profile-section {
          background: var(--white);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow);
          padding: var(--space-6);
        }

        .section-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--gray-900);
          margin: 0 0 var(--space-6) 0;
          padding-bottom: var(--space-3);
          border-bottom: 2px solid var(--primary);
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--space-4);
        }

        .info-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .info-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--gray-600);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .info-value {
          font-size: 1rem;
          font-weight: 600;
          color: var(--gray-900);
        }

        .info-value.cgpa {
          color: var(--success);
        }

        .qualification-card {
          background: var(--gray-50);
          border-radius: var(--radius);
          padding: var(--space-4);
        }

        .qualification-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .qualification-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--gray-600);
        }

        .qualification-value {
          font-size: 1rem;
          color: var(--gray-900);
        }

        .skills-container {
          display: flex;
          gap: var(--space-2);
          flex-wrap: wrap;
        }

        .skill-tag {
          background: var(--primary);
          color: var(--white);
          padding: var(--space-2) var(--space-4);
          border-radius: var(--radius-lg);
          font-size: 0.875rem;
          font-weight: 500;
        }

        .resume-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--gray-50);
          border-radius: var(--radius);
          padding: var(--space-4);
        }

        .resume-info {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .resume-icon {
          font-size: 2rem;
        }

        .resume-details {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .resume-name {
          font-weight: 600;
          color: var(--gray-900);
        }

        .resume-meta {
          font-size: 0.875rem;
          color: var(--gray-600);
        }

        .empty-state {
          text-align: center;
          padding: var(--space-8);
          color: var(--gray-500);
        }

        .empty-state p {
          margin-bottom: var(--space-4);
        }

        .account-actions {
          display: flex;
          gap: var(--space-4);
          flex-wrap: wrap;
        }

        .error-message {
          text-align: center;
          padding: var(--space-8);
          color: var(--error);
        }

        @media (max-width: 768px) {
          .profile-banner {
            flex-direction: column;
            text-align: center;
            gap: var(--space-4);
          }

          .profile-avatar {
            width: 100px;
            height: 100px;
            font-size: 2rem;
          }

          .profile-name {
            font-size: 1.5rem;
          }

          .profile-meta {
            justify-content: center;
            gap: var(--space-4);
          }

          .info-grid {
            grid-template-columns: 1fr;
          }

          .resume-card {
            flex-direction: column;
            gap: var(--space-4);
            align-items: stretch;
          }

          .account-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default StudentProfile;
