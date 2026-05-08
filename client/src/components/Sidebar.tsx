'use client';

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Box,
    Users,
    PieChart,
    Settings,
    ChevronLeft,
    ChevronRight,
    FileUp,
    ClipboardList,
    Clock
} from 'lucide-react';
import clsx from 'clsx';
import styles from './Sidebar.module.css';

const MENU_ITEMS = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/' },

    { icon: Box, label: 'Check Stock & Issue', href: '/check-stock' },
    { icon: Clock, label: 'Wait issure AS400', href: '/wait-issue-as400' },
    { icon: ClipboardList, label: 'List Issue', href: '/issue-spare-part' },
    { icon: FileUp, label: 'Import Item', href: '/import-item' },
    { icon: Users, label: 'Team', href: '/team' },
    { icon: PieChart, label: 'Analytics', href: '/analytics' },
    { icon: Settings, label: 'Settings', href: '/settings' },
];

export default function Sidebar() {
    const [isExpanded, setIsExpanded] = useState(true);
    const location = useLocation();
    const pathname = location.pathname;

    const toggleSidebar = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <aside
            className={clsx(styles.sidebar, {
                [styles.expanded]: isExpanded,
                [styles.collapsed]: !isExpanded,
            })}
        >
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.logoContainer}>
                    <div className={styles.logoIcon}>
                        <Box size={20} />
                    </div>
                    <span className={styles.logoText}>SparePart</span>
                </div>
                <button
                    onClick={toggleSidebar}
                    className={styles.toggleButton}
                    aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
                >
                    {isExpanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                </button>
            </div>

            {/* Navigation */}
            <nav className={styles.nav}>
                {MENU_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={clsx(styles.navItem, {
                                [styles.active]: isActive
                            })}
                        >
                            <item.icon className={styles.icon} />
                            <span className={styles.label}>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className={styles.footer}>
                <div className={styles.userProfile}>
                    <div className={styles.avatar}>JD</div>
                    <div className={styles.userInfo}>
                        <span className={styles.userName}>John Doe</span>
                        <span className={styles.userRole}>Admin</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
