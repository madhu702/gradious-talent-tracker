import api from "./api";

// Login
export const loginUser = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  return {
    token: res.data.token,
    role: res.data.role,
  };
};

// check student Profile
export const checkStudentProfile = async () => {
  const res = await api.get("/student/profile");
  return res.data;
};
