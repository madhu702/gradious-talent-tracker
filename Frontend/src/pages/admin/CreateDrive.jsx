import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDrive } from "../../services/driveApi";

const CreateDrive = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    companyName: "",
    jobRole: "",
    jobType: "FULL_TIME",
    minCGPA: "",
    allowedBranches: "",
    passoutYear: "",
    driveDate: "",
    location: "",
    salaryPackage: "",
    status: "UPCOMING",
    description: "",
    requirements: "",
    benefits: "",
  });

  const jobTypes = [
    { value: "FULL_TIME", label: "Full Time" },
    { value: "PART_TIME", label: "Part Time" },
    { value: "INTERNSHIP", label: "Internship" },
    { value: "CONTRACT", label: "Contract" },
  ];

  const statusOptions = [
    { value: "UPCOMING", label: "Upcoming" },
    { value: "ONGOING", label: "Ongoing" },
    { value: "COMPLETED", label: "Completed" },
  ];

  const branches = [
    "Computer Science",
    "Information Technology",
    "Electronics",
    "Mechanical",
    "Civil",
    "Electrical",
    "Chemical",
    "Biotechnology",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

     
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleBranchToggle = (branch) => {
    const currentBranches = form.allowedBranches
      ? form.allowedBranches.split(",").map((b) => b.trim())
      : [];
    const updatedBranches = currentBranches.includes(branch)
      ? currentBranches.filter((b) => b !== branch)
      : [...currentBranches, branch];

    setForm({ ...form, allowedBranches: updatedBranches.join(", ") });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.companyName.trim())
      newErrors.companyName = "Company name is required";
    if (!form.jobRole.trim()) newErrors.jobRole = "Job role is required";
    if (!form.minCGPA || form.minCGPA < 0 || form.minCGPA > 10) {
      newErrors.minCGPA = "Valid CGPA (0-10) is required";
    }
    if (!form.driveDate) newErrors.driveDate = "Drive date is required";
    if (
      !form.passoutYear ||
      form.passoutYear < 2020 ||
      form.passoutYear > 2030
    ) {
      newErrors.passoutYear = "Valid passout year is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      const driveData = {
        companyName: form.companyName,
        jobRole: form.jobRole,
        jobType: form.jobType,
        description: form.description,
        requirements: form.requirements,
        benefits: form.benefits,
        eligibility: {
          minCGPA: Number(form.minCGPA),
          allowedBranches: form.allowedBranches
            .split(",")
            .map((b) => b.trim())
            .filter((b) => b),
          passoutYear: Number(form.passoutYear),
        },
        driveDate: form.driveDate,
        location: form.location
          .split(",")
          .map((l) => l.trim())
          .filter((l) => l),
        salaryPackage: form.salaryPackage,
        status: form.status,
      };

      await createDrive(driveData);

      // Success 
      alert("Drive created successfully!");

      // Reset form
      setForm({
        companyName: "",
        jobRole: "",
        jobType: "FULL_TIME",
        minCGPA: "",
        allowedBranches: "",
        passoutYear: "",
        driveDate: "",
        location: "",
        salaryPackage: "",
        status: "UPCOMING",
        description: "",
        requirements: "",
        benefits: "",
      });

      
      navigate("/admin/drives");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/");
      } else {
        alert(err.response?.data?.message || "Error creating drive");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">Create New Drive</h1>
          <p className="page-subtitle">
            Add a new placement opportunity for students
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={() => navigate("/admin/drives")}
        >
          ← Back to Drives
        </button>
      </div>

      <div className="form-container">
        <div className="form-card">
          <form onSubmit={handleSubmit}>
            
            <div className="form-section">
              <h3 className="section-title">Basic Information</h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Company Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    className={`form-input ${errors.companyName ? "error" : ""}`}
                    placeholder="e.g., Google, Microsoft, TCS"
                    value={form.companyName}
                    onChange={handleChange}
                  />
                  {errors.companyName && (
                    <span className="form-error">{errors.companyName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Job Role <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="jobRole"
                    className={`form-input ${errors.jobRole ? "error" : ""}`}
                    placeholder="e.g., Software Engineer, Data Analyst"
                    value={form.jobRole}
                    onChange={handleChange}
                  />
                  {errors.jobRole && (
                    <span className="form-error">{errors.jobRole}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Job Type</label>
                  <select
                    name="jobType"
                    className="form-select"
                    value={form.jobType}
                    onChange={handleChange}
                  >
                    {jobTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    name="status"
                    className="form-select"
                    value={form.status}
                    onChange={handleChange}
                  >
                    {statusOptions.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea
                  name="description"
                  className="form-textarea"
                  placeholder="Describe the role, responsibilities, and what the candidate will be doing..."
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                />
              </div>
            </div>

            {/* eligibility  */}
            <div className="form-section">
              <h3 className="section-title">Eligibility Criteria</h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Minimum CGPA <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    name="minCGPA"
                    className={`form-input ${errors.minCGPA ? "error" : ""}`}
                    placeholder="e.g., 7.5"
                    min="0"
                    max="10"
                    step="0.1"
                    value={form.minCGPA}
                    onChange={handleChange}
                  />
                  {errors.minCGPA && (
                    <span className="form-error">{errors.minCGPA}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Passout Year <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    name="passoutYear"
                    className={`form-input ${errors.passoutYear ? "error" : ""}`}
                    placeholder="e.g., 2024"
                    min="2020"
                    max="2030"
                    value={form.passoutYear}
                    onChange={handleChange}
                  />
                  {errors.passoutYear && (
                    <span className="form-error">{errors.passoutYear}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Eligible Branches</label>
                <div className="branches-grid">
                  {branches.map((branch) => (
                    <label key={branch} className="branch-checkbox">
                      <input
                        type="checkbox"
                        checked={form.allowedBranches.includes(branch)}
                        onChange={() => handleBranchToggle(branch)}
                      />
                      <span className="checkmark"></span>
                      {branch}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Requirements</label>
                <textarea
                  name="requirements"
                  className="form-textarea"
                  placeholder="List the technical skills, experience, or qualifications required..."
                  value={form.requirements}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </div>

            {/* Drive Details */}
            <div className="form-section">
              <h3 className="section-title">Drive Details</h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Drive Date <span className="required">*</span>
                  </label>
                  <input
                    type="date"
                    name="driveDate"
                    className={`form-input ${errors.driveDate ? "error" : ""}`}
                    value={form.driveDate}
                    onChange={handleChange}
                  />
                  {errors.driveDate && (
                    <span className="form-error">{errors.driveDate}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Salary Package</label>
                  <input
                    type="text"
                    name="salaryPackage"
                    className="form-input"
                    placeholder="e.g., 500000 (in rupees per annum)"
                    value={form.salaryPackage}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Location(s)</label>
                <input
                  type="text"
                  name="location"
                  className="form-input"
                  placeholder="e.g., Bangalore, Mumbai, Remote (comma separated)"
                  value={form.location}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Benefits & Perks</label>
                <textarea
                  name="benefits"
                  className="form-textarea"
                  placeholder="List the benefits, perks, and additional compensation offered..."
                  value={form.benefits}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/admin/drives")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Drive"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .form-section {
          margin-bottom: var(--space-8);
          padding-bottom: var(--space-6);
          border-bottom: 1px solid var(--gray-200);
        }

        .form-section:last-of-type {
          border-bottom: none;
          margin-bottom: 0;
        }

        .section-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--gray-900);
          margin-bottom: var(--space-6);
          padding-bottom: var(--space-3);
          border-bottom: 2px solid var(--primary);
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-6);
          margin-bottom: var(--space-5);
        }

        .required {
          color: var(--error);
        }

        .branches-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: var(--space-3);
          margin-top: var(--space-3);
        }

        .branch-checkbox {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          cursor: pointer;
          padding: var(--space-2);
          border-radius: var(--radius);
          transition: background-color 0.2s ease;
        }

        .branch-checkbox:hover {
          background-color: var(--gray-50);
        }

        .branch-checkbox input[type="checkbox"] {
          margin: 0;
          width: 18px;
          height: 18px;
          accent-color: var(--primary);
        }

        .form-error {
          display: block;
          margin-top: var(--space-1);
          font-size: 0.75rem;
          color: var(--error);
        }

        .form-input.error,
        .form-select.error,
        .form-textarea.error {
          border-color: var(--error);
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
            gap: var(--space-4);
          }

          .branches-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default CreateDrive;
