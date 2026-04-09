require('dotenv').config();
const mysql = require('mysql2/promise');

async function patchDB() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'shauryawada_db'
    });

    console.log('✅ Connected to Database!');

    try {
        console.log('🔄 Updating image_url column to TEXT...');
        await connection.query('ALTER TABLE menu_items MODIFY COLUMN image_url TEXT');
        console.log('✅ Successfully updated! You can now add long image URLs.');
    } catch (err) {
        console.error('❌ Error updating database:', err.message);
    } finally {
        await connection.end();
    }
}

patchDB();
