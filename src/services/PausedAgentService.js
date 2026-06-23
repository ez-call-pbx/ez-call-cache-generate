const BaseService = require("./BaseService");
const { EventOpen } = require("../models");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const log = require("../helpers/logger");

class PausedAgentService extends BaseService {
  constructor() {
    super();
    this.cachePrefix = "app:Event:Agent:pause:";
    this.cacheIndex = "extension";
  }

  formatPausedAgent(event) {
    return {
      agent_id: event.agent_id,
      extension: event.extension,
      alias: event.alias,
      type: event.type,
      status: event.status,
      start: event.start,
      channel_in: event.channel_in,
      project_id: event.project_id,
      pause_id: event.pause_id,
      validated: event.validated === true,
      id: event.id,
      _cached: moment().tz(serverConfig.timezone).format(),
      _from: "cache-generate",
    };
  }

  async load() {
    try {
      const queryOptions = {
        where: {
          alias: "PAUSA",
        },
        attributes: [
          "agent_id",
          "extension",
          "alias",
          "type",
          "status",
          "start",
          "channel_in",
          "project_id",
          "pause_id",
          "validated",
          "id",
        ],
      };

      const processedCount = await this.loadWithBatches(
        EventOpen,
        this.formatPausedAgent.bind(this),
        queryOptions
      );

      log.info(
        `[PausedAgentService] - Cache atualizado: ${processedCount} registros`
      );
      return processedCount;
    } catch (error) {
      log.error("[PausedAgentService] - Erro ao atualizar cache:", error);
      throw error;
    }
  }
}

module.exports = PausedAgentService;
