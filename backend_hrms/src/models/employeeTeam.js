const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const Employee = require('./employee');
const Team = require('./team');

const EmployeeTeam = sequelize.define('EmployeeTeam', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employee_id: { type: DataTypes.INTEGER, allowNull: false },
  team_id: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'employee_teams',
  underscored: true,
  timestamps: true
});

Employee.belongsToMany(Team, { through: EmployeeTeam, foreignKey: 'employee_id' });
Team.belongsToMany(Employee, { through: EmployeeTeam, foreignKey: 'team_id' });

module.exports = EmployeeTeam;
