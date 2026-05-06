'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Absensi extends Model {
    static associate(models) {
      Absensi.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user'
      });
      Absensi.belongsTo(models.JadwalAbsensi, {
        foreignKey: 'jadwal_id',
        as: 'jadwal'
      });
    }
  }
  Absensi.init({
    user_id: DataTypes.INTEGER,
    jadwal_id: DataTypes.INTEGER,
    tanggal: DataTypes.DATEONLY,
    jam_masuk: DataTypes.TIME,
    jam_keluar: DataTypes.TIME,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Absensi',
    tableName: 'absensis',
  });
  return Absensi;
};
