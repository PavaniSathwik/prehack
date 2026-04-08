import React from 'react';
import { X } from 'lucide-react';

const TransactionModal = ({ transaction, isOpen, onClose }) => {
  if (!isOpen || !transaction) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-dark-800 to-dark-900 border border-white/10 rounded-2xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">
            Transaction Details
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition-all"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {/* Type */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Type</p>
            <p className="text-white font-semibold capitalize text-lg">
              {transaction.type}
            </p>
          </div>

          {/* Amount */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Amount</p>
            <p className={`text-2xl font-bold ${
              transaction.type === 'deposit' ? 'text-green-400' : 'text-cyan-400'
            }`}>
              ₹{transaction.amount.toFixed(2)}
            </p>
          </div>

          {/* Recipient */}
          {transaction.to && (
            <div className="p-4 bg-white/5 rounded-lg">
              <p className="text-gray-400 text-sm">Transferred To</p>
              <p className="text-white font-mono text-sm">{transaction.to}</p>
            </div>
          )}

          {/* Sender */}
          {transaction.from && (
            <div className="p-4 bg-white/5 rounded-lg">
              <p className="text-gray-400 text-sm">Received From</p>
              <p className="text-white font-mono text-sm">{transaction.from}</p>
            </div>
          )}

          {/* Date & Time */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Date & Time</p>
            <p className="text-white text-sm">
              {new Date(transaction.date).toLocaleString()}
            </p>
          </div>

          {/* Status */}
          <div className="p-4 bg-white/5 rounded-lg">
            <p className="text-gray-400 text-sm">Status</p>
            <span className="inline-block px-3 py-1 bg-green-500/30 text-green-200 rounded-full text-xs font-semibold">
              Completed
            </span>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full mt-6 py-2 bg-gradient-to-r from-cyan-400 to-cyan-500 text-dark-900 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-400/50 transition-all"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default TransactionModal;
