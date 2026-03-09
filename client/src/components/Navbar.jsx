import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Upload, Inbox, ShieldCheck, User, LogOut as LogoutIcon, BookOpen, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/upload', label: 'Upload', icon: Upload },
    { to: '/requests', label: 'Requests', icon: Inbox },
];

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        toast.success('Signed out successfully');
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <NavLink to="/dashboard" className="navbar-brand">
                    <div className="logo-icon">
                        <BookOpen size={20} color="#d4b44c" />
                    </div>
                    <span className="brand-name">EduShare</span>
                    <span className="brand-tag">CAMPUS</span>
                </NavLink>

                <div className="navbar-links">
                    {navLinks.map(({ to, label, icon: Icon }) => (
                        <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <Icon size={16} />
                            {label}
                        </NavLink>
                    ))}
                    {user?.role === 'admin' && (
                        <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <ShieldCheck size={16} />
                            Admin
                        </NavLink>
                    )}
                </div>

                <div className="navbar-right">
                    <NavLink to="/profile" style={{ textDecoration: 'none' }}>
                        <div className="avatar-badge" title={user?.name}>
                            {user?.avatar_initials || user?.name?.[0] || '?'}
                        </div>
                    </NavLink>
                    <button onClick={handleLogout} className="btn btn-ghost btn-sm" title="Sign out">
                        <LogoutIcon size={16} />
                    </button>
                    <button className="btn btn-ghost btn-sm" style={{ display: 'none' }} onClick={() => setMobileOpen(v => !v)}>
                        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>
        </nav>
    );
}
