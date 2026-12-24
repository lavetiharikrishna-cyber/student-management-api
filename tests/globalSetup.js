const fs = require("node:fs/promises");
const knex = require("knex");

process.env.NODE_ENV = "test";
require("./testEnv");

const config = require("../knexfile");

module.exports = async function () {
  const filename = config.connection.filename;
  await Promise.all([
    filename,
    `${filename}-wal`,
    `${filename}-shm`
  ].map((file) => fs.rm(file, { force: true })));

  const db = knex(config);
  try {
    await db.migrate.latest();
  } finally {
    await db.destroy();
  }
};
