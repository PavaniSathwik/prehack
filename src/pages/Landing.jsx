import React from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Zap } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 overflow-hidden relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        {/* Logo and Title */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-lg animate-glow">
              <CreditCard size={40} className="text-dark-900" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-cyan-300 bg-clip-text text-transparent">
              Nova Bank
            </h1>
          </div>
          <p className="text-xl text-gray-300 font-light">
            Experience Premium Banking at Your Fingertips
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl">
          <div className="p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl hover:border-cyan-400/50 transition-all">
            <Zap className="text-cyan-400 mb-3" size={32} />
            <h3 className="text-lg font-semibold text-white mb-2">Lightning Fast</h3>
            <p className="text-gray-400 text-sm">Instant transactions and transfers</p>
          </div>

          <div className="p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl hover:border-cyan-400/50 transition-all">
            <CreditCard className="text-cyan-400 mb-3" size={32} />
            <h3 className="text-lg font-semibold text-white mb-2">Secure</h3>
            <p className="text-gray-400 text-sm">PIN protected accounts</p>
          </div>

          <div className="p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl hover:border-cyan-400/50 transition-all">
            <Zap className="text-cyan-400 mb-3" size={32} />
            <h3 className="text-lg font-semibold text-white mb-2">Premium</h3>
            <p className="text-gray-400 text-sm">Modern banking experience</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col md:flex-row gap-6 mt-8">
          <Link
            to="/login"
            className="px-8 py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-dark-900 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-400/50 transition-all transform hover:scale-105"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-8 py-3 border-2 border-cyan-400 text-cyan-400 font-semibold rounded-lg hover:bg-cyan-400/10 transition-all"
          >
            Create Account
          </Link>
        </div>

        {/* Demo Credentials */}
        <div className="mt-12 p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg max-w-md">
          <p className="text-gray-300 text-sm mb-3 font-semibold">Demo Credentials:</p>
          <div className="space-y-2 text-sm text-gray-400">
            <p><span className="text-cyan-400">Admin:</span> 1234567890 / 1234</p>
            <p><span className="text-cyan-400">User:</span> 9876543210 / 5678</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
