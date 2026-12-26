import api from "./api";

// All Drives
export const getAllDrives = async () => {
  const res = await api.get("/m1/drives");
  return res.data;
};

// Create Drive
export const createDrive = async (driveData) => {
  const res = await api.post("/m1/drives/create", driveData);
  return res.data;
};

// Delete Drive
export const deleteDrive = async (driveId) => {
  const res = await api.delete(`/m1/drives/${driveId}`);
  return res.data;
};

// Update Drive
export const updateDrive = async (driveId, driveData) => {
  const res = await api.put(`/m1/drives/${driveId}`, driveData);
  return res.data;
};

// Get Applications
export const getApplications = async (driveId) => {
  const res = await api.get(`/admin/drives/${driveId}/applications`);
  return res.data;
};

//student applied drives
export const getStudentAppliedDrives = async () => {
  const res = await api.get("/student/applications");
  return res.data;
};

//apply drive 
export const applyForDrive = async (driveId) => {
  const res = await api.post(`/student/drives/${driveId}/apply`);
  return res.data;
};

// get applications (admin)
export const getDriveApplications = async (driveId) => {
  const res = await api.get(`/applications/drive/${driveId}`);
  return res.data; 
};
