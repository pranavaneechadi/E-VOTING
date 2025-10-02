// Database setup script for Node.js e-voting system
const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config({ path: './config.env' });

async function setupDatabase() {
    let connection;
    
    try {
        // Connect to MySQL server (without specifying database)
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT || 3306
        });

        console.log('✅ Connected to MySQL server');

        // Create database if it doesn't exist
        await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'evoting'}`);
        console.log('✅ Database created/verified');

        // Connect to the specific database
        await connection.end();
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT || 3306,
            database: process.env.DB_NAME || 'evoting'
        });
        console.log('✅ Connected to evoting database');

        // Read and execute SQL file
        const sqlContent = fs.readFileSync('./evoting.sql', 'utf8');
        
        // Split SQL file into individual statements
        const statements = sqlContent
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

        console.log(`📄 Found ${statements.length} SQL statements to execute`);

        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.trim()) {
                try {
                    await connection.query(statement);
                    console.log(`✅ Executed statement ${i + 1}/${statements.length}`);
                } catch (error) {
                    if (!error.message.includes('already exists')) {
                        console.log(`⚠️  Statement ${i + 1} warning: ${error.message}`);
                    }
                }
            }
        }

        console.log('🎉 Database setup completed successfully!');
        console.log('\n📊 Database Contents:');

        // Show tables
        const [tables] = await connection.query('SHOW TABLES');
        console.log('Tables created:');
        tables.forEach(table => {
            console.log(`  - ${Object.values(table)[0]}`);
        });

        // Show admin credentials
        const [admins] = await connection.query('SELECT admin_username, admin_password FROM tbl_admin');
        console.log('\n🔐 Admin Credentials:');
        admins.forEach(admin => {
            console.log(`  Username: ${admin.admin_username}, Password: ${admin.admin_password}`);
        });

        // Show sample voters
        const [voters] = await connection.query('SELECT voter_id, password, full_name FROM tbl_users LIMIT 5');
        console.log('\n👥 Sample Voter Credentials:');
        voters.forEach(voter => {
            console.log(`  Voter ID: ${voter.voter_id}, Password: ${voter.password}, Name: ${voter.full_name}`);
        });

        console.log('\n🚀 You can now start your Node.js server with: npm start');

    } catch (error) {
        console.error('❌ Database setup failed:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('\n💡 Tips:');
            console.log('  1. Make sure MySQL server is running');
            console.log('  2. Check if XAMPP MySQL service is started');
            console.log('  3. Verify database credentials in config.env');
            console.log('  4. Try connecting with MySQL Workbench first');
        }
        
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n💡 Access denied - check your credentials:');
            console.log('  1. Verify DB_USER and DB_PASSWORD in config.env');
            console.log('  2. Make sure the MySQL user has proper permissions');
        }

        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// Run the setup
setupDatabase();
