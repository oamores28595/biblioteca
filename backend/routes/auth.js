const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const db = require('../database/db');
const { generarToken, verificarToken, verificarAdministrador } = require('../middleware/auth');

function sinPassword(cuenta) {
    const { password_hash, ...resto } = cuenta;
    return resto;
}

router.post('/registro', (req, res) => {
    res.status(403).json({ error: 'El registro está deshabilitado. Solicita una cuenta al administrador de la biblioteca.' });
});

router.post('/login', (req, res) => {
    const { correo, password } = req.body;
    if (!correo || !password) {
        return res.status(400).json({ error: 'correo y password son obligatorios' });
    }

    const cuenta = db.prepare('SELECT * FROM bibliotecarios WHERE correo = ?').get(correo);
    if (!cuenta || !bcrypt.compareSync(password, cuenta.password_hash)) {
        return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }
    if (cuenta.rol !== 'administrador') {
        return res.status(403).json({ error: 'Esta cuenta no tiene permisos de administrador' });
    }

    const token = generarToken(cuenta);
    res.json({ token, bibliotecario: sinPassword(cuenta) });
});

router.get('/yo', verificarToken, (req, res) => {
    const cuenta = db.prepare('SELECT * FROM bibliotecarios WHERE id_bibliotecario = ?').get(req.bibliotecario.id_bibliotecario);
    if (!cuenta) return res.status(404).json({ error: 'Cuenta no encontrada' });
    res.json(sinPassword(cuenta));
});

router.get('/administradores', verificarToken, verificarAdministrador, (req, res) => {
    const administradores = db.prepare(`
        SELECT id_bibliotecario, nombre_completo, correo, rol, fecha_registro
        FROM bibliotecarios
        WHERE rol = 'administrador'
        ORDER BY nombre_completo COLLATE NOCASE ASC
    `).all();
    res.json(administradores);
});

router.post('/administradores', verificarToken, verificarAdministrador, (req, res) => {
    const nombreCompleto = typeof req.body?.nombre_completo === 'string'
        ? req.body.nombre_completo.trim()
        : '';
    const correo = typeof req.body?.correo === 'string'
        ? req.body.correo.trim().toLowerCase()
        : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!nombreCompleto || !correo || !password) {
        return res.status(400).json({ error: 'nombre_completo, correo y password son obligatorios' });
    }
    if (nombreCompleto.length > 120) {
        return res.status(400).json({ error: 'El nombre no puede superar 120 caracteres' });
    }
    if (correo.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        return res.status(400).json({ error: 'Ingresa un correo electrónico válido' });
    }
    if (password.length < 12) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 12 caracteres' });
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ error: 'La contraseña no puede superar 72 bytes' });
    }
    if (db.prepare('SELECT 1 FROM bibliotecarios WHERE correo = ? COLLATE NOCASE').get(correo)) {
        return res.status(409).json({ error: 'Ya existe una cuenta con ese correo' });
    }

    try {
        const info = db.prepare(`
            INSERT INTO bibliotecarios (nombre_completo, correo, password_hash, rol)
            VALUES (?, ?, ?, 'administrador')
        `).run(nombreCompleto, correo, bcrypt.hashSync(password, 10));
        const nuevo = db.prepare(`
            SELECT id_bibliotecario, nombre_completo, correo, rol, fecha_registro
            FROM bibliotecarios
            WHERE id_bibliotecario = ?
        `).get(info.lastInsertRowid);
        res.status(201).json(nuevo);
    } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({ error: 'Ya existe una cuenta con ese correo' });
        }
        throw err;
    }
});

module.exports = router;
