const Cache = require("../libs/Cache");
const { Extension } = require("../models");
const log = require("../helpers/logger");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const BaseService = require("./BaseService");
const { Department } = require("../models");

class ExtensionService extends BaseService {
  constructor() {
    super();
    this.cachePrefix = "app:Extension:active:";
    this.cacheIndex = "extension";
  }

  formatExtension(extension) {
    extension.department = extension.department || {};
    extension._cached = moment().tz(serverConfig.timezone).format();
    return {
      extension: extension.extension,
      name: extension.name,
      department_id: extension.department_id,
      department_name: extension.department.name,
      _cached: moment().tz(serverConfig.timezone).format(),
      _from: "cache-generate",
    };
  }

  async load() {
    try {
      const queryOptions = {
        where: {
          // active: true,
          deleted_at: null,
        },
        attributes: ["id", "extension", "name", "department_id"],
        include: [
          {
            model: Department,
            as: "department",
            attributes: ["id", "name"],
            required: false,
          },
        ],
        order: [["extension", "ASC"]],
      };

      const processedCount = await this.loadWithBatches(
        Extension,
        this.formatExtension.bind(this),
        queryOptions
      );

      log.info(
        `[ExtensionService] - Cache atualizado: ${processedCount} registros`
      );
      return processedCount;
    } catch (error) {
      log.error("[ExtensionService] - Erro ao atualizar cache:", error);
      throw error;
    }
  }
}

module.exports = ExtensionService;
