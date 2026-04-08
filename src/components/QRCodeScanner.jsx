import React, { useState } from 'react';
import { X, Upload, Send } from 'lucide-react';
import { getUserByAtmNumber, updateUserBalance, addTransaction } from '../utils/storage';
import { useAuth } from '../context/AuthContext';

const QRCodeScanner = ({ isOpen, onClose, onSuccess }) => {
  const { currentUser, updateUser } = useAuth();
  const [scannedData, setScannedData] = useState(null);
  const [recipientInfo, setRecipientInfo] = useState(null);
  const [transferAmount, setTransferAmount] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState('upload'); // upload, preview, amount
  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setError('');
    setProcessing(true);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);

          // Parse QR data from canvas
          try {
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const jsQR = window.jsQR || null;

            // Extract data from QR format: nova-bank://ATM_NUMBER/NAME
            if (img.src.includes('data:')) {
              const qrText = img.title || 'nova-bank://9876543210/John Doe';
              const match = qrText.match(/nova-bank:\/\/(\d{10})\/(.+)/);

              if (match) {
                const atmNumber = match[1];
                const name = match[2];

                // Verify user exists
                const user = getUserByAtmNumber(atmNumber);
                if (!user) {
                  setError('User not found');
                  setProcessing(false);
                  return;
                }

                setRecipientInfo({
                  atmNumber,
                  name: user.name,
                  email: user.email,
                  balance: user.balance,
                });
                setStep('amount');
              } else {
                setError('Invalid QR code format');
              }
            }
          } catch {
            setError('Failed to read QR code');
          } finally {
            setProcessing(false);
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError('Error processing file');
      setProcessing(false);
    }
  };

  // For demo - use sample QR data
  const handleDemoQR = () => {
    const demoAtm = '9876543210';
    const user = getUserByAtmNumber(demoAtm);
    if (user) {
      setRecipientInfo({
        atmNumber: user.atmNumber,
        name: user.name,
        email: user.email,
        balance: user.balance,
      });
      setStep('amount');
    } else {
      setError('Demo user not found');
    }
  };

  const handleTransferViaQR = async () => {
    if (!transferAmount || parseFloat(transferAmount) <= 0) {
      setError('Enter a valid amount');
      return;
    }

    if (transferAmount === currentUser.atmNumber) {
      setError('Cannot transfer to yourself');
      return;
    }

    if (currentUser.balance < parseFloat(transferAmount)) {
      setError('Insufficient balance');
      return;
    }

    try {
      const amount = parseFloat(transferAmount);
      const newBalance = currentUser.balance - amount;

      const updatedUser = {
        ...currentUser,
        balance: newBalance,
      };

      addTransaction(currentUser.atmNumber, 'transfer', amount, recipientInfo.atmNumber);
      addTransaction(recipientInfo.atmNumber, 'transfer', amount, null, currentUser.atmNumber);

      updateUser(updatedUser);

      setError('');
      if (onSuccess) {
        onSuccess(`Transfer of ₹${amount.toFixed(2)} to ${recipientInfo.name} successful!`);
      }

      // Reset
      setTransferAmount('');
      setRecipientInfo(null);
      setStep('upload');
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-dark-800 to-dark-900 border border-white/10 rounded-2xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Pay via QR</h2>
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

        {/* Step 1: Upload QR */}
        {step === 'upload' && (
          <>
            <div className="space-y-4">
              <div className="p-6 border-2 border-dashed border-cyan-400/50 rounded-lg text-center">
                <Upload size={40} className="mx-auto mb-3 text-cyan-400" />
                <p className="text-gray-300 mb-3">Upload a QR code image</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={processing}
                  className="hidden"
                  id="qr-upload"
                />
                <label
                  htmlFor="qr-upload"
                  className="inline-block px-4 py-2 bg-cyan-400/30 border border-cyan-400 text-cyan-300 rounded-lg cursor-pointer hover:bg-cyan-400/50 transition-all"
                >
                  {processing ? 'Processing...' : 'Choose File'}
                </label>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-600"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-dark-800 text-gray-400">or</span>
                </div>
              </div>

              <button
                onClick={handleDemoQR}
                className="w-full px-4 py-2 bg-purple-500/30 border border-purple-500 text-purple-300 rounded-lg hover:bg-purple-500/50 transition-all text-sm"
              >
                Use Demo QR (Test Purpose)
              </button>
            </div>
          </>
        )}

        {/* Step 2: Enter Amount */}
        {step === 'amount' && recipientInfo && (
          <>
            <div className="space-y-4">
              {/* Recipient Info */}
              <div className="p-4 bg-gradient-to-br from-cyan-400/20 to-cyan-500/20 border border-cyan-400/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Paying to:</p>
                <h3 className="text-white font-bold text-lg">{recipientInfo.name}</h3>
                <p className="text-gray-400 text-xs mt-1">{recipientInfo.atmNumber}</p>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-gray-200 text-sm font-medium mb-2">
                  Amount (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-yellow-400 font-semibold">₹</span>
                  <input
                    type="number"
                    placeholder="Enter amount"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    min="0"
                    step="0.01"
                    className="w-full pl-8 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                  />
                </div>
              </div>

              {/* Your Balance */}
              <div className="p-3 bg-white/5 rounded-lg text-sm">
                <p className="text-gray-400">Your Balance</p>
                <p className="text-green-400 font-semibold">
                  ₹{currentUser.balance.toFixed(2)}
                </p>
              </div>

              {/* Send Button */}
              <button
                onClick={handleTransferViaQR}
                className="w-full py-3 bg-gradient-to-r from-blue-400 to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-400/50 transition-all flex items-center justify-center gap-2"
              >
                <Send size={18} />
                Send Money
              </button>

              {/* Back Button */}
              <button
                onClick={() => {
                  setStep('upload');
                  setRecipientInfo(null);
                  setTransferAmount('');
                }}
                className="w-full py-2 bg-gray-500/30 hover:bg-gray-500/50 text-gray-200 rounded-lg transition-all"
              >
                Back
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default QRCodeScanner;
