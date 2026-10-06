import { useState, useEffect } from 'react';
import { Styles } from './components/Styles';
import { Nav } from './components/Nav';
import { BookingModal } from './components/BookingModal';
import { ReviewModal } from './components/ReviewModal';
import { Home } from './pages/Home';
import { Browse } from './pages/Browse';
import { Profile } from './pages/Profile';
import { Auth } from './pages/Auth';
import { StudentDash } from './pages/StudentDash';
import { TutorDash } from './pages/TutorDash';
import { api } from './services/api';
import { calcRating } from './utils';

export default function App() {
  const [view, setView] = useState('home');
  const [authMode, setAuthMode] = useState('login');
  const [authRole, setAuthRole] = useState('student');
  const [currentUser, setCurrentUser] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [bookModal, setBookModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [filters, setFilters] = useState({ subject:'', expertise:'', minRate:'', maxRate:'', minRating:'', day:'' });
  const [loading, setLoading] = useState(true);

  // Load tutors and check for existing session
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Loading tutors...');
        const tData = await api.tutors.getAll();
        console.log('Tutors loaded:', tData.length);
        setTutors(tData);
        
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        if (token && user) {
          const userData = JSON.parse(user);
          const normalizedUser = {
            ...userData,
            _id: userData._id || userData.id,
            id: userData.id || userData._id,
          };
          setCurrentUser(normalizedUser);
          
          // Load user-specific data
          if (normalizedUser.role === 'student') {
            const bData = await api.bookings.getByStudent(normalizedUser._id);
            setBookings(bData);
          } else {
            const bData = await api.bookings.getByTutor(normalizedUser._id);
            setBookings(bData);
          }
        }
      } catch (err) {
        console.error('Failed to load data:', err);
        notify('Failed to load tutors. Please check your connection.', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Load reviews when tutors change
  useEffect(() => {
    const loadReviews = async () => {
      try {
        const allReviews = [];
        for (const tutor of tutors) {
          const tReviews = await api.reviews.getByTutor(tutor._id);
          allReviews.push(...tReviews);
        }
        setReviews(allReviews);
      } catch (err) {
        console.error('Failed to load reviews:', err);
      }
    };
    if (tutors.length > 0) loadReviews();
  }, [tutors]);

  const notify = (msg, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500);
  };

  const go = v => setView(v);

  const handleNav = v => {
    if (v === 'auth-login') { setAuthMode('login'); go('auth'); return; }
    if (v === 'auth-register') { setAuthMode('register'); go('auth'); return; }
    
    // Ensure tutors are loaded when navigating to browse
    if (v === 'browse' && tutors.length === 0) {
      api.tutors.getAll().then(tData => setTutors(tData)).catch(err => console.error('Failed to load tutors:', err));
    }
    
    go(v);
  };

  const filteredTutors = tutors.filter(t => {
    const tutorReviews = reviews.filter(r => r.tutorId === t._id);
    const { avg } = calcRating(tutorReviews, t._id);
    if (filters.subject && !t.subjects.includes(filters.subject)) return false;
    if (filters.expertise && t.expertise !== filters.expertise) return false;
    if (filters.maxRate && t.hourlyRate > Number(filters.maxRate)) return false;
    if (filters.minRate && t.hourlyRate < Number(filters.minRate)) return false;
    if (filters.minRating && avg < Number(filters.minRating)) return false;
    if (filters.day && !t.slots.some(s => {
      const slotDay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][s.date.getDay()];
      return slotDay === filters.day && s.available && !s.bookedBy;
    })) return false;
    return true;
  }).sort((a, b) => {
    const aReviews = reviews.filter(r => r.tutorId === a._id);
    const bReviews = reviews.filter(r => r.tutorId === b._id);
    return calcRating(bReviews, b._id).avg - calcRating(aReviews, a._id).avg;
  });

  const handleLogin = async (email, password) => {
    try {
      const { user, token } = await api.auth.login(email, password);
      const normalizedUser = {
        ...user,
        _id: user._id || user.id,
        id: user.id || user._id,
      };
      setCurrentUser(normalizedUser);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      
      // Reload tutors to ensure they're available for browsing
      console.log('Reloading tutors on login...');
      const tData = await api.tutors.getAll();
      console.log('Tutors reloaded:', tData.length);
      setTutors(tData);
      
      if (normalizedUser.role === 'student') {
        const bData = await api.bookings.getByStudent(normalizedUser._id);
        setBookings(bData);
      } else {
        const bData = await api.bookings.getByTutor(normalizedUser._id);
        setBookings(bData);
      }
      
      go(normalizedUser.role === 'tutor' ? 'tutor-dash' : 'student-dash');
      notify(`Welcome back, ${normalizedUser.name.split(' ')[0]}!`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleRegister = async (data) => {
    try {
      const { user, token } = await api.auth.register({ ...data, role: authRole });
      const normalizedUser = {
        ...user,
        _id: user._id || user.id,
        id: user.id || user._id,
      };
      setCurrentUser(normalizedUser);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      
      // Reload tutors to include new tutor
      const tData = await api.tutors.getAll();
      setTutors(tData);
      
      go(authRole === 'tutor' ? 'tutor-dash' : 'student-dash');
      notify(`Welcome to Tutora, ${data.name.split(' ')[0]}! 🎉`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setBookings([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    go('home');
    notify('Signed out successfully');
  };

    const handleUpdateProfile = async (fields) => {
    try {
      // PATCH /api/tutors/profile — identified by JWT, no ID in URL needed
      const updated = await api.tutors.updateProfile(fields);
      const ownerId = currentUser._id || currentUser.id;

      // Sync tutors list so the profile page also reflects changes instantly
      setTutors(prev =>
        prev.map(t => (t._id || t.id) === ownerId ? { ...t, ...updated } : t)
      );

      setCurrentUser(prev => {
        const next = { ...prev, ...updated };
        localStorage.setItem('user', JSON.stringify(next));
        return next;
      });

      notify('✓ Settings saved successfully');
    } catch (err) {
      notify(err.message || 'Failed to save settings', 'error');
    }
  };

  const handleBook = async (tutor, slot) => {
    try {
      const booking = await api.bookings.create({
        tutorId: tutor._id,
        studentId: currentUser._id,
        studentName: currentUser.name,
        date: slot.date,
        time: slot.time,
        duration: slot.duration
      });
      
      setBookings(prev => [...prev, booking]);

      // Re-fetch only the booked tutor instead of reloading every tutor.
      const updatedTutor = await api.tutors.getById(tutor._id);
      setTutors(prev => prev.map(t => (t._id === tutor._id || t.id === tutor._id) ? updatedTutor : t));
      
      setBookModal(null);
      notify(`✓ Session booked with ${tutor.name} on ${slot.date.toLocaleDateString()} at ${slot.time}`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleReview = async (booking, rating, comment) => {
    try {
      const review = await api.reviews.create({
        tutorId: booking.tutorId,
        studentName: currentUser.name,
        bookingId: booking._id,
        rating,
        comment
      });
      
      setReviews(prev => [...prev, review]);
      setBookings(prev => prev.map(b => b._id === booking._id ? { ...b, reviewed: true } : b));
      setReviewModal(null);
      notify('Review submitted — thank you! ⭐');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const selectedTutor = tutors.find(t => t._id === selectedId || t.id === selectedId);

  if (loading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: '#E2DFFA' }}>Loading...</div>;
  }

  return (
    <>
      <Styles />

      <div style={{ position:"fixed",top:16,right:16,zIndex:9999,display:"flex",flexDirection:"column",gap:10,pointerEvents:"none" }}>
        {toasts.map(t => (
          <div key={t.id} style={{ background:t.type === 'error' ? '#1E0C0C' : '#0C1E12',border:`1px solid ${t.type === 'error' ? 'rgba(224,82,82,.55)' : 'rgba(76,175,125,.55)'}`,color:t.type === 'error' ? '#F09090' : '#80D4A0',padding:"14px 20px",borderRadius:10,fontSize:14,fontWeight:500,maxWidth:340,animation:"tin .3s ease",boxShadow:"0 8px 28px rgba(0,0,0,.55)" }}>
            {t.msg}
          </div>
        ))}
      </div>

      {bookModal && <BookingModal tutor={bookModal.tutor} slot={bookModal.slot} onConfirm={handleBook} onClose={() => setBookModal(null)} />}
      {reviewModal && <ReviewModal booking={reviewModal} onSubmit={handleReview} onClose={() => setReviewModal(null)} />}

      <Nav user={currentUser} onLogout={handleLogout} onNav={handleNav} />

      {view === 'home' && <Home onNav={handleNav} tutors={tutors.slice(0,3)} reviews={reviews} />}

      {view === 'auth' && (
        <Auth mode={authMode} setMode={setAuthMode} role={authRole} setRole={setAuthRole}
          onLogin={handleLogin} onRegister={handleRegister} />
      )}

      {view === 'browse' && (
        <Browse tutors={filteredTutors} filters={filters} setFilters={setFilters} reviews={reviews}
          onSelectTutor={id => { setSelectedId(id); go('profile'); }} />
      )}

      {view === 'profile' && selectedTutor && (
        <Profile tutor={selectedTutor} reviews={reviews.filter(r => r.tutorId === selectedTutor._id)}
          onBook={slot => {
            if (!currentUser) { setAuthMode('login'); go('auth'); return; }
            setBookModal({ tutor: selectedTutor, slot });
          }}
          currentUser={currentUser}
          onBack={() => go('browse')}
          onAuthRequired={() => { setAuthMode('login'); go('auth'); }}
        />
      )}

      {view === 'student-dash' && currentUser && (
        <StudentDash user={currentUser}
          bookings={bookings}
          tutors={tutors}
          onReview={b => setReviewModal(b)}
          onBrowse={() => go('browse')}
          onViewTutor={id => { setSelectedId(id); go('profile'); }}
        />
      )}

      {view === 'tutor-dash' && currentUser && (
        <TutorDash user={currentUser} tutor={selectedTutor || tutors.find(t => t._id === currentUser._id || t._id === currentUser.id || t.id === currentUser._id || t.id === currentUser.id) || currentUser}
          bookings={bookings}
          reviews={reviews.filter(r => r.tutorId === currentUser._id || r.tutorId === currentUser.id)}
          onUpdateSlot={async (slotId) => {
            try {
              const ownerId = currentUser._id || currentUser.id;
              const updated = await api.tutors.updateSlot(ownerId, slotId);
              setTutors(prev => prev.map(t => t._id === ownerId || t.id === ownerId ? updated : t));
              notify('Slot updated');
            } catch (err) {
              notify(err.message, 'error');
            }
          }}
          onUpdateAvailability={async (availability) => {
            try {
              const ownerId = currentUser._id || currentUser.id;
              const updated = await api.tutors.updateAvailability(ownerId, availability);
              setTutors(prev => prev.map(t => t._id === ownerId || t.id === ownerId ? updated : t));
              notify('Availability updated');
            } catch (err) {
              notify(err.message, 'error');
            }
          }}
          onUpdateProfile={handleUpdateProfile}
        />
      )}
    </>
  );
}
