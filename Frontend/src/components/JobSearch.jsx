import { useState, useEffect } from "react";
import { FormField } from "./index";

const JobSearch = ({ onSearch, onFilter, initialFilters = {} }) => {
  const [searchTerm, setSearchTerm] = useState(initialFilters.search || "");
  const [filters, setFilters] = useState({
    location: initialFilters.location || "",
    jobType: initialFilters.jobType || "",
    salaryRange: initialFilters.salaryRange || "",
    company: initialFilters.company || "",
    experience: initialFilters.experience || "",
    skills: initialFilters.skills || "",
    ...initialFilters,
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const jobTypes = [
    { value: "FULL_TIME", label: "Full Time" },
    { value: "PART_TIME", label: "Part Time" },
    { value: "INTERNSHIP", label: "Internship" },
    { value: "CONTRACT", label: "Contract" },
    { value: "REMOTE", label: "Remote" },
  ];

  const salaryRanges = [
    { value: "0-300000", label: "0 - 3 LPA" },
    { value: "300000-600000", label: "3 - 6 LPA" },
    { value: "600000-1000000", label: "6 - 10 LPA" },
    { value: "1000000-1500000", label: "10 - 15 LPA" },
    { value: "1500000+", label: "15+ LPA" },
  ];

  const experienceLevels = [
    { value: "FRESHER", label: "Fresher (0-1 years)" },
    { value: "JUNIOR", label: "Junior (1-3 years)" },
    { value: "MID", label: "Mid Level (3-5 years)" },
    { value: "SENIOR", label: "Senior (5+ years)" },
  ];

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      handleSearch();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handleSearch = () => {
    onSearch(searchTerm);
  };

  const handleFilterChange = (name, value) => {
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      location: "",
      jobType: "",
      salaryRange: "",
      company: "",
      experience: "",
      skills: "",
    };
    setFilters(clearedFilters);
    setSearchTerm("");
    onFilter(clearedFilters);
    onSearch("");
  };

  const activeFilterCount = Object.values(filters).filter(
    (value) => value !== "",
  ).length;

  return (
    <div className="job-search">
      {/* Main Search Bar */}
      <div className="search-bar">
        <div className="search-input-group">
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search jobs by title, company, or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-primary search-btn" onClick={handleSearch}>
            🔍 Search
          </button>
        </div>

        <button
          className="btn btn-secondary filter-toggle"
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
        >
          🔧 Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </button>
      </div>

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <div className="advanced-filters">
          <div className="filters-grid">
            <FormField
              label="Location"
              type="text"
              name="location"
              value={filters.location}
              onChange={(e) => handleFilterChange("location", e.target.value)}
              placeholder="e.g., Bangalore, Mumbai, Remote"
            />

            <FormField
              label="Job Type"
              type="select"
              name="jobType"
              value={filters.jobType}
              onChange={(e) => handleFilterChange("jobType", e.target.value)}
              options={jobTypes}
              placeholder="Select job type"
            />

            <FormField
              label="Salary Range"
              type="select"
              name="salaryRange"
              value={filters.salaryRange}
              onChange={(e) =>
                handleFilterChange("salaryRange", e.target.value)
              }
              options={salaryRanges}
              placeholder="Select salary range"
            />

            <FormField
              label="Experience Level"
              type="select"
              name="experience"
              value={filters.experience}
              onChange={(e) => handleFilterChange("experience", e.target.value)}
              options={experienceLevels}
              placeholder="Select experience level"
            />

            <FormField
              label="Company"
              type="text"
              name="company"
              value={filters.company}
              onChange={(e) => handleFilterChange("company", e.target.value)}
              placeholder="e.g., Google, Microsoft, TCS"
            />

            <FormField
              label="Skills"
              type="text"
              name="skills"
              value={filters.skills}
              onChange={(e) => handleFilterChange("skills", e.target.value)}
              placeholder="e.g., React, Python, Java"
            />
          </div>

          <div className="filter-actions">
            <button className="btn btn-secondary" onClick={clearFilters}>
              Clear All Filters
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setShowAdvancedFilters(false)}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      <style>{`
        .job-search {
          background: var(--white);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow);
          padding: var(--space-6);
          margin-bottom: var(--space-6);
        }

        .search-bar {
          display: flex;
          gap: var(--space-4);
          align-items: flex-start;
          margin-bottom: var(--space-4);
        }

        .search-input-group {
          flex: 1;
          display: flex;
          gap: var(--space-2);
        }

        .search-input {
          flex: 1;
          font-size: 1rem;
          padding: var(--space-4);
        }

        .search-btn {
          white-space: nowrap;
          padding: var(--space-4) var(--space-6);
        }

        .filter-toggle {
          white-space: nowrap;
          padding: var(--space-4) var(--space-6);
        }

        .advanced-filters {
          border-top: 1px solid var(--gray-200);
          padding-top: var(--space-6);
        }

        .filters-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }

        .filter-actions {
          display: flex;
          gap: var(--space-3);
          justify-content: flex-end;
        }

        @media (max-width: 768px) {
          .search-bar {
            flex-direction: column;
          }

          .search-input-group {
            flex-direction: column;
          }

          .filters-grid {
            grid-template-columns: 1fr;
          }

          .filter-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default JobSearch;
