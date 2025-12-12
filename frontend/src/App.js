import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';

import './App.css';

// Import components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Groups from './pages/Groups';
import Members from './pages/Members';
import Transactions from './pages/Transactions';
import Reports from './pages/Reports';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

// Create a client for React Query
const queryClient = new QueryClient();

function App() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [user, setUser] = React.useState(null);

  // Mock login function - in real app this would call backend
  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('token', userData.token);
  };

  // Mock logout function
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  // Check if user is authenticated on app load
  React.useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // In a real app, you'd validate the token with the backend
      // setUser({...}); // Set user data based on token validation
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="app">
          {!user ? (
            // Public routes (when not logged in)
            <Routes>
              <Route path="/login" element={<Login onLogin={handleLogin} />} />
              <Route path="/register" element={<Register />} />
              <Route path="*" element={<Login onLogin={handleLogin} />} />
            </Routes>
          ) : (
            // Protected routes (when logged in)
            <>
              <Navbar 
                user={user} 
                onLogout={handleLogout} 
                toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
              />
              <div className="app-body">
                <Sidebar isOpen={sidebarOpen} user={user} />
                <main className={`main-content ${sidebarOpen ? 'sidebar-open' : ''}`}>
                  <Routes>
                    <Route path="/" element={<Dashboard user={user} />} />
                    <Route path="/dashboard" element={<Dashboard user={user} />} />
                    <Route path="/groups" element={<Groups user={user} />} />
                    <Route path="/members" element={<Members user={user} />} />
                    <Route path="/transactions" element={<Transactions user={user} />} />
                    <Route path="/reports" element={<Reports user={user} />} />
                    <Route path="/profile" element={<Profile user={user} setUser={setUser} />} />
                  </Routes>
                </main>
              </div>
            </>
          )}
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;