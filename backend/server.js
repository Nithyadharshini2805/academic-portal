require('dotenv').config();
const http = require('http');
const app = require('./app');
const initSockets = require('./sockets');
const pool = require('./config/db');

const PORT = process.env.PORT || 5000;
const seedDatabase = require('./seed');

// Create HTTP Server
const server = http.createServer(app);

// Initialize Socket.io
initSockets(server);

// Test DB Connection and Start Server
async function startServer() {
  try {
    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL Database');

    // auto seed data when empty (first run)
    const result = await pool.query('SELECT COUNT(*) AS total FROM Users');
    if (result.rows && result.rows[0] && parseInt(result.rows[0].total) === 0) {
      console.log('ℹ️ No users found, inserting demo seed data...');
      await seedDatabase();
    }

    client.release();

    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Database Connection Failed:', error.message);
    if (error.code === '3D000') {
      // PostgreSQL: database does not exist
      console.log('ℹ️ Database not found. Creating and seeding database...');
      try {
        await seedDatabase();
        return startServer();
      } catch (seedError) {
        console.error('❌ Failed to create or seed database:', seedError.message);
      }
    } else if (error.code === '28P01') {
      console.error('>> Access denied. Check DB_USER and DB_PASSWORD in .env');
    } else {
      console.error('>> Hint: Please create the database manually or run schema.sql first.');
    }
  }
}

startServer();
