const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { responseLogin, responseError } = require('../helpers/payload');

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return responseError(res, 'User not found', null, 404);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return responseError(res, 'Invalid credentials', null, 401);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return responseLogin(res, 'Login successful', token, {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    return responseError(res, 'Login failed', error);
  }
};

module.exports = { login };
