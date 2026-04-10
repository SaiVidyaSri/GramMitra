// API Configuration
// For development: uses localhost
// For production: uses environment variable or falls back to localhost
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
  // Auth
  login: `${API_BASE_URL}/api/auth/login`,
  signup: `${API_BASE_URL}/api/auth/signup`,
  
  // Officers
  officerLogin: `${API_BASE_URL}/api/officers/login`,
  officers: `${API_BASE_URL}/api/officers`,
  officerRegister: `${API_BASE_URL}/api/officers/register`,
  
  // Grievances
  grievances: `${API_BASE_URL}/api/grievances`,
  
  // Complaints
  complaints: `${API_BASE_URL}/api/complaints`,
  complaintAnalytics: `${API_BASE_URL}/api/complaints/analytics/stats`,
  
  // Schemes
  schemes: `${API_BASE_URL}/api/schemes`,
};
