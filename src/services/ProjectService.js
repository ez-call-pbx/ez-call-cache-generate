const BaseService = require("./BaseService");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const log = require("../helpers/logger");
const { Project, ProjectQueue, ProjectSettings } = require("../models");

class ProjectService extends BaseService {
  constructor() {
    super();
    this.cachePrefix = "app:Project:active:";
  }

  formatProject(project) {
    return {
      ...project,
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
        order: [["id", "ASC"]],
        attributes: ["id", "name"],
        // group: ["id"], //hack para evitar registros duplicados???
      };

      const processedCount = await this.loadWithBatches(
        Project,
        this.formatProject.bind(this),
        queryOptions
      );

      log.info(
        `[ProjectService] - Cache atualizado: ${processedCount} registros`
      );
      return processedCount;
    } catch (error) {
      log.error("[ProjectService] - Erro ao atualizar cache:", error);
      throw error;
    }
  }
}

module.exports = ProjectService;
