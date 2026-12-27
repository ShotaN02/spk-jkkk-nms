import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';

export default function SidebarLayout({ children }) {
    const { url, props } = usePage();
    // Read authenticated user directly from shared Inertia props
    const user = props.auth?.user;

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Navigation Menu Items
    const navItems = [
        { name: 'Dashboard', href: '/dashboard', icon: DashboardIcon },
        { name: 'Penduduk Kampung', href: '/penduduk', icon: UsersIcon },
        { name: 'Aktiviti / Program', href: '/aktiviti', icon: CalendarIcon },
        { name: 'Aduan', href: '/aduan', icon: AlertIcon },
        { name: 'Bantuan', href: '/bantuan', icon: HandHeartIcon },
    ];

    // Role badge color configuration
    const getRoleBadgeClass = (role) => {
        if (role === 'admin') {
            return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
        }
        return 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
    };

    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            {/* Mobile Overlay Backdrop */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* ========================================================= */}
            {/* DIV 1: SIDEBAR MENU                                       */}
            {/* ========================================================= */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#1a1a2e] text-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
                    isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* 1. Header / Logo */}
                <div className="flex h-16 items-center justify-between border-b border-gray-800 px-6">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                            JK
                        </div>
                        <span className="font-mono text-sm font-bold tracking-wider text-gray-100 uppercase">
                            SPK - JKKK
                        </span>
                    </div>
                </div>

                {/* 2. User Profile Card */}
                <div className="border-b border-gray-800 p-4">
                    <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500 font-semibold text-white">
                            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="min-w-0 flex-1 overflow-hidden">
                            <p className="truncate text-sm font-medium text-white">
                                {user?.name || 'Nama Pengguna'}
                            </p>
                            <p className="truncate text-xs text-gray-400">
                                {user?.email || 'user@spk.gov.my'}
                            </p>
                            <div className="mt-1">
                                <span
                                    className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${getRoleBadgeClass(
                                        user?.role
                                    )}`}
                                >
                                    {user?.role || 'Moderator'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Navigation Links */}
                <nav className="flex-1 space-y-1 overflow-y-auto p-4">
                    <p className="mb-2 px-3 text-[10px] font-semibold tracking-wider text-gray-400 uppercase">
                        Menu Utama
                    </p>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = url.startsWith(item.href);

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                                    isActive
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* 4. Footer Section with LOGOUT Button */}
                <div className="border-t border-gray-800 p-4">
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-3 rounded-lg bg-red-600/10 px-3 py-2.5 text-xs font-semibold text-red-400 transition hover:bg-red-600 hover:text-white"
                    >
                        <LogoutIcon className="h-4 w-4 shrink-0" />
                        <span>Log Keluar</span>
                    </Link>
                </div>
            </aside>

            {/* ========================================================= */}
            {/* DIV 2: SECTION FOR MATERIAL / CONTENT                     */}
            {/* ========================================================= */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Top Bar for Mobile Toggle */}
                <header className="flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm lg:hidden">
                    <span className="font-mono text-sm font-bold text-gray-800 uppercase">
                        SPK - JKKK
                    </span>
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="rounded-md border p-2 text-gray-600 hover:bg-gray-100 focus:outline-none"
                    >
                        <MenuIcon className="h-5 w-5" />
                    </button>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto p-6 md:p-8">
                    <div className="mx-auto max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}

/* ==================================================================== */
/* SVG ICON COMPONENTS                                                  */
/* ==================================================================== */
function DashboardIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
    );
}

function UsersIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
    );
}

function CalendarIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    );
}

function AlertIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
    );
}

function HandHeartIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
    );
}

function LogoutIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
    );
}

function MenuIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
    );
}
