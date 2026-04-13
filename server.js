const express = require('express');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const app = express();
const PORT = 3000;
const SECRET_KEY = 'mi_clave_secreta_super_segura';

app.use(express.json());
app.use(cookieParser());

const users = [
    { username: 'usuario1', password: 'password123' },
    { username: 'usuario2', password: 'mypassword' }
];

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        const token = jwt.sign({ username: user.username }, SECRET_KEY, { expiresIn: '1h' });
        res.cookie('token', token, { httpOnly: true, secure: false, maxAge: 3600000 });
        res.status(200).json({ message: "Inicio de sesión exitoso" });
    } else {
        res.status(401).json({ message: "Credenciales incorrectas. No autorizado." });
    }
});

const verificarToken = (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.status(403).json({ message: "Acceso denegado." });
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: "Token inválido." });
    }
};

app.get('/ruta-privada', verificarToken, (req, res) => {
    res.status(200).json({ message: `Bienvenido, ${req.user.username}!` });
});

app.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.status(200).json({ message: "Cierre de sesión exitoso." });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});