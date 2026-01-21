export function validarUsuario(req, res, next) {
    if (!req.body.usuario || !req.body.usuario.id) {
        return res.status(400).json({ error: 'Usuario requerido en el body' });
    }
    next();
}
