import React, { useState, useMemo, useEffect } from 'react';
import { getAllUsers, getAllTransactions, deleteUser, updateUser } from '../utils/storage';
import { Users, Trash2, Edit2, Search, Eye, Lock, Unlock, Download, TrendingUp, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import UserDetailsModal from './UserDetailsModal';
import TransactionModal from './TransactionModal';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState(getAllUsers());
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [userTransactions, setUserTransactions] = useState([]);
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

  const handleDeleteUser = (atmNumber) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        deleteUser(atmNumber);
        setUsers(getAllUsers());
        setSuccess('User deleted successfully');
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleViewUserDetails = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleViewUserTransactions = (atmNumber) => {
    const user = users.find((u) => u.atmNumber === atmNumber);
    if (user) {
      setUserTransactions(user.transactions.slice().reverse());
      setActiveTab('transactions');
      setShowUserModal(false);
    }
  };

  // Search and filter users
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    return users.filter(
      (user) =>
        user.atmNumber.includes(searchQuery) ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  const handleFreezeAccount = (atmNumber, isFrozen) => {
    try {
      updateUser(atmNumber, {
        accountStatus: isFrozen ? 'active' : 'frozen',
      });
      setUsers(getAllUsers());
      setSuccess(
        isFrozen
          ? 'Account unfrozen successfully'
          : 'Account frozen successfully'
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExportData = () => {
    try {
      const dataToExport = {
        users: users.map((u) => ({
          atmNumber: u.atmNumber,
          name: u.name,
          email: u.email,
          balance: u.balance,
          accountStatus: u.accountStatus,
          transactionCount: u.transactions.length,
          totalDeposited: u.transactions
            .filter((t) => t.type === 'deposit')
            .reduce((sum, t) => sum + t.amount, 0),
          totalTransferred: u.transactions
            .filter((t) => t.type === 'transfer')
            .reduce((sum, t) => sum + t.amount, 0),
        })),
        totalUsers: users.length,
        totalBalance: users.reduce((sum, u) => sum + u.balance, 0),
        totalTransactions: getAllTransactions().length,
        exportDate: new Date().toLocaleString(),
      };

      const dataStr = JSON.stringify(dataToExport, null, 2);
      const link = document.createElement('a');
      link.href = 'data:application/json,' + encodeURIComponent(dataStr);
      link.download = `nova-bank-export-${Date.now()}.json`;
      link.click();
      setSuccess('Data exported successfully');
    } catch (err) {
      setError('Export failed');
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user.atmNumber);
    setEditName(user.name);
    setEditEmail(user.email);
  };

  const handleSaveEdit = () => {
    setError('');
    setSuccess('');

    try {
      if (editName.trim().length < 2) {
        setError('Name must be at least 2 characters');
        return;
      }

      if (!editEmail.includes('@')) {
        setError('Invalid email format');
        return;
      }

      updateUser(editingUser, {
        name: editName,
        email: editEmail,
      });

      setUsers(getAllUsers());
      setEditingUser(null);
      setSuccess('User updated successfully');
    } catch (err) {
      setError(err.message);
    }
  };

  const allTransactions = getAllTransactions();
  const totalBalance = users.reduce((sum, user) => sum + user.balance, 0);
  const totalTransactions = allTransactions.length;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-purple-400/20 to-purple-500/20 border border-purple-400/50 rounded-2xl p-6">
          <p className="text-gray-300 text-sm mb-2">Total Users</p>
          <h3 className="text-4xl font-bold text-purple-400">{users.length}</h3>
        </div>

        <div className="bg-gradient-to-br from-yellow-400/20 to-yellow-500/20 border border-yellow-400/50 rounded-2xl p-6">
          <p className="text-gray-300 text-sm mb-2">Total Transactions</p>
          <h3 className="text-4xl font-bold text-yellow-400">{totalTransactions}</h3>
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
      <div className="flex gap-2 border-b border-white/10">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 font-medium transition-all flex items-center gap-2 ${
            activeTab === 'users'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Users size={18} />
          Users
        </button>
        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 font-medium transition-all ${
            activeTab === 'transactions'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Transactions
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Action Buttons */}
          <div className="flex gap-2 justify-end">
            <button
              onClick={handleExportData}
              className="px-6 py-3 bg-green-500/30 hover:bg-green-500/50 text-green-300 rounded-lg transition-all flex items-center gap-2 text-base font-semibold"
            >
              <Download size={20} />
              Export Data
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              size={20}
              className="absolute left-3 top-3 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by ATM number, name, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
            />
          </div>

          {/* Search Results Count */}
          {searchQuery && (
            <p className="text-sm text-gray-400">
              Found {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''}
            </p>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    Name
                  </th>
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    ATM Number
                  </th>
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    Email
                  </th>
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    Balance
                  </th>
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    Txns
                  </th>
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    Status
                  </th>
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    Role
                  </th>
                  <th className="px-8 py-4 text-left text-gray-300 font-semibold text-base">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-8 text-center text-gray-400">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.atmNumber}
                      className="border-b border-white/5 hover:bg-white/5 transition-all"
                    >
                      <td className="px-8 py-5 text-white text-base">
                        {editingUser === user.atmNumber ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="px-2 py-1 bg-white/10 border border-white/20 rounded text-white"
                          />
                        ) : (
                          user.name
                        )}
                      </td>
                      <td className="px-8 py-5 text-gray-400 font-mono text-base">
                        {user.atmNumber}
                      </td>
                      <td className="px-8 py-5 text-gray-400 text-base">
                        {editingUser === user.atmNumber ? (
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            className="px-2 py-1 bg-white/10 border border-white/20 rounded text-white w-full"
                          />
                        ) : (
                          user.email
                        )}
                      </td>
                      <td className="px-8 py-5 text-cyan-400 font-semibold text-base">
                        ₹{user.balance.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-8 py-5 text-gray-300 text-base">
                        <span className="inline-block px-2 py-1 bg-gray-500/20 text-gray-300 rounded text-xs">
                          {user.transactions.length}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.accountStatus === 'frozen'
                              ? 'bg-orange-500/30 text-orange-200'
                              : 'bg-green-500/30 text-green-200'
                          }`}
                        >
                          {user.accountStatus === 'frozen' ? '🔒 Frozen' : '✓ Active'}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.role === 'admin'
                              ? 'bg-red-500/30 text-red-200'
                              : 'bg-blue-500/30 text-blue-200'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex gap-3">
                          {editingUser === user.atmNumber ? (
                            <>
                              <button
                                onClick={handleSaveEdit}
                                className="px-4 py-2 bg-green-500/30 text-green-200 hover:bg-green-500/50 rounded text-base transition-all font-semibold"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingUser(null)}
                                className="px-4 py-2 bg-gray-500/30 text-gray-200 hover:bg-gray-500/50 rounded text-base transition-all font-semibold"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleViewUserDetails(user)}
                                className="px-4 py-2 bg-purple-500/30 text-purple-200 hover:bg-purple-500/50 rounded text-base transition-all flex items-center gap-2 font-semibold"
                                title="View Details"
                              >
                                <Eye size={18} />
                                View
                              </button>
                              {user.role !== 'admin' && (
                                <button
                                  onClick={() => handleEditUser(user)}
                                  className="px-4 py-2 bg-blue-500/30 text-blue-200 hover:bg-blue-500/50 rounded text-base transition-all flex items-center gap-2 font-semibold"
                                  title="Edit User"
                                >
                                  <Edit2 size={18} />
                                  Edit
                                </button>
                              )}
                              {user.role !== 'admin' && (
                                <button
                                  onClick={() =>
                                    handleFreezeAccount(
                                      user.atmNumber,
                                      user.accountStatus === 'frozen'
                                    )
                                  }
                                  className={`px-4 py-2 rounded text-base transition-all flex items-center gap-2 font-semibold ${
                                    user.accountStatus === 'frozen'
                                      ? 'bg-orange-500/30 text-orange-200 hover:bg-orange-500/50'
                                      : 'bg-yellow-500/30 text-yellow-200 hover:bg-yellow-500/50'
                                  }`}
                                  title={
                                    user.accountStatus === 'frozen'
                                      ? 'Unfreeze Account'
                                      : 'Freeze Account'
                                  }
                                >
                                  {user.accountStatus === 'frozen' ? (
                                    <Unlock size={18} />
                                  ) : (
                                    <Lock size={18} />
                                  )}
                                  {user.accountStatus === 'frozen' ? 'Unfreeze' : 'Freeze'}
                                </button>
                              )}
                              {user.role !== 'admin' && (
                                <button
                                  onClick={() => handleDeleteUser(user.atmNumber)}
                                  className="px-4 py-2 bg-red-500/30 text-red-200 hover:bg-red-500/50 rounded text-base transition-all flex items-center gap-2 font-semibold"
                                  title="Delete User"
                                >
                                  <Trash2 size={18} />
                                  Delete
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="space-y-2">
          {userTransactions.length > 0 ? (
            <>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-white">
                  User Transactions
                </h3>
                <button
                  onClick={() => {
                    setUserTransactions([]);
                    setSearchQuery('');
                  }}
                  className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  ← Back to All Users
                </button>
              </div>
              {userTransactions.map((txn, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedTransaction(txn);
                    setShowTransactionModal(true);
                  }}
                  className="w-full p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:border-cyan-400/50 transition-all text-left cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-white font-medium capitalize">
                        {txn.type}
                        {txn.type === 'transfer' && txn.to && ` to ${txn.to}`}
                        {txn.type === 'transfer' && txn.from && ` from ${txn.from}`}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {new Date(txn.date).toLocaleString()}
                      </p>
                    </div>
                    <p
                      className={`font-semibold ${
                        txn.type === 'deposit' ? 'text-green-400' : 'text-cyan-400'
                      }`}
                    >
                      ₹{txn.amount.toFixed(2)}
                    </p>
                  </div>
                </button>
              ))}
            </>
          ) : (
            <>
              {allTransactions.length === 0 ? (
                <div className="p-6 bg-white/5 border border-white/10 rounded-lg text-center">
                  <p className="text-gray-400">No transactions</p>
                </div>
              ) : (
                allTransactions.map((txn, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedTransaction(txn);
                      setShowTransactionModal(true);
                    }}
                    className="w-full p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:border-cyan-400/50 transition-all text-left cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-white font-medium">
                          {txn.userName} ({txn.atmNumber})
                        </p>
                        <p className="text-gray-400 text-sm capitalize">
                          {txn.type}
                          {txn.type === 'transfer' && txn.to && ` to ${txn.to}`}
                          {txn.type === 'transfer' && txn.from && ` from ${txn.from}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-semibold ${
                            txn.type === 'deposit' ? 'text-green-400' : 'text-cyan-400'
                          }`}
                        >
                          ₹{txn.amount.toFixed(2)}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {new Date(txn.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </>
          )}
        </div>
      )}

      {/* Modals */}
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

      {/* Modals */}
      <UserDetailsModal
        user={selectedUser}
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        onViewTransactions={handleViewUserTransactions}
      />

      <TransactionModal
        transaction={selectedTransaction}
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
      />
    </div>
  );
};

export default AdminDashboard;
