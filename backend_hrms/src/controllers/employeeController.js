const { Employee, Team, Log } = require('../models');

exports.list = async (req, res) => {
  const orgId = req.user.orgId;
  const employees = await Employee.findAll({
    where: { organisation_id: orgId },
    order: [['id', 'ASC']]
  });
  res.json(employees);
};

exports.get = async (req, res) => {
  const orgId = req.user.orgId;
  const employee = await Employee.findOne({
    where: { id: req.params.id, organisation_id: orgId },
    include: [{ model: Team }]
  });

  if (!employee) return res.status(404).json({ message: "Not found" });

  res.json(employee);
};

exports.create = async (req, res) => {
  const orgId = req.user.orgId;
  const employee = await Employee.create({
    ...req.body,
    organisation_id: orgId
  });

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "employee_created",
    meta: { employeeId: employee.id }
  });

  res.status(201).json(employee);
};

exports.update = async (req, res) => {
  const orgId = req.user.orgId;

  const employee = await Employee.findOne({
    where: { id: req.params.id, organisation_id: orgId }
  });

  if (!employee) return res.status(404).json({ message: "Not found" });

  await employee.update(req.body);

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "employee_updated",
    meta: { employeeId: req.params.id }
  });

  res.json(employee);
};

exports.remove = async (req, res) => {
  const orgId = req.user.orgId;

  const employee = await Employee.findOne({
    where: { id: req.params.id, organisation_id: orgId }
  });

  if (!employee) return res.status(404).json({ message: "Not found" });

  await employee.destroy();

  await Log.create({
    organisation_id: orgId,
    user_id: req.user.userId,
    action: "employee_deleted",
    meta: { employeeId: req.params.id }
  });

  res.json({ message: "Deleted" });
};
