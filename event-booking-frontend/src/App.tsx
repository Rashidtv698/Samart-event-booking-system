import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import './index.css';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import ProviderDashboard from './pages/provider/Dashboard';
import AddService from './pages/provider/AddService';
import ProtectedRoute from './components/ProtectedRoute';
import { Navigate } from 'react-router-dom';
import BookingsPage from './pages/BookingsPage';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Profile from './pages/profile';



function App() {
  return (
    <>
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route 
  path="/provider" 
  element={
    <div>
     
      <ProtectedRoute>
        <ProviderDashboard />
      </ProtectedRoute>
    </div>
  } 
/>
            <Route 
  path="/provider/add-service" 
  element={
    <ProtectedRoute>
      <AddService />
    </ProtectedRoute>
  } 
/>
            <Route path="*" element={<Navigate to="/" />} />  
            <Route 
  path="/bookings" 
  element={
    <ProtectedRoute>
      <BookingsPage />
    </ProtectedRoute>
  } 
/>
    </Routes>
        </div>
      </Router>
    </AuthProvider>
     <ToastContainer
  position="top-right"
  autoClose={3000}
  hideProgressBar={false}
  newestOnTop={false}
  closeOnClick
  rtl={false}
  pauseOnFocusLoss
  draggable
  pauseOnHover
  theme="light"
  aria-label="Notification" // Add this line
/>
    </>
  );
}
export default App;