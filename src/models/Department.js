const { Sequelize, DataTypes } = require("sequelize");
const database = require("../libs/Database");

const Department = database.define(
  "departments",
  {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    active: {
      type: Sequelize.CHAR(1),
      allowNull: true,
      get() {
        return this.getDataValue("active") === "1";
      },
      set(value) {
        this.setDataValue("active", value ? "1" : "0");
      },
    },
    created_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    updated_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    deleted_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: false,
    freezeTableName: true,
    defaultScope: {
      attributes: { exclude: ["created_at", "updated_at", "deleted_at"] },
      where: {
        deleted_at: null,
      },
    },
  }
);

module.exports = Department;
