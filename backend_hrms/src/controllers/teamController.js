const { Team, Employee, EmployeeTeam, Log } = require('../models');

exports.list = async (req, res) => {
  const teams = await Team.findAll({
    where: { organisation_id: req.user.orgId }
  });
  res.json(teams);
};

exports.create = async (req, res) => {
  const orgId = req.user.orgId;

  const team = await Team.create({
    ...req.body,
    organisation_id: orgId
  });

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "team_created",
    meta: { teamId: team.id }
  });

  res.status(201).json(team);
};

exports.update = async (req, res) => {
  const orgId = req.user.orgId;

  const team = await Team.findOne({
    where: { id: req.params.id, organisation_id: orgId }
  });

  if (!team) return res.status(404).json({ message: "Not found" });

  await team.update(req.body);

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "team_updated",
    meta: { teamId: req.params.id }
  });

  res.json(team);
};

exports.remove = async (req, res) => {
  const orgId = req.user.orgId;

  const team = await Team.findOne({
    where: { id: req.params.id, organisation_id: orgId }
  });

  if (!team) return res.status(404).json({ message: "Not found" });

  await team.destroy();

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "team_deleted",
    meta: { teamId: req.params.id }
  });

  res.json({ message: "Deleted" });
};

exports.assign = async (req, res) => {
  const orgId = req.user.orgId;
  const { employeeId } = req.body;
  const teamId = req.params.teamId;

  const team = await Team.findOne({ where: { id: teamId, organisation_id: orgId } });
  const emp = await Employee.findOne({ where: { id: employeeId, organisation_id: orgId } });

  if (!team || !emp) return res.status(404).json({ message: "Invalid team or employee" });

  await EmployeeTeam.create({ employee_id: employeeId, team_id: teamId });

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "assigned_employee_to_team",
    meta: { employeeId, teamId }
  });

  res.json({ message: "Assigned" });
};

exports.unassign = async (req, res) => {
  const orgId = req.user.orgId;
  const { employeeId } = req.body;
  const teamId = req.params.teamId;

  await EmployeeTeam.destroy({ where: { employee_id: employeeId, team_id: teamId } });

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "unassigned_employee_from_team",
    meta: { employeeId, teamId }
  });

  res.json({ message: "Unassigned" });
};
