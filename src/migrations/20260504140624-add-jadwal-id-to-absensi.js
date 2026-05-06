'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('absensis', 'jadwal_id', {
      type: Sequelize.INTEGER,
      references: {
        model: 'JadwalAbsensis',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      after: 'user_id'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('absensis', 'jadwal_id');
  }
};
