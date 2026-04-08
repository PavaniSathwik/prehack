import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, X } from 'lucide-react';

const QRCodeDisplay = ({ user, isOpen, onClose }) => {
  if (!isOpen || !user) return null;

  const downloadQR = () => {
    const canvas = document.querySelector('canvas');
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `${user.name}_qr_code.png`;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-dark-800 to-dark-900 border border-white/10 rounded-2xl p-8 max-w-sm w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Your QR Code</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition-all"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {/* User Info */}
          <div className="p-4 bg-white/5 rounded-lg text-center">
            <p className="text-white font-semibold text-lg">{user.name}</p>
            <p className="text-gray-400 text-sm">{user.atmNumber}</p>
            <p className="text-cyan-400 text-xs mt-2">{user.upiId}</p>
          </div>

          {/* QR Code */}
          <div className="flex justify-center p-6 bg-white rounded-lg">
            <QRCodeSVG
              value={user.qrCode}
              size={200}
              level="H"
              includeMargin={true}
              fgColor="#000000"
              bgColor="#ffffff"
            />
          </div>

          {/* Instructions */}
          <div className="p-4 bg-cyan-400/10 border border-cyan-400/50 rounded-lg text-sm">
            <p className="text-gray-300">
              📱 <strong>Share this QR code</strong> to receive payments
            </p>
            <p className="text-gray-400 text-xs mt-2">
              Others can scan this QR to send you money
            </p>
          </div>

          {/* Download Button */}
          <button
            onClick={downloadQR}
            className="w-full py-2 bg-gradient-to-r from-green-400 to-green-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-green-400/50 transition-all flex items-center justify-center gap-2"
          >
            <Download size={18} />
            Download QR Code
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full py-2 bg-gray-500/30 hover:bg-gray-500/50 text-gray-200 rounded-lg transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRCodeDisplay;
