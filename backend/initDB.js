const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initialize() {
  try {
    const client = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'edulytix',
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    });

    await client.connect();
    console.log('✅ Connected to PostgreSQL Server');

    const schemaPath = path.join(__dirname, 'models/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('⚙️ Executing Schema script...');
    await client.query(schemaSql);

    console.log('✅ Database `edulytix` initialized successfully with tables!');
    await client.end();
    process.exit(0);

  } catch (error) {
    console.error('❌ Failed to initialize database:');
    if (error.code === '28P01') {
      console.error('>> Access Denied: Incorrect PostgreSQL username or password in backend/.env');
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

initialize();
