const { User, Log, Absensi } = require('../models');
const { responseSuccess, responseError } = require('../helpers/payload');
const fs = require('fs');
const path = require('path');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      where: { role: 'user' }
    });
    return responseSuccess(res, 'Users retrieved', users);
  } catch (error) {
    return responseError(res, 'Failed to retrieve users', error);
  }
};

const getPublicUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'nama', 'face_encoding'],
      where: { role: 'user' }
    });
    return responseSuccess(res, 'Public user data retrieved', users);
  } catch (error) {
    return responseError(res, 'Failed to retrieve public users', error);
  }
};

const createUser = async (req, res) => {
  const { nama, face_encoding, kelas } = req.body;
  const foto = req.file ? req.file.filename : null;

  try {

    const existingUser = await User.findOne({ where: { nama, role: 'user' } });
    if (existingUser) {

      if (req.file) {
        const filePath = path.join(__dirname, '../../uploads/', req.file.filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
      return responseError(res, `User dengan nama "${nama}" sudah terdaftar`, null, 400);
    }

    const user = await User.create({
      nama,
      kelas: kelas || 'Umum',
      foto,
      face_encoding,
      role: 'user'
    });

    await Log.create({
      action: 'CREATE_USER',
      details: `Mendaftarkan user baru: ${nama}`,
      admin_id: req.user?.id,
      ip_address: req.ip
    });

    return responseSuccess(res, 'User created successfully', user, 201);
  } catch (error) {
    return responseError(res, 'Failed to create user', error.message);
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByPk(id);
    if (!user) return responseError(res, 'User not found', null, 404);

    if (user.foto) {
      const filePath = path.join(__dirname, '../../uploads/', user.foto);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await Absensi.destroy({ where: { user_id: id } });

    await user.destroy();

    await Log.create({
      action: 'DELETE_USER',
      details: `Menghapus user: ${user.nama}`,
      admin_id: req.user?.id,
      ip_address: req.ip
    });

    return responseSuccess(res, 'User deleted successfully');
  } catch (error) {
    return responseError(res, 'Failed to delete user', error.message);
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    return responseSuccess(res, 'Profile retrieved', user);
  } catch (error) {
    return responseError(res, 'Failed to retrieve profile', error.message);
  }
};

module.exports = { getAllUsers, getPublicUsers, createUser, deleteUser, getMe };
