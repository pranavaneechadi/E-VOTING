const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: './config.env' });

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? ['your-domain.com'] : ['http://localhost:3000'],
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Logging
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/fonts', express.static(path.join(__dirname, 'fonts')));

// Database connection
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Test database connection
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        connection.release();
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        process.exit(1);
    }
}

// Input validation function (equivalent to PHP test_input)
function sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    return input.trim().replace(/[<>]/g, '');
}

// JWT authentication middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
}

// Session authentication middleware for voters
function authenticateVoter(req, res, next) {
    if (!req.session.voterId) {
        return res.status(401).json({ error: 'Voter authentication required' });
    }
    next();
}

// Routes

// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/voter-login', (req, res) => {
    res.sendFile(path.join(__dirname, 'voter_login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/cpanel', (req, res) => {
    res.sendFile(path.join(__dirname, 'cpanel.html'));
});

app.get('/voteballot', (req, res) => {
    // Check if voter is authenticated via session
    if (!req.session.voterId) {
        return res.redirect('/voter_login.html?error=authentication_required');
    }
    res.sendFile(path.join(__dirname, 'voteballot.html'));
});

app.get('/nomination', (req, res) => {
    res.sendFile(path.join(__dirname, 'nomination.html'));
});

// Direct HTML file routes for compatibility
app.get('/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/voter_login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'voter_login.html'));
});

app.get('/signup.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/cpanel.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'cpanel.html'));
});

app.get('/voteballot.html', (req, res) => {
    // Check if voter is authenticated via session
    if (!req.session.voterId) {
        return res.redirect('/voter_login.html?error=authentication_required');
    }
    res.sendFile(path.join(__dirname, 'voteballot.html'));
});

app.get('/nomination.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'nomination.html'));
});

app.get('/add-voter.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'add-voter.html'));
});

app.get('/change-password.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'change-password.html'));
});

// API Routes

// Admin authentication
app.post('/api/admin/login', [
    body('adminUserName').notEmpty().trim().escape(),
    body('adminPassword').notEmpty().trim()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Username or Password is Required',
                details: errors.array()
            });
        }

        const { adminUserName, adminPassword } = req.body;
        const sanitizedUsername = sanitizeInput(adminUserName);
        const sanitizedPassword = sanitizeInput(adminPassword);

        const [rows] = await pool.execute(
            'SELECT * FROM tbl_admin WHERE admin_username = ?',
            [sanitizedUsername]
        );

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Authentication Failed' });
        }

        const admin = rows[0];
        
        // In production, you should use bcrypt to compare hashed passwords
        // For now, maintaining compatibility with existing plain text passwords
        if (admin.admin_password !== sanitizedPassword) {
            return res.status(401).json({ error: 'Authentication Failed' });
        }

        const token = jwt.sign(
            { adminId: admin.aid, username: admin.admin_username },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
            success: true,
            message: 'Authentication successful',
            token: token,
            redirectUrl: '/cpanel'
        });

    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Voter registration
