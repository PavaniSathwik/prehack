import React, { useState, useMemo } from 'react';
import { DollarSign, X } from 'lucide-react';
import { getPaymentRequests, acceptPaymentRequest, rejectPaymentRequest } from '../utils/storage';
import { useAuth } from '../context/AuthContext';

const PaymentRequestsModal = ({ user, isOpen, onClose, onSuccess }) => {
  const { updateUser } = useAuth();
  const [error, setError] = useState('');
  const requests = useMemo(() => getPaymentRequests(user?.atmNumber), [user]);

  if (!isOpen || !user) return null;

  const handleAccept = async (requestId) => {
    try {
      setError('');
      acceptPaymentRequest(user.atmNumber, requestId);
      if (onSuccess) {
        onSuccess('Payment accepted successfully!');
      }
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReject = async (requestId) => {
    try {
      setError('');
      rejectPaymentRequest(user.atmNumber, requestId);
      if (onSuccess) {
        onSuccess('Payment request rejected');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const allRequests = requests.slice().reverse();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-dark-800 to-dark-900 border border-white/10 rounded-2xl p-8 max-w-2xl w-full max-h-96 overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Payment Requests</h2>
            {pendingRequests.length > 0 && (
              <p className="text-cyan-400 text-sm mt-1">
                {pendingRequests.length} pending request{pendingRequests.length !== 1 ? 's' : ''}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition-all"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
            <p className="text-red-200 text-sm">{error}</p>
          </div>
        )}

        {/* Requests List */}
        {allRequests.length === 0 ? (
          <div className="p-6 bg-white/5 border border-white/10 rounded-lg text-center">
            <DollarSign size={32} className="mx-auto mb-2 text-gray-400" />
            <p className="text-gray-400">No payment requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            {allRequests.map((request) => (
              <div
                key={request.id}
                className={`p-4 rounded-lg border ${
                  request.status === 'pending'
                    ? 'bg-yellow-500/10 border-yellow-500/50'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-white font-semibold">{request.fromName}</p>
                    <p className="text-gray-400 text-xs">{request.fromAtmNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-cyan-400 font-bold text-lg">₹{request.amount.toFixed(2)}</p>
                    <p className={`text-xs font-semibold capitalize ${
                      request.status === 'pending'
                        ? 'text-yellow-300'
                        : request.status === 'accepted'
                        ? 'text-green-300'
                        : 'text-red-300'
                    }`}>
                      {request.status}
                    </p>
                  </div>
                </div>

                {request.description && (
                  <p className="text-gray-400 text-sm mb-3 italic">
                    "{request.description}"
                  </p>
                )}

                {request.status === 'pending' && (
                  <div className="flex gap-2 pt-3 border-t border-white/10">
                    <button
                      onClick={() => handleAccept(request.id)}
                      className="flex-1 py-2 bg-green-500/30 hover:bg-green-500/50 text-green-200 rounded-lg transition-all text-sm font-semibold"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleReject(request.id)}
                      className="flex-1 py-2 bg-red-500/30 hover:bg-red-500/50 text-red-200 rounded-lg transition-all text-sm font-semibold"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full mt-6 py-2 bg-gray-500/30 hover:bg-gray-500/50 text-gray-200 rounded-lg transition-all"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default PaymentRequestsModal;
