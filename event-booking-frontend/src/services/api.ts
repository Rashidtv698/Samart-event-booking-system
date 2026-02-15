import axios from 'axios';

// Base URL for your backend API
const API_BASE_URL = 'http://localhost:5108/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});



// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData: any) => api.post('/auth/register', userData),
  login: (credentials: any) => api.post('/auth/login', credentials),
};

// Services API calls
export const servicesAPI = {
  getAll: () => api.get('/services'),
  getProviderServices: (providerId: number) => api.get(`/services/provider/${providerId}`),
  getById: (id: number) => api.get(`/services/${id}`),
  create: (serviceData: any) => api.post('/services', serviceData),
  update: (id: number, serviceData: any) => api.put(`/services/${id}`, serviceData),
  delete: (id: number) => api.delete(`/services/${id}`),
};

// Users API calls
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData: any) => api.put('/users/profile', userData),
};


export const reviewsAPI = {
  getByServiceId: (serviceId: number) => api.get(`/reviews/service/${serviceId}`),
  create: (reviewData: any) => api.post('/reviews', reviewData),
  delete: (id: number) => api.delete(`/reviews/${id}`),
  
};


// Bookings API calls
export const bookingsAPI = {
  // Get bookings (user gets their own, provider gets all)
  getAll: () => api.get('/Bookings'),
  
  // Get bookings for a specific user
  getUserBookings: (userId: number) => api.get(`/Bookings/user/${userId}`),
  
  // Get bookings for a specific provider
  getProviderBookings: (providerId: number) => api.get(`/Bookings/provider/${providerId}`),

  // Get single booking by ID
  getById: (id: number) => api.get(`/Bookings/${id}`),
  
  // Create new booking
   create: (data: any) => api.post('/Bookings', data), // Send the DTO directly
   
  
  // Update booking status
  updateStatus: (bookingId: number, status: string) => 
    api.put(`/Bookings/${bookingId}/status`, { status }),
  
  // Cancel booking
  cancel: (bookingId: number) => 
    api.put(`/Bookings/${bookingId}/status`, { status: 'cancelled' }),

  
  // Get booking statistics
  getStats: (providerId?: number) => {
    const url = providerId ? `/Bookings/stats?providerId=${providerId}` : '/Bookings/stats';
    return api.get(url);
  }
};
export default api;