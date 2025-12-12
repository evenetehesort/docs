import React from 'react';
import { FaBars, FaUser, FaSignOutAlt } from 'react-icons/fa';

const Navbar = ({ user, onLogout, toggleSidebar }) => {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          <FaBars />
        </button>
        <h1 className="navbar-title">Community Savings Platform</h1>
      </div>
      
      <div className="navbar-right">
        <div className="user-info">
          <div className="user-avatar">
            {user && user.firstName ? user.firstName.charAt(0) + user.lastName.charAt(0) : 'U'}
          </div>
          <div className="user-details">
            <div className="user-name">{user ? `${user.firstName} ${user.lastName}` : ''}</div>
            <div className="user-role">{user ? user.role : ''}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;