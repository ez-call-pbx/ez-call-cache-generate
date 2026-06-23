const BaseService = require("./BaseService");
const { EventOpen, Agent } = require("../models");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const log = require("../helpers/logger");

class LoggedAgentService extends BaseService {
  constructor() {
    super();
    this.cachePrefix = "app:Event:Agent:login:";
    this.cacheIndex = "extension";
  }

  formatLoggedAgent(event) {
    const entry_time = event.agent?.entry_time ?? null;

    const entry_time_formatted = entry_time
      ? moment(event.start).tz(serverConfig.timezone).format("YYYY-MM-DD") +
        " " +
        moment(entry_time, "HH:mm:ss")
          .tz(serverConfig.timezone)
          .format("HH:mm:ss")
      : event.agent?.entry_time || null;

    return {
      agent_id: event.agent_id,
      project_id: event.project_id,
      pause_id: event.pause_id,
      extension: event.extension,
      type: event.type,
      alias: event.alias,
      status: event.status,
      start: event.start,
      channel_in: event.channel_in,
      parent_id: event.parent_id,
      validated: event.validated === true,
      id: event.id,
      entry_time: entry_time_formatted,
      _cached: moment().tz(serverConfig.timezone).format(),
      _from: "cache-generate",
    };
  }

  async load() {
    try {
      const queryOptions = {
        where: {
          alias: "LOGIN",
        },
        include: [
          {
            model: Agent,
            as: "agent",
            attributes: ["id", "entry_time"],
            required: false,
          },
        ],
        attributes: [
          "agent_id",
          "project_id",
          "pause_id",
          "extension",
          "type",
          "alias",
          "status",
          "start",
          "channel_in",
          "validated",
          "id",
          "parent_id",
        ],
      };

      const processedCount = await this.loadWithBatches(
        EventOpen,
        this.formatLoggedAgent.bind(this),
        queryOptions
      );

      log.info(
        `[LoggedAgentService] - Cache atualizado: ${processedCount} registros`
      );
      return processedCount;
    } catch (error) {
      log.error("[LoggedAgentService] - Erro ao atualizar cache:", error);
      throw error;
    }
  }
}

module.exports = LoggedAgentService;
