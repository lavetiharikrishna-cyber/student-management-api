exports.up = function (knex) {
  return knex.schema.alterTable("students", function (table) {
    table
      .integer("user_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable("students", function (table) {
    table.dropForeign(["user_id"]);
    table.dropColumn("user_id");
  });
};
