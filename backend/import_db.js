const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function importSchema() {
    const connection = await mysql.createConnection({
        host: 'gondola.proxy.rlwy.net',
        port: 40380,
        user: 'root',
        password: 'wDxkydsWysiIUCldhQyHIrMqBCMnFTgT',
        database: 'railway',
        multipleStatements: true
    });

    console.log('Connected to Railway MySQL!');

    try {
        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        console.log('Executing schema.sql...');
        await connection.query(schema);
        console.log('✅ Schema and seed data imported successfully!');
    } catch (err) {
        console.error('❌ Error importing schema:', err);
    } finally {
        await connection.end();
    }
}

importSchema();
