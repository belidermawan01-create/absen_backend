'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addConstraint('absensis', {
      fields: ['user_id', 'jadwal_id'],
      type: 'unique',
      name: 'unique_user_jadwal_absensi'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeConstraint('absensis', 'unique_user_jadwal_absensi');
  }
};
