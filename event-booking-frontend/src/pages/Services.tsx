import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Star, MapPin, ChevronDown, Grid, List, Calendar } from 'lucide-react';
import { servicesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Service {
  serviceId: number;
  title: string;
  description: string;
  category: string;
  price: number;
  location: string;
  avgRating: number;
  images: string[];
  providerName: string;
  isActive: boolean;
}

const Services: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
   
  useEffect(() => {
    fetchServices();
  }, [user]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      if (user?.role === 'Provider') {
        const response = await servicesAPI.getProviderServices(user.id || user.userId);
        setServices(response.data);
      } else {
        const response = await servicesAPI.getAll();
        setServices(response.data);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', 'Photography', 'Catering', 'Venue', 'Decorations', 'Entertainment'];

  const filteredServices = services.filter(service => {
    const matchesSearch = service.title.toLowerCase().includes(search.toLowerCase()) ||
                         service.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !category || category === 'All' || service.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/30 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Discover Amazing <span className="text-blue-600">Event Services</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-3xl">
            Browse and book from our curated list of premium event services. Find the perfect match for your occasion.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-10 bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search services, venues, photographers..."
                className="w-full pl-10 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-300 transition-colors"
              />
            </div>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="appearance-none w-full md:w-48 pl-10 pr-10 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-300 transition-colors cursor-pointer bg-white"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Quick Category Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!category ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              All Services
            </button>
            {categories.slice(1).map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(category === cat ? '' : cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${category === cat ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {filteredServices.length} Services Found
            </h2>
            <p className="text-gray-500 text-sm">
              {search && `Search results for "${search}"`}
              {category && category !== 'All' && ` in ${category}`}
            </p>
          </div>
          
          {user?.role === 'Provider' && (
            <Link
              to="/provider/add-service"
              className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
            >
              <span className="text-lg mr-2">+</span>
              Add New Service
            </Link>
          )}
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center">
              <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-600 border-t-transparent"></div>
            </div>
            <p className="mt-6 text-gray-600 text-lg">Loading amazing services for you...</p>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="text-gray-300 text-8xl mb-6">🔍</div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">No services found</h3>
            <p className="text-gray-600 max-w-md mx-auto mb-8">
              {search 
                ? `We couldn't find any services matching "${search}"`
                : "Try adjusting your search filters to find what you're looking for"}
            </p>
            <button
              onClick={() => { setSearch(''); setCategory(''); }}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map(service => (
              <div 
                key={service.serviceId} 
                className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-gray-100"
              >
                <Link to={`/services/${service.serviceId}`} className="block">
                  <div className="relative h-56 bg-gradient-to-br from-blue-50 to-purple-50 overflow-hidden">
                    {service.images && service.images.length > 0 ? (
                      <img
                        src={service.images[0]}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-6xl opacity-20">{service.category === 'Photography' ? '📸' : 
                          service.category === 'Catering' ? '🍽️' : 
                          service.category === 'Venue' ? '🏛️' : 
                          service.category === 'Decorations' ? '🎨' : 
                          service.category === 'Entertainment' ? '🎤' : '🎉'}</div>
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        service.category === 'Photography' ? 'bg-blue-500 text-white' :
                        service.category === 'Catering' ? 'bg-green-500 text-white' :
                        service.category === 'Venue' ? 'bg-purple-500 text-white' :
                        service.category === 'Decorations' ? 'bg-pink-500 text-white' :
                        service.category === 'Entertainment' ? 'bg-yellow-500 text-white' :
                        'bg-gray-500 text-white'
                      }`}>
                        {service.category}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4">
                      <span className="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-lg font-bold text-blue-700 shadow-sm">
                        ${service.price}<span className="text-sm text-gray-500">/hr</span>
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {service.title}
                      </h3>
                    </div>
                    
                    <p className="text-gray-600 mb-5 line-clamp-2 text-sm leading-relaxed">
                      {service.description}
                    </p>
                    
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center bg-yellow-50 px-3 py-1.5 rounded-lg">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="ml-1.5 font-semibold text-gray-900">{service.avgRating.toFixed(1)}</span>
                          <span className="ml-1 text-gray-500 text-sm">/5</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <MapPin className="h-4 w-4 text-gray-400 mr-1.5" />
                          <span className="text-sm truncate max-w-[100px]">{service.location}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {service.providerName.charAt(0)}
                        </div>
                        <span className="ml-3 text-sm text-gray-700 font-medium">{service.providerName}</span>
                      </div>
                      <span className="text-blue-600 font-semibold text-sm group-hover:text-blue-700 transition-colors">
                        View Details →
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Footer Note */}
        {!loading && filteredServices.length > 0 && (
          <div className="mt-12 text-center">
            <div className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 rounded-2xl border border-blue-100">
              <Calendar className="h-5 w-5 text-blue-600" />
              <p className="text-gray-700">
                Need help choosing? <Link to="/contact" className="text-blue-600 font-semibold hover:text-blue-800">Contact our event specialists</Link>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Services;