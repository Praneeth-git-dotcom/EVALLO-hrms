const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Log = sequelize.define('Log', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  organisation_id: { type: DataTypes.INTEGER },
  user_id: { type: DataTypes.INTEGER },
  action: { type: DataTypes.STRING },
  meta: { type: DataTypes.JSONB }
}, {
  tableName: 'logs',
  underscored: true,
  timestamps: true
});

module.exports = Log;
