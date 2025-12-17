const User = require('../models/User');

const registerUser = async (userData) => {
    const { name, username, email, password, role } = userData;

    const userExists = await User.findOne({ email });

    if (userExists) {
        throw new Error('User already exists');
    }

    const user = await User.create({
        name,
        username,
        email,
        password,
        role,
    });

    return user;
};

const loginUser = async (identifier, password) => {
    // Check if identifier is an email (simple check)
    const isEmail = identifier.includes('@');
    const query = isEmail ? { email: identifier } : { username: identifier };

    const user = await User.findOne(query);

    if (user && (await user.matchPassword(password))) {
        return user;
    } else {
        throw new Error('Invalid email or password');
    }
};

const getUserProfile = async (userId) => {
    const user = await User.findById(userId).select('-password');
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
};
