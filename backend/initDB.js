const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initialize() {
  try {
    // Connect without specifying database to create it first
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      multipleStatements: true // Allow executing entire script block
    });

    console.log('✅ Connected to MySQL Server');

    const schemaPath = path.join(__dirname, 'models/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('⚙️ Executing Schema script...');
    await connection.query(schemaSql);

    console.log('✅ Database `edulytix` initialized successfully with tables and sample data!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Failed to initialize database:');
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('>> Access Denied: Incorrect MySQL username or password in backend/.env');
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

initialize();
