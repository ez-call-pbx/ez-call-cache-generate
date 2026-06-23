const BaseService = require("./BaseService");
const { Department } = require("../models");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const log = require("../helpers/logger");

class DepartmentService extends BaseService {
  constructor() {
    super();
    this.cachePrefix = "app:Department:active:";
  }

  formatDepartment(department) {
    return {
      ...department,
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
        attributes: ["id", "name"],
      };

      const processedCount = await this.loadWithBatches(
        Department,
        this.formatDepartment.bind(this),
        queryOptions
      );

      log.info(
        `[DepartmentService] - Cache atualizado: ${processedCount} registros`
      );
      return processedCount;
    } catch (error) {
      log.error("[DepartmentService] - Erro ao atualizar cache:", error);
      throw error;
    }
  }
}

module.exports = DepartmentService;
