# 🗳️ E-Voting System

A secure web-based electronic voting system built with Node.js, Express, and MySQL.

## ✨ Features

- **Voter Registration & Authentication**
- **Secure Voting Process**
- **Admin Dashboard with Statistics**
- **Real-time Vote Counting**
- **Session Management**
- **Mobile Responsive Design**

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL Server
- Git

### Installation

1. **Clone & Install**
   ```bash
   git clone <repository-url>
   cd MAINVOTING
   npm install
   ```

2. **Database Setup**
   ```bash
   npm run setup-db
   ```

3. **Start Server**
   ```bash
   npm start
   ```

4. **Access Application**
   - **Home:** http://localhost:3000
   - **Admin:** http://localhost:3000/admin
   - **Voter Login:** http://localhost:3000/voter_login.html

## 🔐 Test Credentials

### Admin
- **Username:** `admin`
- **Password:** `_admin`

### Sample Voters
- **Voter ID:** `5` | **Password:** `password12`
- **Voter ID:** `1234` | **Password:** `password14`
- **Voter ID:** `4566` | **Password:** `pranav123`

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript, Bootstrap
- **Security:** JWT, Express Sessions, Input Validation

## 📁 Project Structure

```
MAINVOTING/
├── server.js              # Main server file
├── package.json           # Dependencies
├── config.env            # Environment variables
├── evoting.sql           # Database schema
├── setup-database.js     # Database setup script
├── *.html               # Frontend pages
├── css/                 # Stylesheets
├── js/                  # JavaScript files
└── images/              # Assets
```

## 🔧 Configuration

Update `config.env` with your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=evoting
PORT=3000
```

## 📜 License

MIT License

---

**Developed by:** Rakshith PR, Yathish Shetty