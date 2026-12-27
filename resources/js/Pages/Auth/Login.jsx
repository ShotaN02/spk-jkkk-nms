import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function AuthPage() {
    // Mode toggle: 'signin' or 'signup'
    const [mode, setMode] = useState('signin');

    // Sign In Form State
    const loginForm = useForm({
        email: '',
        password: '',
    });

    // Sign Up Form State
    const registerForm = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const handleLoginSubmit = (e) => {
        e.preventDefault();
        loginForm.post('/login');
    };

    const handleRegisterSubmit = (e) => {
        e.preventDefault();
        registerForm.post('/register');
    };

    return (
        <>
            <Head title={`${mode === 'signin' ? 'Sign In' : 'Sign Up'} - NMS Portal`} />
            <div className="flex h-screen w-full overflow-hidden">
                {/* Left Column: Branding Side */}
                <div className="hidden lg:flex w-1/2 flex-col justify-between bg-gradient-to-br from-[#1c1c3a] to-[#2d2a5a] p-12 text-white relative">
                    <div>
                        <div className="mb-4 flex items-center gap-2 text-xs font-mono tracking-wider opacity-60">
                            <span>——</span> NEIGHBOURHOOD MANAGEMENT SYSTEM
                        </div>
                        <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.15]">
                            Admin Portal <br /> Access Point
                        </h1>
                        <p className="mt-4 max-w-lg text-base text-white opacity-70">
                            Manage Residents, handle Government Aid Distribution, process Complaints, and announce events for Resident of Kg. Ganang.
                        </p>
                    </div>

                    <div className="flex items-end justify-between text-xs font-mono tracking-wider opacity-60 relative z-10">
                        <div>NMS / ADMIN</div>
                        <div>
                            NMS PANEL
                            <div className="opacity-80">JKKK KG. GANANG</div>
                        </div>
                    </div>

                    <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full border border-white opacity-[0.03] translate-x-1/3 translate-y-1/3"></div>
                </div>

                {/* Right Column: Form Side */}
                <div className="flex w-full lg:w-1/2 items-center justify-center bg-white px-8 md:px-12 py-8 overflow-y-auto">
                    <div className="w-full max-w-md">
                        {/* Logo Area */}
                        <div className="mb-6 flex items-center gap-3">
                            <div className="w-10 h-10 rounded bg-gray-900 text-white flex items-center justify-center font-bold text-2xl font-mono">
                                N
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-gray-950">NMS Portal</h1>
                                <p className="text-xs text-gray-500">Neighbourhood Management System</p>
                            </div>
                        </div>

                        {/* Sign In / Sign Up Mode Switcher Tabs */}
                        <div className="mb-6 flex rounded-lg bg-gray-100 p-1 border border-gray-200">
                            <button
                                type="button"
                                onClick={() => setMode('signin')}
                                className={`w-1/2 rounded-md py-1.5 text-xs font-semibold transition ${
                                    mode === 'signin'
                                        ? 'bg-white text-gray-950 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Sign In
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('signup')}
                                className={`w-1/2 rounded-md py-1.5 text-xs font-semibold transition ${
                                    mode === 'signup'
                                        ? 'bg-white text-gray-950 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Register Admin
                            </button>
                        </div>

                        {mode === 'signin' ? (
                            /* --- SIGN IN FORM --- */
                            <form onSubmit={handleLoginSubmit} className="space-y-4">
                                <div>
                                    <label className="font-mono text-[11px] tracking-widest text-gray-500 uppercase">
                                        ADMIN EMAIL
                                    </label>
                                    <input
                                        type="email"
                                        value={loginForm.data.email}
                                        placeholder="admin@nms.com"
                                        onChange={(e) => loginForm.setData('email', e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm placeholder:text-gray-300 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 transition"
                                        required
                                        autoFocus
                                    />
                                    {loginForm.errors.email && (
                                        <p className="mt-1 text-xs text-red-600">{loginForm.errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="font-mono text-[11px] tracking-widest text-gray-500 uppercase">
                                        PASSWORD
                                    </label>
                                    <input
                                        type="password"
                                        value={loginForm.data.password}
                                        placeholder="********"
                                        onChange={(e) => loginForm.setData('password', e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm placeholder:text-gray-300 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 transition"
                                        required
                                    />
                                    {loginForm.errors.password && (
                                        <p className="mt-1 text-xs text-red-600">{loginForm.errors.password}</p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={loginForm.processing}
                                    className="w-full rounded-md bg-[#1a1a2e] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-gray-900 focus:outline-none disabled:opacity-70 mt-2"
                                >
                                    {loginForm.processing ? 'Signing in...' : 'Sign In as Admin'}
                                </button>
                            </form>
                        ) : (
                            /* --- SIGN UP FORM --- */
                            <form onSubmit={handleRegisterSubmit} className="space-y-4">
                                <div>
                                    <label className="font-mono text-[11px] tracking-widest text-gray-500 uppercase">
                                        FULL NAME
                                    </label>
                                    <input
                                        type="text"
                                        value={registerForm.data.name}
                                        placeholder="e.g. Encik Ahmad"
                                        onChange={(e) => registerForm.setData('name', e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm placeholder:text-gray-300 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 transition"
                                        required
                                        autoFocus
                                    />
                                    {registerForm.errors.name && (
                                        <p className="mt-1 text-xs text-red-600">{registerForm.errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="font-mono text-[11px] tracking-widest text-gray-500 uppercase">
                                        ADMIN EMAIL
                                    </label>
                                    <input
                                        type="email"
                                        value={registerForm.data.email}
                                        placeholder="admin@nms.com"
                                        onChange={(e) => registerForm.setData('email', e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm placeholder:text-gray-300 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 transition"
                                        required
                                    />
                                    {registerForm.errors.email && (
                                        <p className="mt-1 text-xs text-red-600">{registerForm.errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="font-mono text-[11px] tracking-widest text-gray-500 uppercase">
                                        PASSWORD
                                    </label>
                                    <input
                                        type="password"
                                        value={registerForm.data.password}
                                        placeholder="********"
                                        onChange={(e) => registerForm.setData('password', e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm placeholder:text-gray-300 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 transition"
                                        required
                                    />
                                    {registerForm.errors.password && (
                                        <p className="mt-1 text-xs text-red-600">{registerForm.errors.password}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="font-mono text-[11px] tracking-widest text-gray-500 uppercase">
                                        CONFIRM PASSWORD
                                    </label>
                                    <input
                                        type="password"
                                        value={registerForm.data.password_confirmation}
                                        placeholder="********"
                                        onChange={(e) => registerForm.setData('password_confirmation', e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm placeholder:text-gray-300 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 transition"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={registerForm.processing}
                                    className="w-full rounded-md bg-[#1a1a2e] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-gray-900 focus:outline-none disabled:opacity-70 mt-2"
                                >
                                    {registerForm.processing ? 'Creating Account...' : 'Register New Admin'}
                                </button>
                            </form>
                        )}

                        <p className="mt-6 text-center font-mono text-[11px] tracking-wide text-gray-400">
                            © 2026 NMS Panel. All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