app.post('/api/voter/register', [
    body('voterId').notEmpty().trim().escape(),
    body('fullName').notEmpty().trim().escape(),
    body('password').notEmpty().trim().isLength({ min: 6 }),
    body('email').optional().isEmail().normalizeEmail(),
    body('phone').optional().trim().escape(),
    body('address').optional().trim().escape()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Invalid input data',
                details: errors.array()
            });
        }

        const { voterId, fullName, password, email, phone, address } = req.body;

        // Check if voter ID already exists
        const [existingVoter] = await pool.execute(
            'SELECT voter_id FROM tbl_users WHERE voter_id = ?',
            [voterId]
        );

        if (existingVoter.length > 0) {
            return res.status(400).json({ error: 'Voter ID already exists. Please choose a different ID.' });
        }

        // Insert new voter
        await pool.execute(
            'INSERT INTO tbl_users (voter_id, full_name, password, email, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
            [voterId, fullName, password, email || null, phone || null, address || null]
        );

        res.json({
            success: true,
            message: 'Registration successful! You can now login with your credentials.'
        });

    } catch (error) {
        console.error('Voter registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Voter authentication
app.post('/api/voter/login', [
    body('voterId').notEmpty().trim().escape(),
    body('voterPassword').notEmpty().trim()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Username or Password is Required',
                details: errors.array()
            });
        }

        const { voterId, voterPassword } = req.body;
        const sanitizedVoterId = sanitizeInput(voterId);
        const sanitizedPassword = sanitizeInput(voterPassword);

        console.log('Login attempt:', { voterId: sanitizedVoterId, password: sanitizedPassword });

        const [rows] = await pool.execute(
            'SELECT * FROM tbl_users WHERE voter_id = ? AND password = ?',
            [sanitizedVoterId, sanitizedPassword]
        );

        console.log('Database query result:', rows.length, 'rows found');

        if (rows.length === 0) {
            console.log('Authentication failed for voter:', sanitizedVoterId);
            return res.status(401).json({ error: 'Authentication Failed' });
        }

        // Store voter ID in session
        req.session.voterId = sanitizedVoterId;

        res.json({
            success: true,
            message: 'Authentication successful',
            redirectUrl: '/voteballot'
        });

    } catch (error) {
        console.error('Voter login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Check voter session status
app.get('/api/voter/status', (req, res) => {
    if (req.session.voterId) {
        res.json({
            success: true,
            authenticated: true,
            voterId: req.session.voterId
        });
    } else {
        res.json({
            success: true,
            authenticated: false
        });
    }
});

// Get candidates list
app.get('/api/candidates', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT c.*, p.logo_url 
            FROM tbl_candidates c
            LEFT JOIN tbl_party_logos p ON c.party_affiliation = p.party_name
        `);

        res.json({
            success: true,
            candidates: rows
        });

    } catch (error) {
        console.error('Get candidates error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Submit vote
app.post('/api/vote', [
    body('selectedCandidate').notEmpty().trim().escape()
], authenticateVoter, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'No candidate selected',
                details: errors.array()
            });
        }

        const { selectedCandidate } = req.body;
        const voterId = req.session.voterId;
        const sanitizedSelection = sanitizeInput(selectedCandidate);

        // Check if voter has already voted
        const [existingVote] = await pool.execute(
            'SELECT voted_for FROM tbl_users WHERE voter_id = ?',
            [voterId]
        );

        if (existingVote.length > 0 && existingVote[0].voted_for !== null) {
            return res.status(400).json({ 
                error: 'You have already voted. Multiple votes are not allowed.',
                alreadyVoted: true
            });
        }

        // Update the vote
        await pool.execute(
            'UPDATE tbl_users SET voted_for = ? WHERE voter_id = ?',
            [sanitizedSelection, voterId]
        );

        res.json({
            success: true,
            message: 'YOU\'VE SUCCESSFULLY VOTED.'
        });

    } catch (error) {
        console.error('Vote submission error:', error);
        res.status(500).json({ error: 'SORRY! WE\'VE SOME ISSUE..' });
    }
});

// Get vote statistics (Admin only)
app.get('/api/admin/statistics', authenticateToken, async (req, res) => {
    try {
        const parties = ['BJP', 'INC', 'UPP', 'BSP'];
        const statistics = {};
        let totalVotes = 0;

        for (const party of parties) {
            const [rows] = await pool.execute(
                'SELECT COUNT(*) as count FROM tbl_users WHERE voted_for = ?',
                [party]
            );
            statistics[party] = rows[0].count;
            totalVotes += rows[0].count;
        }

        // Get candidate names
        const candidateNames = {
            'BJP': 'Captain Brijesh Chowta',
            'INC': 'Padmaraj R Poojary', 
            'UPP': 'Prajaakeeya Manohara',
            'BSP': 'Kanthappa Alangar'
        };

        res.json({
            success: true,
            statistics: statistics,
            candidateNames: candidateNames,
            totalVotes: totalVotes
        });

    } catch (error) {
        console.error('Get statistics error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Change admin password
app.post('/api/admin/change-password', [
    body('existingPassword').notEmpty().trim(),
    body('newPassword').notEmpty().trim().isLength({ min: 6 })
], authenticateToken, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Fields Required',
                details: errors.array()
            });
        }

        const { existingPassword, newPassword } = req.body;
        const adminUsername = req.user.username;

        // Verify existing password
        const [rows] = await pool.execute(
            'SELECT * FROM tbl_admin WHERE admin_username = ? AND admin_password = ?',
            [adminUsername, existingPassword]
        );

        if (rows.length === 0) {
            return res.status(400).json({ error: 'Old-Password is Incorrect' });
        }

        // Update password
        await pool.execute(
            'UPDATE tbl_admin SET admin_password = ? WHERE admin_username = ?',
            [newPassword, adminUsername]
        );

        res.json({
            success: true,
            message: 'SUCCESSFULLY CHANGED.'
        });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Add voter (Admin only)
app.post('/api/admin/add-voter', [
    body('voterId').notEmpty().trim().escape(),
    body('fullName').notEmpty().trim().escape(),
    body('password').notEmpty().trim().isLength({ min: 6 }),
    body('email').optional().isEmail().normalizeEmail(),
    body('phone').optional().trim().escape(),
    body('address').optional().trim().escape()
], authenticateToken, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Invalid input data',
                details: errors.array()
            });
        }

        const { voterId, fullName, password, email, phone, address } = req.body;

        // Check if voter ID already exists
        const [existingVoter] = await pool.execute(
            'SELECT voter_id FROM tbl_users WHERE voter_id = ?',
            [voterId]
        );

        if (existingVoter.length > 0) {
            return res.status(400).json({ error: 'Voter ID already exists' });
        }

        // Insert new voter
        await pool.execute(
            'INSERT INTO tbl_users (voter_id, full_name, password, email, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
            [voterId, fullName, password, email || null, phone || null, address || null]
        );

        res.json({
            success: true,
            message: 'Voter added successfully'
        });

    } catch (error) {
        console.error('Add voter error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Logout routes
app.post('/api/admin/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

app.post('/api/voter/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true, message: 'Logged out successfully' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
async function startServer() {
    await testConnection();
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📊 Admin Panel: http://localhost:${PORT}/admin`);
        console.log(`🗳️  Voter Login: http://localhost:${PORT}/voter-login`);
    });
}

startServer().catch(console.error);

module.exports = app;
