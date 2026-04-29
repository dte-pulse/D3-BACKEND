const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let sslOptions = false;
if (process.env.DB_SSL === 'true') {
    const certPath = path.resolve(__dirname, '../../certs/aiven-ca.pem');
    if (fs.existsSync(certPath)) {
        sslOptions = {
            rejectUnauthorized: true,
            ca: fs.readFileSync(certPath).toString()
        };
        console.log('🔐 Using Aiven CA certificate for DB SSL');
    } else {
        sslOptions = { rejectUnauthorized: false };
        console.log('🔐 Using default SSL (no CA file found)');
    }
}

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: sslOptions
});

pool.on('error', (err, client) => {
    console.error('Unexpected error on idle database client', err);
    process.exit(-1);
});

module.exports = {
    pool,
    query: (text, params) => pool.query(text, params),
};
