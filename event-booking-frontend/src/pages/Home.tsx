import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { servicesAPI } from '../services/api';
import { Search, MapPin, Calendar, Star, ChevronRight, Filter, TrendingUp, Users } from 'lucide-react';

interface Service {
  serviceId: number;
  title: string;
  description: string;
  price: number;
  avgRating: number;
  category: string;
  location: string;
  providerName: string;
  images: string[];
  isActive: boolean;
  createdAt: string;
}

const Home: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const categories = ['All', 'Photography', 'Catering', 'Venue', 'Decorations', 'Entertainment'];

  const categoryIcons: Record<string, string> = {
    'All': '📋',
    'Photography': '📸',
    'Catering': '🍽️',
    'Venue': '🏛️',
    'Decorations': '🎨',
    'Entertainment': '🎤'
  };

  const categoryColors: Record<string, string> = {
    'All': 'bg-gray-100 text-gray-600 hover:bg-gray-200',
    'Photography': 'bg-blue-100 text-blue-600 hover:bg-blue-200',
    'Catering': 'bg-green-100 text-green-600 hover:bg-green-200',
    'Venue': 'bg-purple-100 text-purple-600 hover:bg-purple-200',
    'Decorations': 'bg-pink-100 text-pink-600 hover:bg-pink-200',
    'Entertainment': 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
  };

  useEffect(() => {
    fetchFeaturedServices();
  }, []);

  const fetchFeaturedServices = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await servicesAPI.getAll();
      const allServices = response.data;
      
      // Filter active services and get top-rated ones (highest avgRating)
      const activeServices = allServices.filter((service: Service) => service.isActive);
      
      // Sort by rating and get top 6
      const topRatedServices = activeServices
        .sort((a: Service, b: Service) => b.avgRating - a.avgRating)
        .slice(0, 3);
      
      setFeaturedServices(topRatedServices);
      
    } catch (err: any) {
      console.error('Error fetching featured services:', err);
      setError('Failed to load featured services');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigateToServices({ search: searchQuery });
    }
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    if (category === 'All') {
      navigateToServices({});
    } else {
      navigateToServices({ category });
    }
  };

  const navigateToServices = (params: { search?: string; category?: string }) => {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.category && params.category !== 'All') queryParams.append('category', params.category);
    
    const queryString = queryParams.toString();
    window.location.href = `/services${queryString ? `?${queryString}` : ''}`;
  };

  const getCategoryServiceCount = (category: string): number => {
    if (category === 'All') return featuredServices.length;
    return featuredServices.filter(service => 
      service.category.toLowerCase() === category.toLowerCase()
    ).length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24">
          <div className="text-center lg:text-left lg:flex lg:items-center lg:justify-between">
            <div className="lg:w-1/2">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Book Event Services
                <br />
                <span className="text-blue-600">Effortlessly</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl">
                Find and book photographers, caterers, venues, and more for your perfect event.
                All in one platform.
              </p>
              
              {/* Search Bar */}
              <div className="mb-8 max-w-2xl mx-auto lg:mx-0">
                <form onSubmit={handleSearch} className="relative">
                  <div className="relative flex items-center bg-white rounded-xl shadow-lg p-2">
                    <Search className="h-5 w-5 text-gray-400 ml-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search for services, venues, photographers..."
                      className="w-full px-4 py-3 text-gray-700 bg-transparent border-none focus:outline-none focus:ring-0"
                    />
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center"
                    >
                      <Search className="h-5 w-5 mr-2" />
                      Search
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 justify-center lg:justify-start">
                    <span className="text-sm text-gray-500">Popular:</span>
                    {['Wedding', 'Corporate', 'Birthday', 'Photographer'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full transition-colors"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </form>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/services"
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center group"
                >
                  Browse All Services
                  <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                
                {!isAuthenticated && (
                  <Link
                    to="/register"
                    className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold border border-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center"
                  >
                    Sign Up Free
                  </Link>
                )}
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="lg:w-1/2 mt-12 lg:mt-0">
              <div className="relative">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 shadow-2xl transform rotate-3">
                  <div className="bg-white rounded-xl p-6 transform -rotate-3 shadow-lg">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-gray-900">Premium Service Booking</h3>
                        <p className="text-sm text-gray-500">Book your dream event today</p>
                      </div>
                      <div className="flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-full">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="ml-1 font-semibold">4.9/5</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-blue-500 mr-2" />
                        <span className="text-sm">Flexible Dates</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-5 w-5 text-green-500 mr-2" />
                        <span className="text-sm">100+ Locations</span>
                      </div>
                    </div>
                    
                    <div className="relative h-48 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-4xl mb-2">🎉</div>
                          <p className="font-semibold text-gray-900">Your Perfect Event</p>
                          <p className="text-sm text-gray-600">Starts Here</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Find the perfect service for your event from our curated categories
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryClick(category)}
                className={`${categoryColors[category]} rounded-xl p-4 text-center hover:transform hover:scale-105 transition-all duration-200 hover:shadow-lg cursor-pointer flex flex-col items-center justify-center ${
                  selectedCategory === category ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                }`}
              >
                <div className="text-3xl mb-2">{categoryIcons[category]}</div>
                <div className="font-semibold text-sm mb-1">{category}</div>
                <div className="text-xs opacity-75">
                  {getCategoryServiceCount(category)} services
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Services */}
     
<div className="py-16 bg-gray-50">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="flex justify-between items-center mb-12">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Top-Rated Services</h2>
        <p className="text-gray-600">Most popular services based on customer ratings</p>
      </div>
      <Link
        to="/services"
        className="text-blue-600 hover:text-blue-800 font-semibold flex items-center group"
      >
        View All Services
        <ChevronRight className="h-5 w-5 ml-1 group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>

    {loading ? (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    ) : error ? (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">{error}</div>
        <button
          onClick={fetchFeaturedServices}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    ) : featuredServices.length === 0 ? (
      <div className="text-center py-12">
        <div className="text-gray-400 text-4xl mb-4">📋</div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No services available</h3>
        <p className="text-gray-600">Check back soon for new service listings</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {featuredServices.slice(0, 3).map((service) => (
          <div key={service.serviceId} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="h-48 overflow-hidden relative">
              {service.images && service.images.length > 0 ? (
                <img
                  src={service.images[0]}
                  alt={service.title}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-blue-100 to-purple-100 flex items-center justify-center">
                  <div className="text-4xl">{categoryIcons[service.category] || '🎉'}</div>
                </div>
              )}
              <div className="absolute top-4 left-4">
                <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  {service.category}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{service.title}</h3>
                <div className="text-2xl font-bold text-blue-600">${service.price}<span className="text-sm text-gray-500">/hr</span></div>
              </div>
              
              <div className="flex items-center text-sm text-gray-500 mb-3">
                <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                <span className="truncate">{service.location}</span>
              </div>
              
              <p className="text-gray-600 mb-4 line-clamp-2">{service.description}</p>
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= Math.floor(service.avgRating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="ml-2 font-semibold">{service.avgRating.toFixed(1)}</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Users className="h-4 w-4 mr-1" />
                  <span className="truncate max-w-[100px]">{service.providerName}</span>
                </div>
              </div>
              
              <Link
                to={`/services/${service.serviceId}`}
                className="block w-full bg-blue-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Book Now
              </Link>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
</div>

      {/* Provider CTA */}
      {!isAuthenticated  ? (
        <div className="py-16 bg-gradient-to-r from-green-600 to-blue-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Are You a Service Provider?
            </h2>
            <p className="text-blue-100 text-xl mb-8">
              Join our platform and reach thousands of customers looking for event services.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to={isAuthenticated ? "/provider/dashboard" : "/register?type=provider"}
                className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
              >
                Become a Provider
              </Link>
              <Link
                to="/about"
                className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* Main CTA Section */}
      <div className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to Create Your Perfect Event?
          </h2>
          <p className="text-blue-100 text-xl mb-8">
            Join thousands of satisfied customers who've booked their dream events with us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/services"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Browse Services
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Create Free Account
              </Link>
            )}
          </div>
          <div className="mt-8 text-blue-200 text-sm">
            <p>No hidden fees • Cancel anytime • 24/7 Support</p>
          </div>
        </div>
      </div>

      {/* Footer Section */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} EventBook. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;