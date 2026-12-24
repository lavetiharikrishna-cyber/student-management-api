const path = require("node:path");

module.exports = {
  client: "better-sqlite3",
  connection: {
    filename: path.join(
      __dirname,
      "database",
      process.env.NODE_ENV === "test" ? "students.test.sqlite" : "students.sqlite"
    )
  },
  useNullAsDefault: true,
  pool: {
    min: 1,
    max: 1,
    afterCreate(connection, callback) {
      connection.pragma("foreign_keys = ON");
      callback(null, connection);
    }
  },
  migrations: {
    directory: path.join(__dirname, "migrations"),
    tableName: "knex_migrations"
  },
  seeds: {
    directory: path.join(__dirname, "seeds")
  }
};
