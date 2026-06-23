const Cache = require("../libs/Cache");
const moment = require("moment-timezone");
const { serverConfig } = require("../config");
const log = require("../helpers/logger");

class BaseService {
  constructor() {
    this.redis = Cache;
    this.cacheIndex = "id";
  }

  async getCurrentCacheIndex() {
    const keys = await this.redis.client.keys(`${this.cachePrefix}*`);
    return keys.map((key) => key.replace(`${this.cachePrefix}`, ""));
  }

  async processBatch(batch) {
    const pipeline = this.redis.client.pipeline();
    batch.forEach(({ key, value }) => {
      pipeline.set(key, value);
    });
    await pipeline.exec();
  }

  // Método base modificado para aceitar options da query
  async loadWithBatches(
    Model,
    formatFunction,
    queryOptions = {},
    batchSize = 100
  ) {
    let processedCount = 0;
    let currentBatch = [];
    log.debug(`[${this.constructor.name}] - Iniciando carga...`);

    const stream = await Model.findAll({
      ...queryOptions,
      raw: false, //nao usar raw para evitar problemas com relacionamentos
      stream: true,
    });

    //pega a quantidade de registros que serão processados

    const allIndexes = await this.getCurrentCacheIndex();

    log.debug(
      `[${this.constructor.name}] - Total de registros: ${allIndexes.length}`
    );
    for await (const item of stream) {
      const plainItem = item.toJSON ? item.toJSON() : item;
      const formatted = formatFunction(plainItem);
      // const formatted = formatFunction(processedItem);
      const cacheKey = `${this.cachePrefix}${item[this.cacheIndex]}`;

      //remove o this.cacheIndex do allIndexes
      const indexPosition = allIndexes.indexOf(item[this.cacheIndex]);
      if (indexPosition !== -1) {
        allIndexes.splice(indexPosition, 1);
      }

      currentBatch.push({
        key: cacheKey,
        value: JSON.stringify(formatted),
      });

      if (currentBatch.length >= batchSize) {
        try {
          await this.processBatch(currentBatch);
          processedCount += currentBatch.length; // Incrementa apenas após processar com sucesso
          // await this.removerIndicesNaoAtualizados(allIndexes);
          log.debug(
            `[${this.constructor.name}] - Processados ${processedCount} registros`
          );
        } catch (error) {
          log.error(
            `[${this.constructor.name}] - Erro ao processar lote: ${error.message}`
          );
        }
        currentBatch = [];
      }
    }

    if (currentBatch.length > 0) {
      try {
        await this.processBatch(currentBatch);
        processedCount += currentBatch.length; // Incrementa os registros restantes após processar com sucesso
        // await this.removerIndicesNaoAtualizados(allIndexes);
        log.debug(
          `[${this.constructor.name}] - Processados ${processedCount} registros`
        );
      } catch (error) {
        log.error(
          `[${this.constructor.name}] - Erro ao processar último lote: ${error.message}`
        );
      }
    }

    log.debug(`[${this.constructor.name}] - Carga concluída`);
    return processedCount;
  }

  /**
   * Remove do cache os índices que não foram atualizados durante o processo de carga
   * @param {Set<string>} indicesAtualizados Set contendo os IDs que foram atualizados
   * @param {Map<string, any>} cacheAtual Map ou objeto contendo o cache atual
   */
  removerIndicesNaoAtualizados(indicesAtualizados) {
    if (!indicesAtualizados.length) {
      log.debug(
        `[${this.constructor.name}] - Nenhum índice foi removido do cache`
      );
      return;
    }
    // Encontra os índices que existem no cache mas não foram atualizados
    indicesAtualizados.forEach((indice) => {
      this.redis.client.del(`${this.cachePrefix}${indice}`);
    });
  }
}

module.exports = BaseService;
