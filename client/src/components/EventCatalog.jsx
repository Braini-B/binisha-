import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Clock, Award, Users, Filter, CheckCircle2, Globe, Sparkles } from 'lucide-react';

const CATEGORIES = ['All', 'Environment', 'Education', 'Health', 'Disaster Relief', 'Animal Welfare', 'Community', 'Technology'];

export default function EventCatalog({ onSelectEvent }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [remoteOnly, setRemoteOnly] = useState(false);

  const fetchEvents = () => {
    setLoading(true);
    let queryParams = new URLSearchParams();
    if (selectedCategory !== 'All') queryParams.append('category', selectedCategory);
    if (search) queryParams.append('search', search);
    if (remoteOnly) queryParams.append('isRemote', 'true');

    fetch(`/api/events?${queryParams.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setEvents(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching events:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEvents();
  }, [selectedCategory, remoteOnly]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  return (
    <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            Volunteer Opportunities
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Browse upcoming community projects and make an impact today.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative min-w-[280px] sm:min-w-[340px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, skills, or locations..."
            className="w-full bg-slate-900/90 border border-slate-800 text-slate-100 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-500"
          />
        </form>
      </div>

      {/* Category Pills & Remote Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 cursor-pointer bg-slate-900/90 px-3.5 py-1.5 rounded-xl border border-slate-800 text-xs font-medium text-slate-300 hover:border-slate-700">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => setRemoteOnly(e.target.checked)}
            className="rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
          />
          <Globe className="w-3.5 h-3.5 text-indigo-400" />
          Remote / Online Only
        </label>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="glass-card rounded-2xl p-4 h-96 animate-pulse bg-slate-900/40" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center max-w-lg mx-auto my-12 border border-slate-800">
          <Filter className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No Events Found</h3>
          <p className="text-xs text-slate-400 mt-1">
            Try adjusting your search terms or category filter to discover more volunteer opportunities.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearch('');
              setRemoteOnly(false);
            }}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const orgName = event.organization?.organizationName || event.organizationName || event.organization?.name || 'Partner Org';
            const capacityRatio = Math.min(100, Math.round(((event.registeredCount || 0) / (event.capacity || 20)) * 100));

            return (
              <div
                key={event._id}
                className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between border border-slate-800/80 group cursor-pointer"
                onClick={() => onSelectEvent(event)}
              >
                <div>
                  {/* Event Thumbnail */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                    <img
                      src={event.image || 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800'}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                    
                    {/* Category Badge */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-[11px] font-semibold text-indigo-300 border border-indigo-500/30">
                        {event.category}
                      </span>
                      {event.isRemote && (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 backdrop-blur-md text-[11px] font-semibold text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Remote
                        </span>
                      )}
                    </div>

                    {/* Hours Credit Badge */}
                    <div className="absolute bottom-3 right-3 px-3 py-1 bg-indigo-600/90 backdrop-blur-md text-white font-bold text-xs rounded-lg shadow-lg flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-300" />
                      +{event.hours || 4} hrs
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[11px] font-medium text-slate-400">By</span>
                      <span className="text-xs font-semibold text-slate-200 truncate">{orgName}</span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-2 leading-snug">
                      {event.title}
                    </h3>

                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {event.description}
                    </p>

                    {/* Details Info List */}
                    <div className="mt-4 space-y-2 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                        <span>
                          {new Date(event.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          • {event.startTime || '09:00 AM'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>

                    {/* Skills required pills */}
                    {event.requiredSkills && event.requiredSkills.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {event.requiredSkills.slice(0, 3).map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 text-[10px] font-medium bg-slate-900 text-slate-400 rounded-md border border-slate-800"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Progress & Apply Button */}
                <div className="px-5 pb-5 pt-2 border-t border-slate-800/40">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-indigo-400" />
                      Spots Filled:
                    </span>
                    <span className="font-semibold text-slate-200">
                      {event.registeredCount || 0} / {event.capacity || 20}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-4">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300"
                      style={{ width: `${capacityRatio}%` }}
                    />
                  </div>

                  <button className="w-full py-2.5 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold rounded-xl border border-indigo-500/30 transition-all flex items-center justify-center gap-1.5 group-hover:bg-indigo-600 group-hover:text-white">
                    View Details & Apply
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
