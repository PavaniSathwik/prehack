import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  validateAtmNumber,
  validatePin,
  validateEmail,
  validateName,
} from '../utils/validation';
import { UserPlus } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    atmNumber: '',
    pin: '',
    name: '',
    email: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate ATM Number
      const atmValidation = validateAtmNumber(formData.atmNumber);
      if (!atmValidation.valid) {
        setError(atmValidation.error);
        setLoading(false);
        return;
      }

      // Validate PIN
      const pinValidation = validatePin(formData.pin);
      if (!pinValidation.valid) {
        setError(pinValidation.error);
        setLoading(false);
        return;
      }

      // Validate Name
      const nameValidation = validateName(formData.name);
      if (!nameValidation.valid) {
        setError(nameValidation.error);
        setLoading(false);
        return;
      }

      // Validate Email
      const emailValidation = validateEmail(formData.email);
      if (!emailValidation.valid) {
        setError(emailValidation.error);
        setLoading(false);
        return;
      }

      // API CALL
      const response = await axios.post(
        'http://localhost:8089/api/auth/register',
        {
          ...formData,
          role: formData.role.toUpperCase(),
        }
      );

      const newUser = response.data;

      login(newUser);
      navigate('/dashboard');

    } catch (err) {
      console.log("FULL ERROR:", err.response?.data); // 🔍 debug

      if (err.response) {
        // ✅ FIX: extract message safely
        const msg =
          err.response.data?.message ||
          err.response.data?.error ||
          "Registration failed";

        setError(msg);
      } else {
        setError('Server not reachable');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center px-4 relative overflow-hidden py-12">
      <div className="absolute inset-0">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="p-2 bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-lg">
              <UserPlus size={28} className="text-dark-900" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-cyan-300 bg-clip-text text-transparent">
              Register
            </h1>
          </div>

          {/* ✅ ERROR SAFE RENDER */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
              <p className="text-red-200 text-sm">{String(error)}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div>
              <label className="block text-gray-200 text-sm font-medium mb-2">
                ATM Number
              </label>
              <input
                type="text"
                name="atmNumber"
                placeholder="10-digit number"
                value={formData.atmNumber}
                onChange={handleChange}
                maxLength="10"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-gray-200 text-sm font-medium mb-2">
                ATM PIN
              </label>
              <input
                type="password"
                name="pin"
                placeholder="4-digit PIN"
                value={formData.pin}
                onChange={handleChange}
                maxLength="4"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-gray-200 text-sm font-medium mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="Your full name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-gray-200 text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-gray-200 text-sm font-medium mb-3">
                Select Role
              </label>
              <div className="flex gap-4">
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="role"
                    value="user"
                    checked={formData.role === 'user'}
                    onChange={handleChange}
                    className="w-4 h-4 accent-cyan-400"
                  />
                  <label className="ml-3 text-gray-300 text-sm">User</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    checked={formData.role === 'admin'}
                    onChange={handleChange}
                    className="w-4 h-4 accent-cyan-400"
                  />
                  <label className="ml-3 text-gray-300 text-sm">Admin</label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-dark-900 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-400/50 transition-all transform hover:scale-105 disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-400 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-cyan-400 font-semibold">
                Login
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-gray-400 hover:text-cyan-400 text-sm">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;