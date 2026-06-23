const { Sequelize, DataTypes } = require("sequelize");
const database = require("../libs/Database");
const Pause = require('./Pause');
const Project = require('./Project');

const PauseProject = database.define(
  "pause_project",
  {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    pause_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: Pause,
        key: 'id'
      }
    },
    project_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: Project,
        key: 'id'
      }
    },
  },
  {
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = PauseProject;
