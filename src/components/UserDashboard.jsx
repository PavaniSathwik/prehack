import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getAllUsers,
  addTransaction,
  updateUserBalance,
  getUserByAtmNumber,
  createPaymentRequest,
} from '../utils/storage';
import { validateAmount, validateAtmNumber } from '../utils/validation';
import { Send, Plus, History, TrendingUp, TrendingDown, QrCode, DollarSign, Bell, Eye } from 'lucide-react';
import TransactionModal from './TransactionModal';
import QRCodeDisplay from './QRCodeDisplay';
import QRCodeScanner from './QRCodeScanner';
import PaymentRequestsModal from './PaymentRequestsModal';

const UserDashboard = () => {
  const { currentUser, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [depositAmount, setDepositAmount] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showQRDisplay, setShowQRDisplay] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showPaymentRequests, setShowPaymentRequests] = useState(false);
  const [requestAmount, setRequestAmount] = useState('');
  const [requestTo, setRequestTo] = useState('');
  const [requestDescription, setRequestDescription] = useState('');
  const [bankUpdates, setBankUpdates] = useState([]);

  // Fetch bank updates from API
  useEffect(() => {
    const fetchBankUpdates = async () => {
      try {
        // You can replace this with actual API endpoint
        // For now, we'll use mock data from localStorage
        const updates = JSON.parse(localStorage.getItem('bankUpdates') || '[]');
        setBankUpdates(updates.slice(-5).reverse()); // Get last 5 updates
      } catch (err) {
        console.error('Failed to fetch bank updates:', err);
      }
    };
    fetchBankUpdates();
  }, []);

  const handleDeposit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const validation = validateAmount(depositAmount);
      if (!validation.valid) {
        setError(validation.error);
        return;
      }

      const amount = parseFloat(depositAmount);
      const newBalance = currentUser.balance + amount;

      // Update balance
      const updatedUser = {
        ...currentUser,
        balance: newBalance,
      };

      // Add transaction
      addTransaction(currentUser.atmNumber, 'deposit', amount);

      // Update context
      updateUser(updatedUser);

      setSuccess(`Deposit of ₹${amount.toFixed(2)} successful!`);
      setDepositAmount('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTransfer = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const atmValidation = validateAtmNumber(transferTo);
      if (!atmValidation.valid) {
        setError(atmValidation.error);
        return;
      }

      const amountValidation = validateAmount(transferAmount);
      if (!amountValidation.valid) {
        setError(amountValidation.error);
        return;
      }

      // Check if recipient exists
      const recipient = getUserByAtmNumber(transferTo);
      if (!recipient) {
        setError('Recipient ATM number not found');
        return;
      }

      if (transferTo === currentUser.atmNumber) {
        setError('Cannot transfer to your own account');
        return;
      }

      const amount = parseFloat(transferAmount);

      if (currentUser.balance < amount) {
        setError('Insufficient balance');
        return;
      }

      // Update current user balance
      const newSenderBalance = currentUser.balance - amount;
      const updatedCurrentUser = {
        ...currentUser,
        balance: newSenderBalance,
      };

      // Update recipient balance
      const newRecipientBalance = recipient.balance + amount;
      const updatedRecipient = {
        ...recipient,
        balance: newRecipientBalance,
      };

      // Add transactions
      addTransaction(
        currentUser.atmNumber,
        'transfer',
        amount,
        transferTo
      );
      addTransaction(
        transferTo,
        'transfer',
        amount,
        null,
        currentUser.atmNumber
      );

      // Update current user
      updateUser(updatedCurrentUser);

      setSuccess(
        `Transfer of ₹${amount.toFixed(2)} to ${recipient.name} successful!`
      );
      setTransferAmount('');
      setTransferTo('');
    } catch (err) {
      setError(err.message);
    }
  };

  const recentTransactions = currentUser.transactions
    .slice()
    .reverse()
    .slice(0, 5);

  // Calculate stats
  const stats = useMemo(() => {
    const deposits = currentUser.transactions.filter((t) => t.type === 'deposit');
    const transfers = currentUser.transactions.filter((t) => t.type === 'transfer');
    const totalDeposited = deposits.reduce((sum, t) => sum + t.amount, 0);
    const totalTransferred = transfers.reduce((sum, t) => sum + t.amount, 0);

    return {
      depositCount: deposits.length,
      transferCount: transfers.length,
      totalDeposited,
      totalTransferred,
    };
  }, [currentUser.transactions]);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    let filtered = currentUser.transactions.slice().reverse();
    if (filterType === 'deposit') {
      filtered = filtered.filter((t) => t.type === 'deposit');
    } else if (filterType === 'transfer') {
      filtered = filtered.filter((t) => t.type === 'transfer');
    }
    return filtered.slice(0, 5);
  }, [currentUser.transactions, filterType]);

  const handleRequestPayment = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const atmValidation = validateAtmNumber(requestTo);
      if (!atmValidation.valid) {
        setError(atmValidation.error);
        return;
      }

      const amountValidation = validateAmount(requestAmount);
      if (!amountValidation.valid) {
        setError(amountValidation.error);
        return;
      }

      const recipient = getUserByAtmNumber(requestTo);
      if (!recipient) {
        setError('Recipient ATM number not found');
        return;
      }

      if (requestTo === currentUser.atmNumber) {
        setError('Cannot request from yourself');
        return;
      }

      createPaymentRequest(
        requestTo,
        currentUser.atmNumber,
        parseFloat(requestAmount),
        requestDescription
      );

      setSuccess(
        `Payment request of ₹${parseFloat(requestAmount).toFixed(2)} sent to ${recipient.name}`
      );
      setRequestAmount('');
      setRequestTo('');
      setRequestDescription('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Balance Card */}
      <div className="bg-gradient-to-br from-cyan-400/20 to-cyan-500/20 border border-cyan-400/50 rounded-2xl p-8 backdrop-blur-lg">
        <p className="text-gray-300 text-sm mb-2">Account Balance</p>
        <h2 className="text-5xl font-bold text-cyan-400">
          ₹{currentUser.balance.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </h2>
        <p className="text-gray-400 text-sm mt-3">ATM: {currentUser.atmNumber}</p>
      </div>

      {/* Account Info & Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Account Status */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-gray-400 text-xs uppercase font-semibold mb-2">
            Account Status
          </p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <p className="text-white font-semibold">Active</p>
          </div>
        </div>

        {/* Total Deposits */}
        <div className="bg-gradient-to-br from-green-400/20 to-green-500/20 border border-green-400/30 rounded-xl p-4">
          <p className="text-gray-300 text-xs uppercase font-semibold mb-2">
            Total Deposits
          </p>
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-green-400" />
            <div>
              <p className="text-green-400 font-bold">₹{stats.totalDeposited.toFixed(2)}</p>
              <p className="text-green-300 text-xs">{stats.depositCount} times</p>
            </div>
          </div>
        </div>

        {/* Total Transfers */}
        <div className="bg-gradient-to-br from-purple-400/20 to-purple-500/20 border border-purple-400/30 rounded-xl p-4">
          <p className="text-gray-300 text-xs uppercase font-semibold mb-2">
            Total Transfers
          </p>
          <div className="flex items-center gap-2">
            <TrendingDown size={18} className="text-purple-400" />
            <div>
              <p className="text-purple-400 font-bold">₹{stats.totalTransferred.toFixed(2)}</p>
              <p className="text-purple-300 text-xs">{stats.transferCount} times</p>
            </div>
          </div>
        </div>

        {/* Transaction Count */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-gray-400 text-xs uppercase font-semibold mb-2">
            Total Transactions
          </p>
          <p className="text-cyan-400 font-bold text-2xl">
            {currentUser.transactions.length}
          </p>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
          <p className="text-red-200 text-sm">{error}</p>
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
          <p className="text-green-200 text-sm">{success}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 font-medium transition-all whitespace-nowrap ${
            activeTab === 'overview'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('deposit')}
          className={`px-4 py-2 font-medium transition-all whitespace-nowrap ${
            activeTab === 'deposit'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Deposit
        </button>
        <button
          onClick={() => setActiveTab('transfer')}
          className={`px-4 py-2 font-medium transition-all whitespace-nowrap ${
            activeTab === 'transfer'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Transfer
        </button>
        <button
          onClick={() => setActiveTab('qr')}
          className={`px-4 py-2 font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'qr'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <QrCode size={16} />
          QR Pay
        </button>
        <button
          onClick={() => setActiveTab('request')}
          className={`px-4 py-2 font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'request'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <DollarSign size={16} />
          Request
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <History size={20} />
              Recent Transactions
            </h3>

            {/* Filter Dropdown */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
            >
              <option value="all">All Transactions</option>
              <option value="deposit">Deposits Only</option>
              <option value="transfer">Transfers Only</option>
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="p-6 bg-white/5 border border-white/10 rounded-lg text-center">
              <p className="text-gray-400">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTransactions.map((txn, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedTransaction(txn);
                    setShowModal(true);
                  }}
                  className="w-full p-4 bg-white/5 border border-white/10 rounded-lg flex justify-between items-center hover:bg-white/10 hover:border-cyan-400/50 transition-all text-left cursor-pointer"
                >
                  <div>
                    <p className="text-white font-medium capitalize">
                      {txn.type}
                      {txn.type === 'transfer' && txn.to && ` to ${txn.to}`}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {new Date(txn.date).toLocaleString()}
                    </p>
                  </div>
                  <p
                    className={`font-semibold ${
                      txn.type === 'deposit' ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {txn.type === 'deposit' ? '+' : '-'}₹{txn.amount.toFixed(2)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Deposit Tab */}
      {activeTab === 'deposit' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Plus size={20} />
            Deposit Money
          </h3>

          <form onSubmit={handleDeposit} className="space-y-4">
            <div>
              <label className="block text-gray-200 text-sm font-medium mb-2">
                Amount to Deposit
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-yellow-400 font-semibold">
                  ₹
                </span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  step="0.01"
                  min="0"
                  className="w-full pl-8 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-green-400 to-green-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-green-400/50 transition-all"
            >
              Confirm Deposit
            </button>
          </form>
        </div>
      )}

      {/* Transfer Tab */}
      {activeTab === 'transfer' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Send size={20} />
            Transfer Money
          </h3>

          <form onSubmit={handleTransfer} className="space-y-4">
            <div>
              <label className="block text-gray-200 text-sm font-medium mb-2">
                Recipient ATM Number
              </label>
              <input
                type="text"
                placeholder="10-digit ATM number"
                value={transferTo}
                onChange={(e) => setTransferTo(e.target.value)}
                maxLength="10"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-gray-200 text-sm font-medium mb-2">
                Amount to Transfer
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-yellow-400 font-semibold">
                  ₹
                </span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  step="0.01"
                  min="0"
                  className="w-full pl-8 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-blue-400 to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-400/50 transition-all"
            >
              Send Transfer
            </button>
          </form>
        </div>
      )}

      {/* QR Pay Tab */}
      {activeTab === 'qr' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* My QR Code */}
            <div className="bg-gradient-to-br from-purple-400/20 to-purple-500/20 border border-purple-400/50 rounded-2xl p-6 text-center">
              <QrCode size={40} className="mx-auto mb-3 text-purple-400" />
              <h3 className="text-white font-semibold mb-2">Share Your QR</h3>
              <p className="text-gray-400 text-sm mb-4">
                Others can scan to send you money
              </p>
              <button
                onClick={() => setShowQRDisplay(true)}
                className="w-full px-4 py-2 bg-purple-500/30 hover:bg-purple-500/50 text-purple-300 rounded-lg transition-all font-semibold"
              >
                View My QR Code
              </button>
            </div>

            {/* Scan QR Code */}
            <div className="bg-gradient-to-br from-blue-400/20 to-blue-500/20 border border-blue-400/50 rounded-2xl p-6 text-center">
              <QrCode size={40} className="mx-auto mb-3 text-blue-400" />
              <h3 className="text-white font-semibold mb-2">Scan to Pay</h3>
              <p className="text-gray-400 text-sm mb-4">
                Upload a QR to send money
              </p>
              <button
                onClick={() => setShowQRScanner(true)}
                className="w-full px-4 py-2 bg-blue-500/30 hover:bg-blue-500/50 text-blue-300 rounded-lg transition-all font-semibold"
              >
                Scan QR Code
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Payment Tab */}
      {activeTab === 'request' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Request Money Form */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <DollarSign size={20} />
                Request Money
              </h3>

              <form onSubmit={handleRequestPayment} className="space-y-4">
                <div>
                  <label className="block text-gray-200 text-sm font-medium mb-2">
                    From ATM Number
                  </label>
                  <input
                    type="text"
                    placeholder="10-digit ATM number"
                    value={requestTo}
                    onChange={(e) => setRequestTo(e.target.value)}
                    maxLength="10"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-200 text-sm font-medium mb-2">
                    Amount (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-yellow-400 font-semibold">
                      ₹
                    </span>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={requestAmount}
                      onChange={(e) => setRequestAmount(e.target.value)}
                      step="0.01"
                      min="0"
                      className="w-full pl-8 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-200 text-sm font-medium mb-2">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Lunch money"
                    value={requestDescription}
                    onChange={(e) => setRequestDescription(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-orange-400 to-orange-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-orange-400/50 transition-all"
                >
                  Send Request
                </button>
              </form>
            </div>

            {/* Payment Requests List */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Bell size={20} />
                  Pending Requests
                </h3>
                <button
                  onClick={() => setShowPaymentRequests(true)}
                  className="px-3 py-1 bg-cyan-500/30 text-cyan-300 rounded text-xs font-semibold hover:bg-cyan-500/50 transition-all"
                >
                  View All
                </button>
              </div>

              <div className="space-y-2">
                {(currentUser.paymentRequests || [])
                  .filter((r) => r.status === 'pending')
                  .slice(0, 3)
                  .map((req) => (
                    <div key={req.id} className="p-3 bg-yellow-500/10 border border-yellow-500/50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-white font-semibold text-sm">{req.fromName}</p>
                          <p className="text-gray-400 text-xs">₹{req.amount.toFixed(2)}</p>
                        </div>
                        <span className="px-2 py-1 bg-yellow-500/30 text-yellow-300 rounded text-xs font-semibold">
                          Pending
                        </span>
                      </div>
                    </div>
                  ))}

                {(!currentUser.paymentRequests || currentUser.paymentRequests.filter((r) => r.status === 'pending').length === 0) && (
                  <p className="text-gray-400 text-sm text-center py-4">
                    No pending requests
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bank Updates Section */}
      <div className="mt-8 pt-6 border-t border-white/10">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={20} className="text-blue-400" />
          <h3 className="text-xl font-semibold text-white">Banking Updates</h3>
        </div>
        {bankUpdates.length === 0 ? (
          <div className="p-6 bg-white/5 border border-white/10 rounded-lg text-center">
            <p className="text-gray-400">No bank updates at the moment</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {bankUpdates.map((update, idx) => (
              <div
                key={idx}
                className="p-4 bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-400/30 rounded-lg"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1">
                    <p className="text-white font-semibold text-base">{update.title}</p>
                    <p className="text-gray-300 text-sm mt-1">{update.message}</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-500/30 text-blue-200 rounded-full text-xs font-semibold whitespace-nowrap">
                    {update.type || 'Update'}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-2">
                  {update.timestamp ? new Date(update.timestamp).toLocaleString() : new Date().toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        transaction={selectedTransaction}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />

      {/* QR Code Display Modal */}
      <QRCodeDisplay
        user={currentUser}
        isOpen={showQRDisplay}
        onClose={() => setShowQRDisplay(false)}
      />

      {/* QR Code Scanner Modal */}
      <QRCodeScanner
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onSuccess={(msg) => {
          setSuccess(msg);
          setShowQRScanner(false);
        }}
      />

      {/* Payment Requests Modal */}
      <PaymentRequestsModal
        user={currentUser}
        isOpen={showPaymentRequests}
        onClose={() => setShowPaymentRequests(false)}
        onSuccess={(msg) => {
          setSuccess(msg);
          setShowPaymentRequests(false);
        }}
      />
    </div>
  );
};

export default UserDashboard;
