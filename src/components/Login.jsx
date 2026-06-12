import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { LogIn, Moon, Sun, Mail, Lock, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const local = localStorage.getItem('theme');
    if (local) return local === 'dark';
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError || !data.user) {
        throw new Error('Invalid Email or Password');
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (profileError || !profile?.role) {
        toast.error("Account role unassigned. Please contact IT.");
      } else if (profile.role === 'student') {
        navigate('/student-portal');
      } else if (profile.role === 'teacher') {
        navigate('/dashboard');
      } else if (profile.role === 'admin') {
        navigate('/admin-overview');
      } else if (profile.role === 'dean' || profile.role === 'management') {
        navigate('/dean-portal');
      } else if (profile.role === 'library') {
        navigate('/library-desk');
      } else if (profile.role === 'it') {
        navigate('/it-desk');
      } else if (profile.role === 'accounts') {
        navigate('/accounts-desk');
      } else if (profile.role === 'erp') {
        navigate('/erp-dashboard');
      } else {
        toast.error("Account role unassigned. Please contact IT.");
      }
    } catch (err) {
      setError(err.message || 'Invalid Email or Password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex lg:grid lg:grid-cols-2 text-slate-900 dark:text-white dark:bg-slate-900 transition-colors relative">
      <button onClick={toggleTheme} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors z-50">
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* Left Column (Branding) */}
      <div className="hidden lg:flex flex-col justify-center bg-slate-900 text-white p-12 relative overflow-hidden">
        {/* Subtle dark mesh gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-slate-900 to-slate-800 opacity-80 pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-full h-full opacity-30" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)", backgroundSize: "32px 32px" }}></div>

        <div className="relative z-10 max-w-xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/20">
              <GraduationCap size={40} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">S-VYASA</h1>
          </div>
          <h2 className="text-3xl font-bold leading-tight mb-6">
            Welcome to the Academic Portal.
          </h2>
          <p className="text-lg text-slate-300 leading-relaxed">
            Manage your attendance, scores, and campus life all in one place. Experience a seamless and premium digital campus.
          </p>
        </div>
      </div>

      {/* Right Column (Form) */}
      <div className="flex flex-col items-center justify-center bg-white dark:bg-transparent p-8 w-full min-h-screen lg:min-h-0">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex flex-col items-center mb-10 text-center">
            <div className="bg-blue-600/10 dark:bg-blue-500/10 p-3 rounded-xl mb-4 text-blue-600 dark:text-blue-400">
              <GraduationCap size={40} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight mb-2">S-VYASA</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Academic Portal</p>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2 text-slate-900 dark:text-white">Welcome back</h2>
            <p className="text-slate-500 dark:text-slate-400">Please enter your details to sign in.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-sm p-4 rounded-lg border border-red-200 dark:border-red-800/50">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  College Email ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your college email"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:focus:bg-slate-800"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:focus:bg-slate-800"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <a href="#" className="text-sm text-blue-600 hover:underline dark:text-blue-400 font-medium">
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Authenticating...' : (
                <>
                  Login
                  <LogIn size={20} className="ml-1" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
