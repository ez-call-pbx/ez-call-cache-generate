const BaseService = require("./BaseService");
const { Pause } = require("../models");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const log = require("../helpers/logger");

class PauseService extends BaseService {
  constructor() {
    super();
    this.cachePrefix = "app:Pause:active:";
  }

  formatPause(pause) {
    return {
      id: pause.id,
      name: pause.name,
      description: pause.description,
      type: pause.type,
      limit: pause.limit,
      tolerance: pause.tolerance,
      active: pause.active === true,
      isLogin: pause.isLogin === true,
      _cached: moment().tz(serverConfig.timezone).format(),
      _from: "cache-generate",
    };
  }

  async load() {
    try {
      const queryOptions = {
        where: {
          active: true,
        },
        attributes: [
          "id",
          "name",
          "description",
          "type",
          "limit",
          "tolerance",
          "active",
          "isLogin",
        ],
      };

      const processedCount = await this.loadWithBatches(
        Pause,
        this.formatPause.bind(this),
        queryOptions
      );

      log.info(
        `[PauseService] - Cache atualizado: ${processedCount} registros`
      );
      return processedCount;
    } catch (error) {
      log.error("[PauseService] - Erro ao atualizar cache:", error);
      throw error;
    }
  }
}

module.exports = PauseService;
