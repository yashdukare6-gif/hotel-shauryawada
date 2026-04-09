require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupLocalDB() {
    // First connect WITHOUT database to create it
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true
    });

    console.log('✅ Connected to MySQL!');

    try {
        // Create and select the database
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'shauryawada_db'}`);
        await connection.query(`USE ${process.env.DB_NAME || 'shauryawada_db'}`);
        console.log(`✅ Database '${process.env.DB_NAME || 'shauryawada_db'}' ready.`);

        // Read and execute schema.sql
        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log('📦 Importing schema and seed data...');
        await connection.query(schema);
        console.log('✅ Schema and seed data imported successfully!');
        console.log('');
        console.log('🔐 You can now login with:');
        console.log('   Email:    admin@shauryawada.com');
        console.log('   Password: Admin@1234');
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY' || err.message.includes('Duplicate entry')) {
            console.log('ℹ️  Seed data already exists — skipping duplicates.');
            console.log('✅ Database is already set up and ready!');
        } else {
            console.error('❌ Error:', err.message);
        }
    } finally {
        await connection.end();
    }
}

setupLocalDB();
