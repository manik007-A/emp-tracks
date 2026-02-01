const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-prod';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

const authorizeRole = (requiredRole) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Admin can access everything usually, but if strict role required:
        // If requiredRole is 'ADMIN', only ADMIN can access.
        // If requiredRole is 'EMPLOYEE', both can usually access or strict?
        // User constraints say: "ADMIN Can view all... EMPLOYEE Can view ONLY their own"
        // So for Admin-only routes, we check strictly.

        if (req.user.role !== requiredRole && req.user.role !== 'ADMIN') {
            // Allow ADMIN to access EMPLOYEE routes if logical, but here we generally enforce strict permission
            // The prompt says: "ADMIN Can view all employees... EMPLOYEE Can view ONLY their own"
            // We'll treat this function as "Requires AT LEAST this privilege"
            // But for simplicity:
            if (requiredRole === 'ADMIN' && req.user.role !== 'ADMIN') {
                return res.status(403).json({ error: 'Access denied: Insufficient permissions' });
            }
        }
        next();
    };
};

module.exports = {
    authenticateToken,
    authorizeRole,
    JWT_SECRET
};
