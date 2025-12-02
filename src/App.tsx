import { useState, useEffect, useRef } from 'react';
import StudentManagement from './components/StudentManagement';
import type { Student } from './components/StudentManagement';
import ClassSchedule from './components/ClassSchedule';
import type { CalendarEvent } from './components/ClassSchedule';
import InstructorManagement from './components/InstructorManagement';
import type { Instructor } from './components/InstructorManagement';
import PaymentManagement from './components/PaymentManagement';
import type { Payment } from './components/PaymentManagement';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import LoginPage from './components/auth/LoginPage';
import SignupPage from './components/auth/SignupPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Bell, Search, User as UserIcon, LogOut, Settings as SettingsIcon } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

interface Activity {
  id: number;
  text: string;
}



const Sidebar = ({ activeTab, setActiveTab, setSelectedSearchTerm }: { activeTab: string, setActiveTab: (tab: string) => void, setSelectedSearchTerm: (term: string) => void }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', roles: ['admin', 'instructor', 'parent'] },
    { name: 'Class Schedule', roles: ['admin', 'instructor', 'parent'] },
    { name: 'Student Management', roles: ['admin', 'instructor'] },
    { name: 'Instructor Management', roles: ['admin'] },
    { name: 'Payment Management', roles: ['admin', 'parent'] },
    { name: 'Analytics', roles: ['admin'] },
    { name: 'Settings', roles: ['admin'] },
  ];

  const filteredItems = menuItems.filter(item => user?.role && item.roles.includes(user.role));

  return (
    <div className="w-64 bg-gray-800 text-white p-5 h-full fixed flex flex-col">
      <button
        onClick={() => {
          setActiveTab('Dashboard');
          setSelectedSearchTerm('');
        }}
        className="text-2xl font-bold mb-8 text-indigo-400 hover:text-indigo-300 transition-colors text-left w-full"
      >
        AMS Dashboard
      </button>
      <div className="mb-6 px-2">
        <p className="text-xs text-gray-400 uppercase">Logged in as</p>
        <p className="font-semibold text-white capitalize">{user?.role}</p>
        <p className="text-sm text-gray-400 truncate">{user?.name}</p>
      </div>
      <nav className="flex-1">
        <ul>
          {filteredItems.map((item) => (
            <li key={item.name} className="mb-3">
              <button
                onClick={() => {
                  setActiveTab(item.name);
                  setSelectedSearchTerm('');
                }}
                className={`w - full text - left block p - 2 rounded - lg hover: bg - gray - 700 transition duration - 150 ${activeTab === item.name ? 'bg-gray-700 text-indigo-400' : ''} `}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <button
        onClick={logout}
        className="flex items-center gap-2 text-gray-400 hover:text-white p-2 mt-auto hover:bg-gray-700 rounded-lg transition-colors"
      >
        <LogOut size={18} />
        Sign Out
      </button>
    </div>
  );
};

const Header = ({ setActiveTab, activities, onDeleteActivity, students, instructors, events, setSelectedSearchTerm }: { setActiveTab: (tab: string) => void, activities: Activity[], onDeleteActivity: (id: number) => void, students: Student[], instructors: Instructor[], events: CalendarEvent[], setSelectedSearchTerm: (term: string) => void }) => {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ type: string, id: number | string, title: string, subtext?: string }[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const notificationRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setHighlightedIndex(-1);
      return;
    }

    const lowerQuery = searchQuery.toLowerCase();
    const results: { type: string, id: number | string, title: string, subtext?: string }[] = [];

    // Search Students
    students.forEach(s => {
      if (s.name.toLowerCase().includes(lowerQuery) || s.parentContact.toLowerCase().includes(lowerQuery)) {
        results.push({ type: 'Student', id: s.id, title: s.name, subtext: s.parentContact });
      }
    });

    // Search Instructors
    instructors.forEach(i => {
      if (i.name.toLowerCase().includes(lowerQuery) || i.email.toLowerCase().includes(lowerQuery)) {
        results.push({ type: 'Instructor', id: i.id, title: i.name, subtext: i.email });
      }
    });

    // Search Classes
    events.forEach(e => {
      if (e.title.toLowerCase().includes(lowerQuery)) {
        results.push({ type: 'Class', id: e.id, title: e.title, subtext: new Date(e.start).toLocaleDateString() });
      }
    });

    setSearchResults(results.slice(0, 10)); // Limit to 10 results
    setHighlightedIndex(-1);
  }, [searchQuery, students, instructors, events]);

  const handleResultClick = (result: { type: string, id: number | string, title: string }) => {
    if (result.type === 'Student') setActiveTab('Student Management');
    if (result.type === 'Instructor') setActiveTab('Instructor Management');
    if (result.type === 'Class') setActiveTab('Class Schedule');

    setSelectedSearchTerm(result.title);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isSearchOpen || searchResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev < searchResults.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      handleResultClick(searchResults[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
    }
  };

  return (
    <header className="bg-white shadow-md p-4 flex justify-between items-center fixed top-0 left-64 right-0 z-10">
      <div className="relative" ref={searchRef}>
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsSearchOpen(true);
          }}
          onFocus={() => setIsSearchOpen(true)}
          onKeyDown={handleKeyDown}
          className="p-2 pl-10 border rounded-lg w-80 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

        {isSearchOpen && searchResults.length > 0 && (
          <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-lg shadow-lg py-1 border border-gray-100 max-h-96 overflow-y-auto z-20">
            {searchResults.map((result, index) => (
              <button
                key={`${result.type}-${result.id}-${index}`}
                onClick={() => handleResultClick(result)}
                className={`w-full text-left px-4 py-3 border-b border-gray-50 last:border-0 ${index === highlightedIndex ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
              >
                <p className="text-sm font-medium text-gray-900">{result.title}</p>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-xs text-gray-500">{result.subtext}</p>
                  <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">{result.type}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center space-x-4">
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 text-gray-600 hover:text-indigo-600 relative"
          >
            <Bell className="w-6 h-6" />
            {activities.length > 0 && (
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full ring-2 ring-white bg-red-400"></span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg py-1 border border-gray-100 max-h-96 overflow-y-auto">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">Notifications</p>
              </div>
              {activities.length === 0 ? (
                <div className="px-4 py-3 text-sm text-gray-500">No new notifications</div>
              ) : (
                activities.map((activity) => (
                  <div key={activity.id} className="px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0 flex justify-between items-start group">
                    <p className="text-sm text-gray-600 flex-1 mr-2">{activity.text}</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteActivity(activity.id);
                      }}
                      className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <span className="text-xs font-bold">✕</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="relative" ref={userRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white font-semibold cursor-pointer hover:bg-indigo-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <UserIcon size={20} />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 border border-gray-100">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
              {user?.role === 'admin' && (
                <button
                  onClick={() => {
                    setActiveTab('Settings');
                    setIsDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <SettingsIcon size={16} /> Settings
                </button>
              )}
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 flex items-center gap-2"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const DashboardContent = ({ students, events, activities, setActiveTab }: { students: Student[], events: CalendarEvent[], activities: Activity[], setActiveTab: (tab: string) => void }) => {
  const { user } = useAuth();

  // Calculate stats

  const totalStudents = students.length;
  const newRegistrations = students.filter(s => s.joinedDate.startsWith('2024')).length;
  const unpaidFees = 12;

  return (
    <div className="p-8">
      <h2 className="text-3xl font-semibold mb-6 text-gray-800">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div
          onClick={() => setActiveTab('Class Schedule')}
          className="bg-white p-6 rounded-xl shadow-lg border border-l-4 border-indigo-500 cursor-pointer hover:scale-105 transition-transform duration-200"
        >
          <p className="text-sm text-gray-500">Total Classes</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{events.length}</p>
        </div>

        {(user?.role === 'admin' || user?.role === 'instructor') && (
          <div
            onClick={() => setActiveTab('Student Management')}
            className="bg-white p-6 rounded-xl shadow-lg border border-l-4 border-green-500 cursor-pointer hover:scale-105 transition-transform duration-200"
          >
            <p className="text-sm text-gray-500">Total Students</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{totalStudents}</p>
          </div>
        )}

        {user?.role === 'admin' && (
          <div
            onClick={() => setActiveTab('Student Management')}
            className="bg-white p-6 rounded-xl shadow-lg border border-l-4 border-yellow-500 cursor-pointer hover:scale-105 transition-transform duration-200"
          >
            <p className="text-sm text-gray-500">New Registrations (2024)</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{newRegistrations}</p>
          </div>
        )}



        {(user?.role === 'admin' || user?.role === 'parent') && (
          <div
            onClick={() => setActiveTab('Payment Management')}
            className="bg-white p-6 rounded-xl shadow-lg border border-l-4 border-red-500 cursor-pointer hover:scale-105 transition-transform duration-200"
          >
            <p className="text-sm text-gray-500">Unpaid Fees</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{unpaidFees}</p>
          </div>
        )}
      </div>

      <div className='mt-8 bg-white p-6 rounded-xl shadow-lg min-h-64'>
        <h3 className='text-xl font-semibold mb-4'>Recent Activity</h3>
        {activities.length === 0 ? (
          <p className='text-gray-500'>No recent activities.</p>
        ) : (
          <ul className="space-y-3">
            {activities.map((activity) => (
              <li key={activity.id} className="flex items-center text-gray-700 border-b border-gray-100 pb-2 last:border-0">
                <span className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></span>
                {activity.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const AuthWrapper = () => {
  const { user } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [selectedSearchTerm, setSelectedSearchTerm] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Data on Mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();
        setStudents(data.students);
        setInstructors(data.instructors);
        setPayments(data.payments);
        setActivities(data.activities);
        // Parse dates for events
        const parsedEvents = data.events.map((e: any) => ({
          ...e,
          start: new Date(e.start),
          end: new Date(e.end)
        }));
        setEvents(parsedEvents);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const addActivity = async (message: string) => {
    try {
      const response = await fetch(`${API_URL}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      const newActivity = await response.json();
      setActivities(prev => [newActivity, ...prev].slice(0, 20));
    } catch (error) {
      console.error('Error adding activity:', error);
    }
  };

  const handleDeleteActivity = async (id: number) => {
    try {
      await fetch(`${API_URL}/activities/${id}`, {
        method: 'DELETE',
      });
      setActivities(prev => prev.filter(a => a.id !== id));
    } catch (error) {
      console.error('Error deleting activity:', error);
    }
  };

  // Event Handlers
  const handleCreateEvent = async (newEvent: Omit<CalendarEvent, 'id'>) => {
    try {
      const response = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEvent),
      });
      const savedEvent = await response.json();
      // Parse dates
      savedEvent.start = new Date(savedEvent.start);
      savedEvent.end = new Date(savedEvent.end);

      setEvents(prev => [...prev, savedEvent]);
      addActivity(`Added class: ${savedEvent.title}`);
    } catch (error) {
      console.error('Error creating event:', error);
    }
  };

  const handleUpdateEvent = async (updatedEvent: CalendarEvent) => {
    try {
      const response = await fetch(`${API_URL}/events/${updatedEvent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedEvent),
      });
      const savedEvent = await response.json();
      // Parse dates
      savedEvent.start = new Date(savedEvent.start);
      savedEvent.end = new Date(savedEvent.end);

      setEvents(prev => prev.map(e => e.id === savedEvent.id ? savedEvent : e));
      addActivity(`Updated class: ${savedEvent.title}`);
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };

  const handleDeleteEvent = async (id: number, title: string) => {
    try {
      await fetch(`${API_URL}/events/${id}`, {
        method: 'DELETE',
      });
      setEvents(prev => prev.filter(e => e.id !== id));
      addActivity(`Deleted class: ${title}`);
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  if (!user) {
    return isLogin
      ? <LoginPage onSwitchToSignup={() => setIsLogin(false)} />
      : <SignupPage onSwitchToLogin={() => setIsLogin(true)} />;
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} setSelectedSearchTerm={setSelectedSearchTerm} />
      <div className="flex-1 overflow-y-auto ml-64">
        <Header
          setActiveTab={setActiveTab}
          activities={activities}
          onDeleteActivity={handleDeleteActivity}
          students={students}
          instructors={instructors}
          events={events}
          setSelectedSearchTerm={setSelectedSearchTerm}
        />
        <main className="pt-20">
          {activeTab === 'Dashboard' && (
            <DashboardContent
              students={students}
              events={events}
              activities={activities}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'Class Schedule' && (
            <ClassSchedule
              events={events}
              onAddEvent={handleCreateEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              selectedSearchTerm={selectedSearchTerm}
              user={user}
            />
          )}
          {activeTab === 'Student Management' && (
            <StudentManagement
              students={students}
              setStudents={setStudents}
              addActivity={addActivity}
              selectedSearchTerm={selectedSearchTerm}
            />
          )}
          {activeTab === 'Instructor Management' && (
            <InstructorManagement
              instructors={instructors}
              setInstructors={setInstructors}
              addActivity={addActivity}
              selectedSearchTerm={selectedSearchTerm}
            />
          )}
          {activeTab === 'Payment Management' && (
            <PaymentManagement
              payments={payments}
              setPayments={setPayments}
              addActivity={addActivity}
              user={user}
            />
          )}
          {activeTab === 'Analytics' && (
            <Analytics students={students} />
          )}
          {activeTab === 'Settings' && (
            <Settings
              addActivity={addActivity}
            />
          )}
          {activeTab !== 'Dashboard' && activeTab !== 'Class Schedule' && activeTab !== 'Student Management' && activeTab !== 'Instructor Management' && activeTab !== 'Payment Management' && activeTab !== 'Analytics' && activeTab !== 'Settings' && (
            <div className="p-8">
              <h2 className="text-3xl font-semibold mb-6 text-gray-800">{activeTab}</h2>
              <p className="text-gray-500">This page is under construction.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AuthWrapper />
    </AuthProvider>
  );
}

export default App;