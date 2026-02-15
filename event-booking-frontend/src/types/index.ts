// User types
export interface User {
  id: number;
  userId: number; 
  name: string;
  email: string;
  role: 'User' | 'Provider' | 'Admin';
  phone?: string;
  address?: string;
  profilePhoto?: string;
  createdAt: string;
}

// Service types
export interface Service {
  serviceId: number;
  title: string;
  description: string;
  category: string;
  price: number;
  location: string;
  images: string[];
  avgRating: number;
  providerId: number;
  providerName: string;
  isActive: boolean;
  createdAt: string;
}
export interface Review {
  reviewId: number;
  userId: number;
  userName: string;
  serviceId: number;
  rating: number;
  comment: string;
  createdAt: string;
  status: 'completed'; 
}

// Booking types
export interface Booking {
  bookingId: number;
  userId: number;
  serviceId: number;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  hourlyRate: number;    
  totalAmount: number;   
  createdAt: string;
}

// Form data types
export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'User' | 'Provider';
  phone?: string;
  address?: string;
}

export interface LoginData {
  email: string;
  password: string;
}


export interface BookingWithDetails extends Booking {
  serviceTitle: string;
  serviceCategory: string;
  providerName: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  serviceImages?: string[];
}

export interface BookingStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  totalRevenue: number;
  upcomingBookings: number;
}

export interface BookingFiltersType {
  status?: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'all';
  dateFrom?: string;
  dateTo?: string;
  serviceId?: number;
  searchTerm?: string;
}