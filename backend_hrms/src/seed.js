const sequelize = require('./db');
const { Organisation, User, Employee, Team, Log } = require('./models');
const bcrypt = require('bcrypt');

(async () => {
  try {
    await sequelize.sync({ force: true });
    console.log("DB synced!");

    const org = await Organisation.create({ name: "Test Org" });

    const hashed = await bcrypt.hash("password", 10);

    const admin = await User.create({
      organisation_id: org.id,
      email: "admin@test.com",
      password_hash: hashed,
      name: "Admin"
    });

    await Employee.bulkCreate([
      { organisation_id: org.id, first_name: "Alice", last_name: "Brown", email: "alice@test.com" },
      { organisation_id: org.id, first_name: "Bob", last_name: "Green", email: "bob@test.com" }
    ]);

    await Team.bulkCreate([
      { organisation_id: org.id, name: "Engineering" },
      { organisation_id: org.id, name: "Marketing" }
    ]);

    await Log.create({
      organisation_id: org.id,
      user_id: admin.id,
      action: "seeded_db",
      meta: { note: "Demo seed" }
    });

    console.log("Seed complete!");
    console.log("Admin: admin@test.com | password: password");

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
