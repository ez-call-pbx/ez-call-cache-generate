const Pause = require("./Pause");
const Project = require("./Project");
const Agent = require("./Agent");
const Department = require("./Department");
const Extension = require("./Extension");
const EventOpen = require("./EventOpen");

// Define as associações
Pause.belongsToMany(Project, {
  through: "pause_project",
  as: "projects",
  foreignKey: "pause_id",
});

Project.belongsToMany(Pause, {
  through: "pause_project",
  as: "pauses",
  foreignKey: "project_id",
});

//department esta para extension
Extension.belongsTo(Department, {
  as: "department",
  foreignKey: "department_id",
});
//project esta para agent
Agent.belongsTo(Project, {
  as: "project",
  foreignKey: "project_id",
});

EventOpen.belongsTo(Agent, {
  as: "agent",
  foreignKey: "agent_id",
});

// Exporta os modelos após definir as associações
module.exports = {
  Pause,
  Project,
  Agent,
  Department,
  Extension,
};
