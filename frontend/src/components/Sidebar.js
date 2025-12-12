import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaUsers, 
  FaMoneyBillWave, 
  FaChartBar, 
  FaCog,
  FaUserFriends
} from 'react-icons/fa';

const Sidebar = ({ isOpen, user }) => {
  const location = useLocation();
  
  // Define menu items based on user role
  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/groups', label: 'Groups', icon: <FaUserFriends /> },
    { path: '/members', label: 'Members', icon: <FaUsers /> },
    { path: '/transactions', label: 'Transactions', icon: <FaMoneyBillWave /> },
    { path: '/reports', label: 'Reports', icon: <FaChartBar /> },
    { path: '/profile', label: 'Profile', icon: <FaCog /> }
  ];

  // Filter menu items based on user role if needed
  const filteredMenuItems = menuItems.filter(item => {
    // For now, show all items to all users
    // In a real app, you would filter based on user role
    return true;
  });

  return (
    <aside className={`sidebar ${!isOpen ? 'hidden' : ''}`}>
      <nav>
        <ul className="sidebar-nav">
          {filteredMenuItems.map((item) => (
            <li key={item.path}>
              <Link 
                to={item.path} 
                className={location.pathname === item.path ? 'active' : ''}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;