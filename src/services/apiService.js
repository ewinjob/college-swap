import axiosService from '../api/axiosService';

// ==========================================
// 1. PRODUCT APIs
// ==========================================

// Upload student demo video (multipart; progress is reported by Axios)
export const uploadVideoAPI = (formData, onUploadProgress) => axiosService.post(
  '/api/uploads',
  formData,
  { 'Content-Type': 'multipart/form-data' },
  { timeout: 0, onUploadProgress }
);
export const getMyVideosAPI = () => axiosService.get('/api/my-uploads');
export const getShowcaseVideosAPI = () => axiosService.get('/api/uploads');
export const deleteVideoAPI = (id) => axiosService.delete(`/api/uploads/${id}`);


// Add / Upload a new swap item with photo (Protected by JWT)
export const addProductAPI = async (reqBody) => {
  if (reqBody instanceof FormData) {
    return axiosService.post('/api/products', reqBody, { 'Content-Type': 'multipart/form-data' }, { timeout: 120000 });
  }
  return axiosService.post('/api/products', reqBody, { 'Content-Type': 'application/json' });
};

// Get all swap items with optional search & college query params (Public)
export const getAllProductsAPI = async (search = '', college = 'all') => {
  const queryParams = new URLSearchParams();
  if (search) queryParams.append('search', search);
  if (college && college !== 'all') queryParams.append('college', college);

  const url = queryParams.toString() ? `/api/products?${queryParams.toString()}` : '/api/products';
  return await axiosService.get(url);
};

// Get single product details by MongoDB _id (Public)
export const getProductByIdAPI = async (id) => {
  return await axiosService.get(`/api/products/${id}`);
};

// Get current logged-in student's own uploaded listings (Protected by JWT)
export const getUserProductsAPI = async () => {
  return await axiosService.get('/api/user-products');
};

// Update listing status (Active / Sold) (Protected by JWT)
export const updateProductStatusAPI = async (id, status) => {
  return await axiosService.patch(`/api/products/${id}`, { status });
};

// Delete a product by id (Protected by JWT / Admin action)
export const deleteProductAPI = async (id) => {
  return await axiosService.delete(`/api/products/${id}`);
};


// ==========================================
// 2. USER AUTHENTICATION & PROFILE APIs
// ==========================================

// Register student (Returns user profile + JWT token)
export const registerAPI = async (reqBody) => {
  return await axiosService.post('/api/register', reqBody, {
    'Content-Type': 'application/json'
  });
};

// Login student (Returns user profile + JWT token)
export const loginAPI = async (reqBody) => {
  return await axiosService.post('/api/login', reqBody, {
    'Content-Type': 'application/json'
  });
};

// Google OAuth Login with Profile Picture
export const googleLoginAPI = async (reqBody) => {
  return await axiosService.post('/api/google-login', reqBody, {
    'Content-Type': 'application/json'
  });
};

// Get authenticated student profile (Protected by JWT)
export const getProfileAPI = async () => {
  return await axiosService.get('/api/profile');
};

// Update authenticated student profile (Protected by JWT)
export const updateProfileAPI = async (reqBody) => {
  return await axiosService.put('/api/profile', reqBody);
};

// Get all colleges from database (Public)
export const getAllCollegesAPI = async () => {
  return await axiosService.get('/api/colleges');
};

// Add a new college to database (Public - used during student registration)
export const addCollegeAPI = async (reqBody) => {
  return await axiosService.post('/api/colleges', reqBody);
};

// Get all students (Admin portal)
export const getAllUsersAPI = async () => {
  return await axiosService.get('/api/users');
};
export const adminLoginAPI = (body) => axiosService.post('/api/admin/login', body, { 'Content-Type': 'application/json' });
export const getAdminSessionAPI = () => axiosService.get('/api/admin/session');

// ==========================================
// 3. STUDENT PROJECT SHOWCASE
// ==========================================
export const getProjectsAPI = async (params = {}) => axiosService.get('/api/projects', params);
export const getMyProjectsAPI = async () => axiosService.get('/api/my-projects');
export const createProjectAPI = async (body) => axiosService.post('/api/projects', body);
export const updateProjectAPI = async (id, body) => axiosService.put(`/api/projects/${id}`, body);
export const deleteProjectAPI = async (id) => axiosService.delete(`/api/projects/${id}`);
