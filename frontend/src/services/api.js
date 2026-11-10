import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

// Request interceptor to attach JWT token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle unauthenticated session
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized on protected route, clean token
      if (window.location.pathname.startsWith("/issuer") || window.location.pathname.startsWith("/student")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const loginApi = (email, password) => API.post("/auth/login", { email, password });
export const registerApi = (userData) => API.post("/auth/register", userData);
export const getMeApi = () => API.get("/auth/me");

// Certificate endpoints
export const createCertificateApi = (certData) => API.post("/certificates", certData);
export const getCertificatesApi = (params) => API.get("/certificates", { params });
export const getCertificateByIdApi = (id) => API.get(`/certificates/${id}`);
export const revokeCertificateApi = (id) => API.post(`/certificates/${id}/revoke`);
export const getBlockchainStatusApi = () => API.get("/certificates/blockchain/status");

// Public Verification endpoints
export const verifyByIdOrQrApi = (certificateId) => API.get(`/verify/${certificateId}`);

export const verifyPdfApi = (certificateId, pdfFile) => {
  const formData = new FormData();
  formData.append("certificateId", certificateId);
  formData.append("pdf", pdfFile);
  return API.post("/verify/pdf", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const verifyCombinedApi = (certificateId, pdfFile) => {
  const formData = new FormData();
  formData.append("certificateId", certificateId);
  formData.append("pdf", pdfFile);
  return API.post("/verify/combined", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export default API;
