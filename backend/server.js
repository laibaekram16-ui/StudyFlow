const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();

app.use(cors());
app.use(express.json());
const db = mysql.createConnection({
    host: process.env.MYSQLHOST || 'localhost',
    user: process.env.MYSQLUSER || 'root',
    password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD,
    database: process.env.MYSQLDATABASE || 'studyflow',
    port: Number(process.env.MYSQLPORT || 3306),
    ssl: process.env.MYSQLHOST ? {
        rejectUnauthorized: false
    } : undefined,
    dateStrings: true
});

db.connect((err) => {
    if (err) {
        console.log(err);
    } else {
        console.log('Database connected');
    }
});
app.get('/', (req, res) => {
    res.send('StudyFlow server is running');
});
app.get('/tasks', (req, res) => {
    db.query('SELECT * FROM tasks', (err, result) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.json(result);
        }
    });
});
app.post('/tasks', (req, res) => {
    const { title, subject, dueDate, priority } = req.body;

    const sql = 'INSERT INTO tasks (title, subject, dueDate, priority) VALUES (?, ?, ?, ?)';

    db.query(sql, [title, subject, dueDate || null, priority], (err, result) => {
        if (err) {
            res.status(500).send('Error adding task');
        } else {
            res.json({ id: result.insertId });
        }
    });
});
app.put('/tasks/:id', (req, res) => {
    const { completed } = req.body;

    db.query('UPDATE tasks SET completed = ? WHERE id = ?',
        [completed, req.params.id], (err, result) => {
            if (err) {
                res.status(500).send('Errorr updating task');
            } else {
                res.send('Task updated');
            }
        });
});
app.delete('/tasks/:id', (req, res) => {
    db.query('DELETE FROM tasks WHERE id = ?',
        [req.params.id], (err, result) => {
            if (err) {
                res.status(500).send('Error deleting task');
            } else {
                res.send('Task deleted');
            }
        });
});
const PORT = process.env.PORT || 3001;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});