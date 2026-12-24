const fs = require("node:fs/promises");
const knex = require("knex");

process.env.NODE_ENV = "test";

const config = require("../knexfile");

module.exports = async function () {
  const db = knex(config);
  try {
    await db.migrate.rollback(undefined, true);
  } finally {
    await db.destroy();
  }

  const filename = config.connection.filename;
  await Promise.all([
    filename,
    `${filename}-wal`,
    `${filename}-shm`
  ].map((file) => fs.rm(file, { force: true })));
};
