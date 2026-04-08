// localStorage utilities
export const STORAGE_KEYS = {
  USERS: 'nova_bank_users',
  CURRENT_USER: 'nova_bank_current_user',
};

// Initialize default users if localStorage is empty
export const initializeDefaultUsers = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const defaultUsers = [
      {
        atmNumber: '1234567890',
        pin: '1234',
        name: 'Sathwik Kumar',
        email: 'sathwik@novabank.com',
        role: 'admin',
        balance: 50000,
        qrCode: 'nova-bank://1234567890/Sathwik Kumar',
        phone: '+91-9999999999',
        upiId: '1234567890@novabank',
        accountStatus: 'active',
        transactions: [],
        paymentRequests: [],
        createdAt: new Date().toISOString(),
      },
      {
        atmNumber: '9876543210',
        pin: '5678',
        name: 'John Doe',
        email: 'john@email.com',
        role: 'user',
        balance: 10000,
        qrCode: 'nova-bank://9876543210/John Doe',
        phone: '+91-8888888888',
        upiId: '9876543210@novabank',
        accountStatus: 'active',
        transactions: [],
        paymentRequests: [],
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }
};

// Get all users
export const getAllUsers = () => {
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
};

// Get user by ATM number
export const getUserByAtmNumber = (atmNumber) => {
  const users = getAllUsers();
  return users.find((user) => user.atmNumber === atmNumber);
};

