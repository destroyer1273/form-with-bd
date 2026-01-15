require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.get('/', (req, res) => {
    res.send("hellow world");
});
app.post('/api/save-form', async (req, res) => {
    const { email, phone, name, subscription_data} = req.body;
    const result = await pool.query('INSERT INTO users (email, phone, name, subscription_data) VALUES ($1, $2, $3, $4) RETURNING id',
        [email, phone, name, JSON.stringify(subscription_data)]
    );
    res.json({
        success: true,
        id: result.rows[0].id
    });
});
app.get('/api/users', async (req, res) => {
    const result = await pool.query('SELECT * FROM users ORDER BY DESC');
    res.json(result.rows);
});
app.post('/api/check-email', async (req, res) => {
    const email = req.body.email;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    console.log(result);
    res.json({
        exists: result.rows.length > 0,
        isAvailable: result.rows.length === 0
    });
});

app.listen(3000, () => console.log('Сервер запущен'));