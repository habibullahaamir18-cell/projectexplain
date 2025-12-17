const authService = require('../services/authService');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
    try {
        const user = await authService.registerUser(req.body);
        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
    try {
        // Accept email OR username as 'identifier' or fall back to 'email' if sent by old clients, 
        // or 'username' if sent by that. Let's standarize on checking both fields from body.
        const { email, username, password } = req.body;
        const identifier = email || username; // Use whichever is provided

        if (!identifier || !password) {
            throw new Error('Please provide email/username and password');
        }

        const user = await authService.loginUser(identifier, password);
        const expiresIn = user.role === 'admin'
            ? (process.env.JWT_EXPIRE_ADMIN || '10m')
            : (process.env.JWT_EXPIRE_USER || '1m');

        console.log(`Generating token with expiry: ${expiresIn} for role: ${user.role}`);

        res.json({
            _id: user._id,
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, expiresIn),
        });
    } catch (error) {
        res.status(401).json({
            message: error.message
        });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const user = await authService.getUserProfile(req.user._id);
        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
        });
    } catch (error) {
        res.status(404);
        throw new Error(error.message);
    }
};

// @desc    Update user password
// @route   PUT /api/auth/profile/password
// @access  Private
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await authService.getUserProfile(req.user._id); // Reusing getProfile service

        // We need a service method to check password, or do it here if user model has method
        // Assuming user model has matchPassword
        // But authService might return just data. Let's rely on finding user by model directly for password op
        // To be safe, let's look at authService. 
        // Actually, importing User model here is better for this specific op if authService doesn't have it.
        // Let's modify this to use User model directly or assume authService helpers.
        // For now, I'll use User model (I need to import it).
        const User = require('../models/User');
        const foundUser = await User.findById(req.user._id);

        if (foundUser && (await foundUser.matchPassword(currentPassword))) {
            foundUser.password = newPassword;
            await foundUser.save();
            res.json({ message: 'Password updated' });
        } else {
            res.status(401);
            throw new Error('Invalid current password');
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updatePassword,
};