// Save users
export const saveUsers = (users) => {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

// Get current user
export const getCurrentUser = () => {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

// Set current user
export const setCurrentUser = (user) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

// Clear current user (logout)
export const clearCurrentUser = () => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

// Register user
export const registerUser = (atmNumber, pin, name, email, role = 'user') => {
  if (getUserByAtmNumber(atmNumber)) {
    throw new Error('ATM Number already exists');
  }

  const users = getAllUsers();
  const qrCode = `nova-bank://${atmNumber}/${name}`;
  const newUser = {
    atmNumber,
    pin,
    name,
    email,
    role,
    balance: 0,
    qrCode,
    phone: '',
    upiId: `${atmNumber}@novabank`,
    accountStatus: 'active',
    transactions: [],
    paymentRequests: [],
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);
  return newUser;
};

// Login user
export const loginUser = (atmNumber, pin) => {
  const user = getUserByAtmNumber(atmNumber);
  
  if (!user) {
    throw new Error('ATM Number not found');
  }

  if (user.pin !== pin) {
    throw new Error('Invalid PIN');
  }

  return user;
};

// Update user balance
export const updateUserBalance = (atmNumber, newBalance) => {
  const users = getAllUsers();
  const userIndex = users.findIndex((u) => u.atmNumber === atmNumber);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  users[userIndex].balance = newBalance;
  saveUsers(users);
  return users[userIndex];
};

// Add transaction
export const addTransaction = (
  atmNumber,
  type,
  amount,
  to = null,
  from = null
) => {
  const users = getAllUsers();
  const userIndex = users.findIndex((u) => u.atmNumber === atmNumber);

  if (userIndex === -1) {
    throw new Error('User not found');
  }

  const transaction = {
    type,
    amount,
    to: to || null,
    from: from || null,
    date: new Date().toISOString(),
  };

  users[userIndex].transactions.push(transaction);
  saveUsers(users);
  return transaction;
};

// Delete user
export const deleteUser = (atmNumber) => {
  const users = getAllUsers();
  const filteredUsers = users.filter((u) => u.atmNumber !== atmNumber);
  saveUsers(filteredUsers);
};

// Update user
export const updateUser = (atmNumber, updates) => {
  const users = getAllUsers();
  const userIndex = users.findIndex((u) => u.atmNumber === atmNumber);

  if (userIndex === -1) {
    throw new Error('User not found');
  }

  users[userIndex] = { ...users[userIndex], ...updates };
  saveUsers(users);
  return users[userIndex];
};

// Get all transactions
export const getAllTransactions = () => {
  const users = getAllUsers();
  const allTransactions = [];

  users.forEach((user) => {
    user.transactions.forEach((transaction) => {
      allTransactions.push({
        ...transaction,
        atmNumber: user.atmNumber,
        userName: user.name,
      });
    });
  });

  return allTransactions.sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
};

// Create payment request
export const createPaymentRequest = (fromAtmNumber, toAtmNumber, amount, description = '') => {
  const users = getAllUsers();
  const recipient = users.find((u) => u.atmNumber === toAtmNumber);

  if (!recipient) {
    throw new Error('Recipient not found');
  }

  const sender = users.find((u) => u.atmNumber === fromAtmNumber);
  const paymentRequest = {
    id: `req_${Date.now()}`,
    fromAtmNumber,
    fromName: sender.name,
    toAtmNumber,
    amount,
    description,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  if (!recipient.paymentRequests) {
    recipient.paymentRequests = [];
  }
  recipient.paymentRequests.push(paymentRequest);
  saveUsers(users);
  return paymentRequest;
};

// Get payment requests for user
export const getPaymentRequests = (atmNumber) => {
  const user = getUserByAtmNumber(atmNumber);
  return user?.paymentRequests || [];
};

// Accept payment request
export const acceptPaymentRequest = (atmNumber, requestId) => {
  const users = getAllUsers();
  const user = users.find((u) => u.atmNumber === atmNumber);
  const request = user?.paymentRequests?.find((r) => r.id === requestId);

  if (!request) {
    throw new Error('Payment request not found');
  }

  if (user.balance < request.amount) {
    throw new Error('Insufficient balance');
  }

  user.balance -= request.amount;
  const sender = users.find((u) => u.atmNumber === request.fromAtmNumber);
  sender.balance += request.amount;

  addTransaction(atmNumber, 'transfer', request.amount, request.fromAtmNumber);
  addTransaction(request.fromAtmNumber, 'transfer', request.amount, null, atmNumber);

  request.status = 'accepted';
  request.acceptedAt = new Date().toISOString();
  saveUsers(users);

  return request;
};

// Reject payment request
export const rejectPaymentRequest = (atmNumber, requestId) => {
  const users = getAllUsers();
  const user = users.find((u) => u.atmNumber === atmNumber);
  const request = user?.paymentRequests?.find((r) => r.id === requestId);

  if (!request) {
    throw new Error('Payment request not found');
  }

  request.status = 'rejected';
  request.rejectedAt = new Date().toISOString();
  saveUsers(users);
  return request;
};

// Get user stats
export const getUserStats = (atmNumber) => {
  const user = getUserByAtmNumber(atmNumber);
  if (!user) return null;

  const deposits = user.transactions.filter((t) => t.type === 'deposit');
  const transfers = user.transactions.filter((t) => t.type === 'transfer');
  const totalDeposited = deposits.reduce((sum, t) => sum + t.amount, 0);
  const totalTransferred = transfers.reduce((sum, t) => sum + t.amount, 0);

  return {
    totalTransactions: user.transactions.length,
    deposits: deposits.length,
    transfers: transfers.length,
    totalDeposited,
    totalTransferred,
    pendingRequests: user.paymentRequests?.filter((r) => r.status === 'pending').length || 0,
  };
};

// Bank Updates Management
const BANK_UPDATES_KEY = 'bankUpdates';

// Get all bank updates
export const getBankUpdates = () => {
  const updates = localStorage.getItem(BANK_UPDATES_KEY);
  return updates ? JSON.parse(updates) : [];
};

// Add new bank update
export const addBankUpdate = (title, message, type = 'info') => {
  const updates = getBankUpdates();
  const newUpdate = {
    id: `update_${Date.now()}`,
    title,
    message,
    type, // 'info', 'warning', 'alert', 'maintenance'
    timestamp: new Date().toISOString(),
  };
  updates.push(newUpdate);
  localStorage.setItem(BANK_UPDATES_KEY, JSON.stringify(updates));
  return newUpdate;
};

// Delete bank update
export const deleteBankUpdate = (updateId) => {
  const updates = getBankUpdates();
  const filteredUpdates = updates.filter((u) => u.id !== updateId);
  localStorage.setItem(BANK_UPDATES_KEY, JSON.stringify(filteredUpdates));
};

// Initialize some default bank updates
export const initializeBankUpdates = () => {
  if (!localStorage.getItem(BANK_UPDATES_KEY)) {
    const defaultUpdates = [
      {
        id: 'default_1',
        title: 'Welcome to Nova Bank',
        message: 'Your digital banking platform is now live. Enjoy secure and fast transactions!',
        type: 'info',
        timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      },
      {
        id: 'default_2',
        title: 'System Maintenance',
        message: 'We are performing scheduled maintenance from 9 PM to 11 PM IST.',
        type: 'maintenance',
        timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      },
    ];
    localStorage.setItem(BANK_UPDATES_KEY, JSON.stringify(defaultUpdates));
  }
};
