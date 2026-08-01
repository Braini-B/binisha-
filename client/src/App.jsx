import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import EventCatalog from './components/EventCatalog';
import EventDetailModal from './components/EventDetailModal';
import VolunteerDashboard from './components/VolunteerDashboard';
import OrganizationDashboard from './components/OrganizationDashboard';
import AdminDashboard from './components/AdminDashboard';
import CreateEventModal from './components/CreateEventModal';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';

function MainApp() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('explore'); // 'explore', 'dashboard', 'analytics'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenCreateEvent={() => setShowCreateEventModal(true)}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {activeTab === 'explore' && (
          <>
            <HeroSection
              onExplore={() => {
                const element = document.getElementById('catalog');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              onHostEvent={() => {
                if (!user) {
                  setShowAuthModal(true);
                } else {
                  setShowCreateEventModal(true);
                }
              }}
            />
            <div id="catalog">
              <EventCatalog onSelectEvent={(evt) => setSelectedEvent(evt)} />
            </div>
          </>
        )}

        {activeTab === 'dashboard' && (
          <>
            {user?.role === 'organization' ? (
              <OrganizationDashboard onCreateEvent={() => setShowCreateEventModal(true)} />
            ) : user?.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <VolunteerDashboard />
            )}
          </>
        )}

        {activeTab === 'analytics' && <AdminDashboard />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Event Detail & Application Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onApplied={() => {
            // Refresh logic if needed
          }}
        />
      )}

      {/* Create Event Modal */}
      {showCreateEventModal && (
        <CreateEventModal
          onClose={() => setShowCreateEventModal(false)}
          onCreated={() => {
            setActiveTab('explore');
          }}
        />
      )}

      {/* Auth Sign In / Register Modal */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
