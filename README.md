# 🏦 Nova Bank - Premium Banking Frontend

A modern, responsive banking application built with React, Vite, Tailwind CSS, and React Router. Features a sleek dark theme with glassmorphism design, complete user authentication, QR code payments, and role-based dashboards.

## 🎯 Features

### 👤 User Features
- **Account Management**: Register with ATM number, PIN, name, and email
- **Secure Login**: ATM number and PIN authentication
- **Automatic QR Code**: Unique QR code generated for every user during registration
- **Dashboard**: View account balance, stats, and transaction history
- **Deposit Money**: Add funds to your account
- **Transfer Money**: Send money to other users by ATM number
- **QR Code Payments**: 
  - View & download your personal QR code
  - Pay via QR by uploading someone's QR code
  - Enter amount and complete transfer instantly
- **Payment Requests**: 
  - Request money from other users
  - View pending payment requests
  - Accept or reject requests
  - Track request status
- **Transaction Filters**: Filter by deposit/transfer types
- **Transaction Details**: View detailed information about any transaction
- **Transaction History**: Track all deposits and transfers with timestamps

### 🛠 Admin Features
- **User Management**: View all registered users in a table format
- **Advanced Search**: Search users by ATM number, name, or email
- **User Statistics**: View user details and transaction history
- **Account Freezing**: Freeze/Unfreeze user accounts
- **Delete Users**: Remove user accounts
- **Edit Users**: Update user name and email
- **Balance Overview**: See total balance across all accounts
- **Account Status**: View active/frozen status for each user
- **Transaction Analytics**: View all system transactions with user details
- **Data Export**: Export all user and transaction data to JSON
- **User Activity**: View user's transaction count and details

### 🎨 Design Features
- **Modern Dark Theme**: Premium glassmorphism UI
- **Gradient Accents**: Cyan/blue color scheme throughout
- **Smooth Animations**: Float and glow effects
- **Responsive Design**: Works perfectly on desktop and mobile
- **Backdrop Blur**: Modern glass-effect cards
- **Smooth Transitions**: Hover effects and page transitions

## 🛠 Tech Stack

- **React 18** - UI library
- **Vite** - Build tool (blazing fast)
- **Tailwind CSS** - Utility-first CSS framework
- **React Router v6** - Client-side routing
- **Lucide React** - Beautiful SVG icons
- **QRCode.react** - QR code generation
- **localStorage** - Data persistence (no backend)

## 📦 Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── UserDashboard.jsx      # User dashboard with deposit/transfer
│   │   ├── AdminDashboard.jsx     # Admin dashboard with user management
│   │   └── ProtectedRoute.jsx     # Route protection component
│   ├── pages/
│   │   ├── Landing.jsx            # Home page
│   │   ├── Login.jsx              # Login page
│   │   ├── Register.jsx           # Registration page
│   │   └── Dashboard.jsx          # Main dashboard (role-based)
│   ├── context/
│   │   └── AuthContext.jsx        # Authentication context
│   ├── utils/
│   │   ├── storage.js             # localStorage utilities
│   │   ├── validation.js          # Form validation
│   │   └── index.js               # Utils export
│   ├── App.jsx                    # Main app component
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles + Tailwind
├── index.html                     # HTML template
├── vite.config.js                 # Vite configuration
├── tailwind.config.js             # Tailwind configuration
├── postcss.config.js              # PostCSS configuration
├── package.json                   # Dependencies
└── .gitignore                     # Git ignore rules
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Navigate to the client folder:**
```bash
cd client
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm run dev
```

The app will open in your browser at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

This creates an optimized build in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## 🔐 Demo Credentials

**Admin Account:**
- ATM Number: `1234567890`
- PIN: `1234`

**User Account:**
- ATM Number: `9876543210`
- PIN: `5678`

## 📱 Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Home page with login/register buttons |
| `/login` | Login | ATM number and PIN authentication |
| `/register` | Register | Create new user account |
| `/dashboard` | Dashboard | Role-based dashboard (protected) |

## 💾 Data Storage

All data is stored in **localStorage** with the following structure:

```javascript
// Users array
{
  atmNumber: "1234567890",
  pin: "1234",
  name: "John Doe",
  email: "john@example.com",
  role: "user", // "user" or "admin"
  balance: 5000,
  transactions: [
    {
      type: "deposit" | "transfer",
      amount: 1000,
      to: "9876543210",
      from: null,
      date: "2024-01-15T10:30:00Z"
    }
  ]
}

// Current user session
{
  atmNumber: "1234567890",
  role: "user"
}
```

## 🎨 UI Components

### Cards & Backgrounds
- Glassmorphic cards with 10px blur
- Semi-transparent white (5-10% opacity)
- Subtle borders with 10-20% white opacity
- Smooth hover transitions

### Colors
- **Primary**: Cyan-400 (#06B6D4)
- **Success**: Green-400
- **Danger**: Red-500
- **Background**: Dark-900 (#0f0f1e)

### Animations
- `float`: Gentle vertical movement
- `glow`: Subtle glowing effect on cards
- Hover scale effects on buttons
- Smooth page transitions

## ✨ Features to Add Later

- 🔒 OTP verification screen (UI only)
- 📊 Transaction charts (Recharts)
- 🎬 Advanced animations (Framer Motion)
- 🔍 Transaction filters (date range, type)
- 💬 Notifications system
- 🌙 Dark/Light mode toggle
- 📱 PWA support

## 🤝 Contributing

Feel free to customize and extend this project. Some ideas:
- Add backend API integration
- Implement real authentication
- Add more transaction types
- Create detailed analytics
- Add multi-language support

## 📝 License

This project is open source and available under the MIT License.

## 🙋 Support

For questions or issues, feel free to reach out!

---

Made with ❤️ using React & Tailwind CSS
