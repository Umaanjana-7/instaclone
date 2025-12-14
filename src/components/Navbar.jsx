import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [notifications, setNotifications] = useState([]);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.profile-dropdown')) {
                setShowProfileMenu(false);
            }
            if (!event.target.closest('.notifications-dropdown')) {
                setShowNotifications(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setShowProfileMenu(false);
    };

    const handleProfileClick = () => {
        navigate(`/profile/${user.id}`);
        setShowProfileMenu(false);
    };

    const handleCreatePost = () => {
        // Open create post modal or navigate to create post page
        navigate('/create-post');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
            setShowSearch(false);
        }
    };

    const clearNotifications = () => {
        // API call to clear notifications
        setNotifications([]);
    };

    const navItems = [
        { 
            path: '/', 
            icon: location.pathname === '/' ? '🏠' : '🏠',
            activeIcon: '🏠',
            label: 'Home', 
            active: location.pathname === '/',
            mobileOnly: false
        },
        { 
            path: '/explore', 
            icon: location.pathname === '/explore' ? '🔍' : '🔍',
            activeIcon: '🔍',
            label: 'Explore', 
            active: location.pathname === '/explore',
            mobileOnly: false
        },
        { 
            path: '/create-post', 
            icon: '➕',
            activeIcon: '➕',
            label: 'Create', 
            active: location.pathname === '/create-post',
            mobileOnly: true
        },
        { 
            path: '/direct', 
            icon: '💬',
            activeIcon: '💬',
            label: 'Messages', 
            active: location.pathname.startsWith('/direct'),
            mobileOnly: false
        },
        { 
            path: '/notifications', 
            icon: notifications.length > 0 ? '🔔' : '🔔',
            activeIcon: '🔔',
            label: 'Notifications', 
            active: location.pathname === '/notifications',
            mobileOnly: false,
            badge: notifications.length > 0 ? notifications.length : null
        },
    ];

    return (
        <>
            <nav className="navbar">
                <div className="navbar-container">
                    {/* Logo */}
                    <div className="navbar-brand">
                        <Link to="/" className="logo-link">
                            <span className="logo-icon">📷</span>
                            <span className="logo-text">Instagram</span>
                        </Link>
                    </div>

                    {/* Desktop Search Bar */}
                    <div className="navbar-search desktop-search">
                        <form onSubmit={handleSearch} className="search-form">
                            <div className="search-container">
                                <span className="search-icon">🔍</span>
                                <input
                                    type="text"
                                    placeholder="Search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="search-input"
                                />
                                {searchQuery && (
                                    <button 
                                        type="button" 
                                        className="clear-search"
                                        onClick={() => setSearchQuery('')}
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="navbar-nav desktop-nav">
                        {navItems.filter(item => !item.mobileOnly).map((item) => {
                            if (item.path === '/notifications') {
                                return (
                                    <div key={item.path} className="notifications-dropdown">
                                        <button 
                                            className={`nav-link ${item.active ? 'active' : ''}`}
                                            onClick={() => setShowNotifications(!showNotifications)}
                                            title={item.label}
                                        >
                                            <span className="nav-icon">
                                                {item.icon}
                                                {item.badge && (
                                                    <span className="notification-badge">
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </span>
                                            <span className="nav-label">{item.label}</span>
                                        </button>

                                        {showNotifications && (
                                            <div className="notifications-menu">
                                                <div className="notifications-header">
                                                    <h3>Notifications</h3>
                                                    {notifications.length > 0 && (
                                                        <button 
                                                            onClick={clearNotifications}
                                                            className="clear-notifications-btn"
                                                        >
                                                            Clear all
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="notifications-list">
                                                    {notifications.length > 0 ? (
                                                        notifications.map(notification => (
                                                            <div key={notification.id} className="notification-item">
                                                                <img 
                                                                    src={notification.user.avatar} 
                                                                    alt={notification.user.name}
                                                                    className="notification-avatar"
                                                                />
                                                                <div className="notification-content">
                                                                    <p>
                                                                        <strong>{notification.user.name}</strong>{' '}
                                                                        {notification.message}
                                                                    </p>
                                                                    <span className="notification-time">
                                                                        {notification.time}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="no-notifications">
                                                            <p>No notifications yet</p>
                                                        </div>
                                                    )}
                                                </div>
                                                <Link 
                                                    to="/notifications" 
                                                    className="view-all-notifications"
                                                    onClick={() => setShowNotifications(false)}
                                                >
                                                    View all notifications
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                );
                            }

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`nav-link ${item.active ? 'active' : ''}`}
                                    title={item.label}
                                >
                                    <span className="nav-icon">
                                        {item.icon}
                                        {item.badge && (
                                            <span className="notification-badge">
                                                {item.badge}
                                            </span>
                                        )}
                                    </span>
                                    <span className="nav-label">{item.label}</span>
                                </Link>
                            );
                        })}

                        {/* Desktop Create Post Button */}
                        <button 
                            className="nav-link create-post-btn"
                            onClick={handleCreatePost}
                            title="Create Post"
                        >
                            <span className="nav-icon">➕</span>
                            <span className="nav-label">Create</span>
                        </button>

                        {/* Profile Dropdown */}
                        <div className="profile-dropdown">
                            <button 
                                className="profile-btn"
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                title="Profile"
                            >
                                <img 
                                    src={user?.profilePicture || '/default-avatar.png'} 
                                    alt="Profile"
                                    className="profile-avatar"
                                />
                            </button>

                            {showProfileMenu && (
                                <div className="dropdown-menu">
                                    <button onClick={handleProfileClick} className="dropdown-item">
                                        <span className="dropdown-icon">👤</span>
                                        <div className="dropdown-item-content">
                                            <span className="dropdown-text">Profile</span>
                                            <small className="dropdown-subtext">@{user?.username}</small>
                                        </div>
                                    </button>
                                    
                                    <div className="dropdown-divider"></div>
                                    
                                    <Link to="/saved" className="dropdown-item">
                                        <span className="dropdown-icon">💾</span>
                                        <span className="dropdown-text">Saved</span>
                                    </Link>
                                    
                                    <Link to="/settings" className="dropdown-item">
                                        <span className="dropdown-icon">⚙️</span>
                                        <span className="dropdown-text">Settings</span>
                                    </Link>
                                    
                                    <button className="dropdown-item">
                                        <span className="dropdown-icon">👥</span>
                                        <span className="dropdown-text">Switch Accounts</span>
                                    </button>
                                    
                                    <div className="dropdown-divider"></div>
                                    
                                    <button onClick={handleLogout} className="dropdown-item logout-item">
                                        <span className="dropdown-icon">🚪</span>
                                        <span className="dropdown-text">Log Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile Search Button */}
                    <button 
                        className="mobile-search-btn"
                        onClick={() => setShowSearch(!showSearch)}
                        title="Search"
                    >
                        🔍
                    </button>

                    {/* Mobile Menu Button */}
                    <button 
                        className="mobile-menu-btn"
                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                        title="Menu"
                    >
                        {showMobileMenu ? '✕' : '☰'}
                    </button>
                </div>

                {/* Mobile Search Overlay */}
                {showSearch && (
                    <div className="mobile-search-overlay">
                        <div className="mobile-search-container">
                            <form onSubmit={handleSearch} className="mobile-search-form">
                                <div className="mobile-search-input-container">
                                    <span className="mobile-search-icon">🔍</span>
                                    <input
                                        type="text"
                                        placeholder="Search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="mobile-search-input"
                                        autoFocus
                                    />
                                    <button 
                                        type="button" 
                                        className="close-mobile-search"
                                        onClick={() => setShowSearch(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Mobile Menu Overlay */}
                {showMobileMenu && (
                    <div className="mobile-menu-overlay">
                        <div className="mobile-menu-container">
                            {/* Mobile Menu Header */}
                            <div className="mobile-menu-header">
                                <h3>Menu</h3>
                                <button 
                                    className="close-mobile-menu"
                                    onClick={() => setShowMobileMenu(false)}
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Mobile Profile Info */}
                            <div className="mobile-profile-info">
                                <img 
                                    src={user?.profilePicture || '/default-avatar.png'} 
                                    alt="Profile"
                                    className="mobile-profile-avatar"
                                />
                                <div className="mobile-profile-details">
                                    <h4>{user?.username}</h4>
                                    <p>@{user?.username}</p>
                                </div>
                            </div>

                            {/* Mobile Navigation Items */}
                            <div className="mobile-nav-items">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`mobile-nav-item ${item.active ? 'active' : ''}`}
                                        onClick={() => setShowMobileMenu(false)}
                                    >
                                        <span className="mobile-nav-icon">
                                            {item.icon}
                                            {item.badge && (
                                                <span className="mobile-notification-badge">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </span>
                                        <span className="mobile-nav-text">{item.label}</span>
                                        {item.active && <span className="active-indicator">●</span>}
                                    </Link>
                                ))}

                                {/* Additional Mobile Items */}
                                <Link to="/saved" className="mobile-nav-item">
                                    <span className="mobile-nav-icon">💾</span>
                                    <span className="mobile-nav-text">Saved</span>
                                </Link>
                                
                                <Link to="/settings" className="mobile-nav-item">
                                    <span className="mobile-nav-icon">⚙️</span>
                                    <span className="mobile-nav-text">Settings</span>
                                </Link>
                            </div>

                            {/* Mobile Menu Footer */}
                            <div className="mobile-menu-footer">
                                <button 
                                    onClick={handleLogout}
                                    className="mobile-logout-btn"
                                >
                                    <span className="mobile-logout-icon">🚪</span>
                                    Log Out
                                </button>
                                
                                <div className="mobile-app-links">
                                    <p>Get the app.</p>
                                    <div className="app-store-buttons">
                                        <button className="app-store-btn">
                                            <span>App Store</span>
                                        </button>
                                        <button className="google-play-btn">
                                            <span>Google Play</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </nav>
            
            {/* Add margin to content below fixed navbar */}
            <div className="navbar-spacer"></div>
        </>
    );
};

export default Navbar;