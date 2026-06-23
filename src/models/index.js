/**
 * !!!!! IMPORTANT
 * Pause tem uma associação, entao devemos carregar primeiro a associacao antes de chamar o Model
 * */
require("./associations");

const Department = require("./Department");
const Project = require("./Project");
const Extension = require("./Extension");
const Agent = require("./Agent");
const EventDaily = require("./EventDaily");
const EventOpen = require("./EventOpen");
const Pause = require("./Pause");

module.exports = {
  Department,
  Project,
  Extension,
  Agent,
  EventDaily,
  EventOpen,
  Pause,
};
