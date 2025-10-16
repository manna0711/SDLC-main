const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../utils/role');

// Authenticate user by verifying JWT token
exports.authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    console.log("📬 Authorization header:", authHeader);  // Debugging line
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token provided' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user || user.isBlocked) {
            return res.status(401).json({ message: 'User not found or blocked' });
        }
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};


// Authorize user based on required permission
exports.authorize = (permission) => {
    return (req, res, next) => {
        const roleUtil = new Role();
        const userRole = req.user.role;
        const roleObj = roleUtil.getRoleByName(userRole);
        if (!roleObj || !roleObj.permissions.includes(permission)) {
            return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
        }
        next();
    };
};