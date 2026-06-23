const BaseService = require("./BaseService");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const log = require("../helpers/logger");
const { Project, Agent } = require("../models");

class AgentService extends BaseService {
  constructor() {
    super();
    this.cachePrefix = "app:Agent:active:";
    this.cacheIndex = "extension";
  }

  formatAgent(agent) {
    return {
      id: agent.id,
      extension: agent.extension,
      name: agent.name,
      hash: agent.hash,
      project_id: agent.project_id,
      project_name: agent.project.name,
      shift: agent.shift,
      login: agent.agent_login,
      active: agent.active,
      entry_time: agent.entry_time,
      exit_time: agent.exit_time,
      _cached: moment().tz(serverConfig.timezone).format(),
      _from: "cache-generate",
    };
  }

  async load() {
    try {
      const queryOptions = {
        where: {
          active: true,
          deleted_at: null,
        },
        attributes: [
          "id",
          "extension",
          "name",
          "hash",
          "project_id",
          "shift",
          "agent_login",
          "active",
          "entry_time",
          "exit_time",
        ],
        include: [
          {
            model: Project,
            as: "project",
            attributes: ["id", "name"],
            required: false,
          },
        ],
        order: [["extension", "ASC"]],
      };

      const processedCount = await this.loadWithBatches(
        Agent,
        this.formatAgent.bind(this),
        queryOptions
      );

      log.info(
        `[AgentService] - Cache atualizado: ${processedCount} registros`
      );
      return processedCount;
    } catch (error) {
      log.error("[AgentService] - Erro ao atualizar cache:", error);
      throw error;
    }
  }
}

module.exports = AgentService;
