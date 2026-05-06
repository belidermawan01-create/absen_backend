'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Absensi, {
        foreignKey: 'user_id',
        as: 'absensi'
      });
    }
  }
  User.init({
    nama: DataTypes.STRING,
    email: DataTypes.STRING,
    password: {
      type: DataTypes.STRING,
      allowNull: true
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: 'user'
    },
    kelas: {
      type: DataTypes.STRING,
      defaultValue: 'Umum'
    },
    foto: DataTypes.STRING,
    face_encoding: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
  });
  return User;
};
