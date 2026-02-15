import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { bookingsAPI, reviewsAPI, usersAPI } from '../services/api';
import { User } from '../types';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  Edit, 
  Save, 
  X, 
  Shield, 
  Key, 
  Bell, 
  Camera,
  Link as LinkIcon,
  AlertCircle 
  , LogOut
} from 'lucide-react';
import { toast } from 'react-toastify';

const ProfilePage: React.FC = () => {
  const { user: authUser, updateProfile ,logout } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [editing, setEditing] = useState(false);
    const [apiError, setApiError] = useState<boolean>(false);
  const [bookings, setBookings] = useState(0);
  const navigate = useNavigate();
 

  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    address: '',
    profilePhoto: '',
  });

  useEffect(() => {
  const fetchData = async () => {
    if (authUser?.userId) {
      await fetchProfile();
      await fetchBookingCount();
    }
  };
  
  fetchData();
}, [authUser?.userId]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const fetchBookingCount = async () => {
    try {
      const response = await bookingsAPI.getUserBookings(authUser?.userId || 0);
      setBookings(response.data.length);
    } catch (error) {
      console.error('Error fetching booking count:', error);
      setBookings(0);
    }
  };

const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      setApiError(false);
      
      console.log('📡 Fetching profile from API...');
      
      try {
        const response = await usersAPI.getProfile();
        console.log('✅ API Response:', response.data);
        
        const userData: User = response.data;
        
        setProfile(userData);
        setEditForm({
          name: userData.name || '',
          phone: userData.phone || '',
          address: userData.address || '',
          profilePhoto: userData.profilePhoto || '',
        });
        
     
        
      } catch (apiError: any) {
        console.error('❌ API Error:', apiError);
        console.error('Error details:', {
          status: apiError.response?.status,
          data: apiError.response?.data,
          message: apiError.message
        });
        
        setApiError(true);
        
        // Check if we have auth user data to use as fallback
        if (authUser) {
          console.log('🔄 Falling back to auth user data:', authUser);
          
          const fallbackData: User = {
            id: authUser.userId,
            userId: authUser.userId,
            name: authUser.name || 'User',
            email: authUser.email || '',
            role: authUser.role || 'User',
            phone: authUser.phone || '',
            address: authUser.address || '',
            profilePhoto: authUser.profilePhoto || '',
            createdAt: authUser.createdAt || new Date().toISOString(),
          };
          
          setProfile(fallbackData);
          setEditForm({
            name: fallbackData.name,
            phone: fallbackData.phone || '',
            address: fallbackData.address || '',
            profilePhoto: fallbackData.profilePhoto || '',
          });
          
          setError('Profile API unavailable. Using basic profile information.');
          toast.warn('Profile API unavailable. Using basic information.');
        } else {
          throw new Error('No user data available');
        }
      }
      
    } catch (error: any) {
      console.error('💥 Critical error fetching profile:', error);
      setError('Failed to load profile. Please try again later.');
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    if (profile) {
      setEditForm({
        name: profile.name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        profilePhoto: profile.profilePhoto || '',
      });
    }
  };

  const handleSave = async () => {
    try {
      setError('');
      
      // Validate form
      if (!editForm.name.trim()) {
        toast.error('Name is required');
        return;
      }
      
      // Filter out empty values
      const updateData: any = {};
      if (editForm.name !== profile?.name) updateData.name = editForm.name;
      if (editForm.phone !== profile?.phone) updateData.phone = editForm.phone || null;
      if (editForm.address !== profile?.address) updateData.address = editForm.address || null;
      if (editForm.profilePhoto !== profile?.profilePhoto) updateData.profilePhoto = editForm.profilePhoto || null;
      
      // If no changes, just close editing
      if (Object.keys(updateData).length === 0) {
        toast.info('No changes detected');
        setEditing(false);
        return;
      }
      
      // Update profile via API
      const response = await usersAPI.updateProfile(updateData);
      const updatedProfile: User = response.data;
      
      // Update state
      setProfile(updatedProfile);
      if (updateProfile) {
        updateProfile(updatedProfile);
      }
      
      setEditing(false);
      toast.success('Profile updated successfully!');
      
    } catch (error: any) {
      console.error('Error updating profile:', error);
      
      if (error.response?.status === 400) {
        toast.error('Invalid profile data. Please check your inputs.');
      } else if (error.response?.status === 401) {
        toast.error('Please login again to update your profile');
      } else {
        toast.error('Failed to update profile');
      }
      
      setError('Failed to update profile');
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Unknown date';
    }
  };


  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      // In a real app, you would upload to a server and get back a URL
      // For now, we'll create a local URL for preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setEditForm(prev => ({ ...prev, profilePhoto: dataUrl }));
        
        if (!editing) {
          // If not in edit mode, save immediately
          setEditing(true);
          setTimeout(() => {
            handleSave();
          }, 100);
        }
      };
      reader.readAsDataURL(file);
      
      toast.info('Profile photo updated. Click Save to confirm.');
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Failed to upload photo');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Available</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={fetchProfile}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() => window.location.href = '/login'}
              className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your personal information and account settings</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0" />
              <div>
                <p className="text-yellow-800 font-medium">{error}</p>
                <p className="text-yellow-700 text-sm mt-1">Profile data loaded from cache</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              {/* Profile Photo Section */}
              <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 p-8">
                <div className="relative w-32 h-32 mx-auto">
                  <div className="w-full h-full rounded-full border-4 border-white/30 shadow-xl overflow-hidden">
                    {editForm.profilePhoto ? (
                      <img
                        src={editForm.profilePhoto}
                        alt={profile?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                        <span className="text-3xl font-bold text-white">
                          {getInitials(profile?.name || '')}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {editing && (
                    <label className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <Camera className="h-5 w-5 text-gray-700" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                
                <div className="text-center mt-6">
                  <h2 className="text-2xl font-bold text-white">{profile?.name}</h2>
                  <p className="text-blue-100 mt-1">
                    {profile?.role === 'Provider' ? 'Service Provider' : 
                     profile?.role === 'Admin' ? 'Administrator' : 'Customer'}
                  </p>
                </div>
              </div>

              {/* Profile Stats */}
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-xl">
                    <div className="text-2xl font-bold text-blue-600">{bookings}</div>
                    <div className="text-sm text-gray-600">Bookings</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-xl">
                    <div className="text-2xl font-bold text-green-600">0</div>
                    <div className="text-sm text-gray-600">Reviews</div>
                  </div>
                </div>

                {/* Account Info */}
                <div className="mt-6 space-y-4">
                  <div className="flex items-center">
                    <Mail className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-gray-900 font-medium">{profile?.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Member Since</p>
                      <p className="text-gray-900 font-medium">
                        {profile?.createdAt ? formatDate(profile.createdAt) : 'Unknown'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <Shield className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Account Type</p>
                      <p className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                        profile?.role === 'Provider' ? 'bg-green-100 text-green-800' :
                        profile?.role === 'Admin' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {profile?.role}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 space-y-3">
                  {editing ? (
                    <>
                      <button
                        onClick={handleSave}
                        className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 transition-all shadow-md"
                      >
                        <Save className="h-5 w-5 mr-2" />
                        Save Changes
                      </button>
                      <button
                        onClick={handleCancel}
                        className="w-full flex items-center justify-center px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                      >
                        <X className="h-5 w-5 mr-2" />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleEdit}
                        className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all shadow-md"
                      >
                        <Edit className="h-5 w-5 mr-2" />
                        Edit Profile
                      </button>
                      <button 
                        onClick={() => toast.info('This feature is coming soon!')}
                        className="w-full flex items-center justify-center px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                      >
                        <Key className="h-5 w-5 mr-2" />
                        Change Password
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Profile Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                <span className="text-sm text-gray-500 px-3 py-1 bg-gray-100 rounded-full">
                  User ID: #{profile?.userId}
                </span>
              </div>

              <div className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                  <div className="space-y-4">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <div className="flex items-center">
                          <UserIcon className="h-4 w-4 mr-2 text-gray-500" />
                          Full Name
                        </div>
                      </label>
                      {editing ? (
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                          placeholder="Enter your full name"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-xl text-gray-900">
                          {profile?.name}
                        </div>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 mr-2 text-gray-500" />
                          Phone Number
                        </div>
                      </label>
                      {editing ? (
                        <input
                          type="tel"
                          value={editForm.phone}
                          onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                          placeholder="+1 (555) 123-4567"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-xl text-gray-900">
                          {profile?.phone || 'Not provided'}
                        </div>
                      )}
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                          Address
                        </div>
                      </label>
                      {editing ? (
                        <textarea
                          value={editForm.address}
                          onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                          rows={3}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                          placeholder="Enter your address"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-xl text-gray-900 whitespace-pre-wrap">
                          {profile?.address || 'Not provided'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Links */}
                <div className="pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href="/bookings"
                      className="flex items-center p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors group"
                    >
                      <Calendar className="h-5 w-5 text-blue-600 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 group-hover:text-blue-600">My Bookings</div>
                        <div className="text-sm text-gray-600">View all appointments</div>
                      </div>
                    </a>
                    
                    <button 
                      onClick={() => toast.info('Notification settings coming soon!')}
                      className="flex items-center p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors group text-left"
                    >
                      <Bell className="h-5 w-5 text-purple-600 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 group-hover:text-purple-600">Notifications</div>
                        <div className="text-sm text-gray-600">Manage preferences</div>
                      </div>
                    </button>
                    
                    {profile?.role === 'Provider' && (
                      <a
                        href="/provider/dashboard"
                        className="flex items-center p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors group"
                      >
                        <LinkIcon className="h-5 w-5 text-green-600 mr-3" />
                        <div>
                          <div className="font-medium text-gray-900 group-hover:text-green-600">Provider Dashboard</div>
                          <div className="text-sm text-gray-600">Manage services</div>
                        </div>
                      </a>
                    )}
                    
                    <a
                      href="/services"
                      className="flex items-center p-4 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors group"
                    >
                      <div className="text-xl mr-3">🎯</div>
                      <div>
                        <div className="font-medium text-gray-900 group-hover:text-orange-600">Browse Services</div>
                        <div className="text-sm text-gray-600">Find event services</div>
                      </div>
                    </a>
                    <button 
                      onClick={() => handleLogout()}
                      className="flex items-center p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors group text-left"
                    >
                      <LogOut className="h-5 w-5 text-purple-600 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 group-hover:text-purple-600">Logout</div>
                        <div className="text-sm text-gray-600">Logout of your account</div>
                      </div>
                    </button>
                  </div>
                </div>


                {/* Account Security Note */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-100">
                  <div className="flex items-start">
                    <Shield className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Account Security</h4>
                      <p className="text-sm text-gray-600">
                        Your email address is used for account verification and communication. 
                        Please ensure it's up to date. For security reasons, email changes require verification.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;