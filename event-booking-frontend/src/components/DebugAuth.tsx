import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const DebugAuth: React.FC = () => {
  const { user, token, isAuthenticated, isLoading } = useAuth();

  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg text-sm z-50">
      <h3 className="font-bold mb-2">Auth Debug:</h3>
      <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
      <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
      <div>Token exists: {token ? 'Yes' : 'No'}</div>
      <div>User: {user ? user.name : 'None'}</div>
      <div>Role: {user?.role}</div>
      <div>LocalStorage token: {localStorage.getItem('token') ? 'Exists' : 'None'}</div>
      <div>LocalStorage user: {localStorage.getItem('user') ? 'Exists' : 'None'}</div>
    </div>
  );
};

export default DebugAuth;