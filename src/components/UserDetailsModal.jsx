import React, { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';

const UserDetailsModal = ({ user, isOpen, onClose, onViewTransactions }) => {
  const [showTransactions, setShowTransactions] = useState(false);

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-dark-800 to-dark-900 border border-white/10 rounded-2xl p-8 max-w-2xl w-full max-h-96 overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">User Details</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition-all"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {/* Grid Content */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Name */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Full Name</p>
            <p className="text-white font-semibold">{user.name}</p>
          </div>

          {/* ATM Number */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">ATM Number</p>
            <p className="text-white font-mono text-sm">{user.atmNumber}</p>
          </div>

          {/* Email */}
          <div className="p-4 bg-white/5 rounded-lg col-span-2">
            <p className="text-gray-400 text-sm">Email</p>
            <p className="text-white text-sm">{user.email}</p>
          </div>

          {/* Balance */}
          <div className="p-4 bg-gradient-to-br from-cyan-400/20 to-cyan-500/20 border border-cyan-400/50 rounded-lg">
            <p className="text-gray-300 text-sm">Account Balance</p>
            <p className="text-cyan-400 font-bold text-lg">
              ₹{user.balance.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>

          {/* Role */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Role</p>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
              user.role === 'admin'
                ? 'bg-red-500/30 text-red-200'
                : 'bg-blue-500/30 text-blue-200'
            }`}>
              {user.role}
            </span>
          </div>

          {/* Total Transactions */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Total Transactions</p>
            <p className="text-white font-bold text-lg">{user.transactions.length}</p>
          </div>

          {/* Account Status */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Account Status</p>
            <span className="inline-block px-3 py-1 bg-green-500/30 text-green-200 rounded-full text-xs font-semibold">
              Active
            </span>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="border-t border-white/10 pt-6">
          <button
            onClick={() => setShowTransactions(!showTransactions)}
            className="flex items-center gap-2 text-white font-semibold hover:text-cyan-400 transition-colors w-full"
          >
            <span>Recent Transactions ({user.transactions.length})</span>
            <ChevronDown
              size={18}
              className={`transition-transform ${
                showTransactions ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showTransactions && (
            <div className="mt-4 space-y-2">
              {user.transactions.slice(-5).reverse().map((txn, idx) => (
                <div key={idx} className="p-3 bg-white/5 rounded-lg text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 capitalize">{txn.type}</span>
                    <span className={`font-semibold ${
                      txn.type === 'deposit' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {txn.type === 'deposit' ? '+' : '-'}₹{txn.amount.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(txn.date).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {user.transactions.length === 0 && (
                <p className="text-gray-400 text-sm">No transactions yet</p>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => {
              onViewTransactions(user.atmNumber);
              onClose();
            }}
            className="flex-1 py-2 bg-blue-500/30 hover:bg-blue-500/50 text-blue-200 rounded-lg transition-all text-sm font-semibold"
          >
            View All Transactions
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-gray-500/30 hover:bg-gray-500/50 text-gray-200 rounded-lg transition-all text-sm font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDetailsModal;
