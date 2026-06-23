const { Sequelize, DataTypes } = require("sequelize");
const database = require("../libs/Database");

const EventDaily = database.define(
  "events_daily",
  {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    agent_id: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    pause_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "pauses",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    project_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "projects",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    parent_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    extension: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    alias: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    type: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    start: {
      type: Sequelize.DATE,
      allowNull: true,
      get() {
        const rawValue = this.getDataValue("start");
        return rawValue
          ? rawValue.toISOString().replace("T", " ").substring(0, 19)
          : null;
      },
    },
    end: {
      type: Sequelize.DATE,
      allowNull: true,
      get() {
        const rawValue = this.getDataValue("end");
        return rawValue
          ? rawValue.toISOString().replace("T", " ").substring(0, 19)
          : null;
      },
    },
    duration: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    status: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    channel_in: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    channel_out: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    others: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    validated: {
      type: Sequelize.STRING,
      allowNull: true,
      get() {
        const rawValue = this.getDataValue("validated");
        return rawValue === "1";
      },
    },
    time_in_call: {
      type: Sequelize.INTEGER,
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

module.exports = EventDaily;
