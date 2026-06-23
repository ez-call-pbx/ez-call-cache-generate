const { Sequelize, DataTypes } = require("sequelize");
const database = require("../libs/Database");

const Extension = database.define(
  "extensions",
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
    extension: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    department_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "departments",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    phone1: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    phone2: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    skype: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    email: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    context: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    account_code: {
      type: Sequelize.STRING,
      allowNull: true,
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

module.exports = Extension;
