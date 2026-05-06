'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Log extends Model {
    static associate(models) {
      Log.belongsTo(models.User, {
        foreignKey: 'admin_id',
        as: 'admin'
      });
    }
  }
  Log.init({
    action: DataTypes.STRING,
    details: DataTypes.TEXT,
    admin_id: DataTypes.INTEGER,
    ip_address: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Log',
    tableName: 'logs'
  });
  return Log;
};
