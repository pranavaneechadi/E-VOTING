# E-Voting System - Node.js Version

A modern e-voting system converted from PHP to Node.js with Express.js framework. This system provides secure online voting capabilities for elections with separate admin and voter interfaces.

## 🚀 Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MySQL2** - Database driver for MySQL
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **express-session** - Session management
- **cors** - Cross-Origin Resource Sharing
- **helmet** - Security middleware
- **express-rate-limit** - Rate limiting
- **express-validator** - Input validation

### Frontend
- **HTML5** - Structure and markup
- **CSS3** - Styling with animations
- **Bootstrap 3.x** - Responsive UI framework
- **JavaScript/jQuery** - Client-side functionality
- **AJAX** - Asynchronous API calls

### Database
- **MySQL** - Relational database management system

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- npm (v6 or higher)
- MySQL (v5.7 or higher)
- Git

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd MAINVOTING
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Setup
1. Create a MySQL database named `evoting`
2. Import the database schema and data:
```bash
mysql -u root -p evoting < evoting.sql
```

### 4. Environment Configuration
1. Copy the configuration file:
```bash
cp config.env.example config.env
```

2. Update the configuration in `config.env`:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=evoting
DB_PORT=3306

# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=24h

# Session Configuration
SESSION_SECRET=your_super_secret_session_key_change_this_in_production

# Security Configuration
BCRYPT_ROUNDS=12
```

### 5. Start the Application

For development:
```bash
npm run dev
```

For production:
```bash
npm start
```

The application will be available at: `http://localhost:3000`

## 🔐 Default Credentials

### Admin Login
- **Username:** admin
- **Password:** _admin

### Sample Voter Credentials
- **Voter ID:** 546754, **Password:** password1
- **Voter ID:** 65786, **Password:** password2
- **Voter ID:** 896740, **Password:** password3

## 🏗️ System Architecture

### API Endpoints

#### Authentication
- `POST /api/admin/login` - Admin login
- `POST /api/voter/login` - Voter login
- `POST /api/admin/logout` - Admin logout
- `POST /api/voter/logout` - Voter logout

#### Voting
- `GET /api/candidates` - Get candidates list
- `POST /api/vote` - Submit vote (requires voter authentication)

#### Admin Functions
- `GET /api/admin/statistics` - Get voting statistics (requires admin authentication)
- `POST /api/admin/change-password` - Change admin password

### Frontend Pages
- `/` - Landing page
- `/admin` - Admin login
- `/voter-login` - Voter login
- `/cpanel` - Admin control panel
- `/voteballot` - Voting interface
- `/nomination` - Public candidates list

## 🛡️ Security Features

- **Input Validation** - Server-side validation using express-validator
- **SQL Injection Prevention** - Parameterized queries
- **XSS Protection** - Input sanitization
- **Rate Limiting** - Prevents brute force attacks
- **CORS Protection** - Configurable cross-origin policies
- **Helmet Security** - Sets various HTTP headers
- **JWT Authentication** - Secure admin authentication
- **Session Management** - Secure voter sessions
- **Duplicate Vote Prevention** - Database constraints

## 🔄 Key Features

### For Voters
- ✅ Secure voter authentication
- ✅ Interactive voting interface
- ✅ Candidate information display
- ✅ Vote confirmation system
- ✅ Duplicate vote prevention
- ✅ Mobile-responsive design

### For Administrators
- ✅ Admin authentication with JWT
- ✅ Real-time voting statistics
- ✅ Visual progress bars for vote counts
- ✅ Password management
- ✅ Candidate management interface

### Technical Features
- ✅ RESTful API design
- ✅ Asynchronous operations
- ✅ Error handling and logging
- ✅ Database connection pooling
- ✅ Responsive frontend design
- ✅ Real-time data updates

## 🗄️ Database Schema

### Tables
- `tbl_admin` - Admin credentials
- `tbl_users` - Voter information and votes
- `tbl_candidates` - Candidate details
- `tbl_party_logos` - Political party logos

## 🚦 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": [ ... ]
}
```

## 🔧 Development

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (placeholder)

### Project Structure
```
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── config.env             # Environment configuration
├── evoting.sql            # Database schema and data
├── *.html                 # Frontend pages
├── css/                   # Stylesheets
├── js/                    # JavaScript files
├── images/                # Static images
└── fonts/                 # Font files
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check MySQL service is running
   - Verify database credentials in config.env
   - Ensure evoting database exists

2. **Port Already in Use**
   - Change PORT in config.env
   - Kill process using the port: `lsof -ti:3000 | xargs kill`

3. **JWT Authentication Fails**
   - Clear localStorage in browser
   - Check JWT_SECRET in config.env

## 📝 Migration from PHP

This Node.js version maintains full compatibility with the original PHP database structure while providing:

- Modern JavaScript/Node.js backend
- RESTful API architecture
- Enhanced security features
- Better error handling
- Improved user experience
- Real-time capabilities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Authors

- **Rakshith PR**
- **Yathish Shetty**

## 📞 Support

For support and questions, please create an issue in the repository.

---

**Note:** This system is designed for educational and demonstration purposes. For production use, consider additional security measures, load balancing, and monitoring solutions.
