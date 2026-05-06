'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class JadwalAbsensi extends Model {
    static associate(models) {
      JadwalAbsensi.hasMany(models.Absensi, {
        foreignKey: 'jadwal_id',
        as: 'absensis'
      });
    }
  }
  JadwalAbsensi.init({
    judul: DataTypes.STRING,
    tipe_jadwal: {
      type: DataTypes.ENUM('Rutin', 'Spesifik'),
      defaultValue: 'Spesifik'
    },
    hari_rutin: {
      type: DataTypes.STRING,
      allowNull: true
    },
    tanggal: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    jam_mulai: DataTypes.TIME,
    batas_masuk: DataTypes.TIME,
    jam_selesai: DataTypes.TIME,
    status: DataTypes.STRING,
    target_kelas: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'JadwalAbsensi',
    tableName: 'JadwalAbsensis'
  });
  return JadwalAbsensi;
};
