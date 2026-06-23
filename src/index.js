const cron = require("node-cron");
const log = require("./helpers/logger");

const { performance } = require("perf_hooks");
const { serverConfig } = require("./config");
//services
const ExtensionService = require("./services/ExtensionService");
const LoggedAgentService = require("./services/LoggedAgentService");
const PausedAgentService = require("./services/PausedAgentService");
const AgentService = require("./services/AgentService");
const PauseService = require("./services/PauseService");
const ProjectService = require("./services/ProjectService");
const DepartmentService = require("./services/DepartmentService");

//config
const TIMEZONE = serverConfig.timezone;
log.info("TIMEZONE:", TIMEZONE);

/**
 * Measures the performance of an asynchronous function.
 *
 * @param {Function} fn - The asynchronous function to measure.
 * @param {string} name - The name of the function being measured.
 * @returns {Promise<void>} A promise that resolves when the performance measurement is complete.
 */
async function measurePerformance(fn, name) {
  const start = performance.now();
  await fn();
  const end = performance.now();
  log.info(`${name} levou ${(end - start).toFixed(2)}ms`);
}

/**
 * Loads all active pauses from the database into the cache.
 * @returns {Promise<void>} A promise that resolves when the pauses are loaded into the cache.
 * @throws {Error} If an error occurs while loading the pauses.
 * @async
 */
async function loadPauses() {
  const pauseService = new PauseService();
  return pauseService.load();
}

/**
 * Loads all active departments from the database into the cache.
 * @returns {Promise<void>} A promise that resolves when the departments are loaded into the cache.
 * @throws {Error} If an error occurs while loading the departments.
 * @async
 */
async function loadDepartments() {
  const departmentService = new DepartmentService();
  return departmentService.load();
}

/**
 * Loads all active projects from the database into the cache.
 * @returns {Promise<void>} A promise that resolves when the projects are loaded into the cache.
 * @throws {Error} If an error occurs while loading the projects.
 * @async
 */
async function loadProjects() {
  const projectService = new ProjectService();
  return projectService.load();
}

/**
 * Loads all active extensions from the database into the cache.
 * @returns {Promise<void>} A promise that resolves when the extensions are loaded into the cache.
 * @throws {Error} If an error occurs while loading the extensions.
 * @async
 */
async function loadExtensions() {
  const extensionService = new ExtensionService();
  return extensionService.load();
}

/**
 * Loads all active agents from the database into the cache.
 * @returns {Promise<void>} A promise that resolves when the agents are loaded into the cache.
 * @throws {Error} If an error occurs while loading the agents.
 * @async
 */
async function loadAgents() {
  const agentService = new AgentService();
  return agentService.load();
}

/**
 * Loads all logged agents from the database into the cache.
 * @returns {Promise<void>} A promise that resolves when the logged agents are loaded into the cache.
 * @throws {Error} If an error occurs while loading the logged agents.
 * @async
 */
async function loadLoggedAgents() {
  const loggedAgentService = new LoggedAgentService();
  return loggedAgentService.load();
}

/**
 * Loads all paused agents from the database into the cache.
 * @returns {Promise<void>} A promise that resolves when the paused agents are loaded into the cache.
 * @throws {Error} If an error occurs while loading the paused agents.
 * @async
 */
async function loadPausedAgents() {
  const pausedAgentService = new PausedAgentService();
  return pausedAgentService.load();
}

/**
 * Loads all data into the cache.
 * @returns {Promise<void>} A promise that resolves when the data is loaded into the cache.
 * @throws {Error} If an error occurs while loading the data.
 * @async
 */
async function loadDataIntoCache() {
  try {
    await measurePerformance(async () => {
      await Promise.all([
        loadPauses().catch((error) =>
          log.error("Erro ao carregar pausas:", error)
        ),
        loadDepartments().catch((error) =>
          log.error("Erro ao carregar departamentos:", error)
        ),
        loadProjects().catch((error) =>
          log.error("Erro ao carregar projetos:", error)
        ),
        loadExtensions().catch((error) =>
          log.error("Erro ao carregar ramais:", error)
        ),
        loadAgents().catch((error) =>
          log.error("Erro ao carregar agentes:", error)
        ),
        loadLoggedAgents().catch((error) =>
          log.error("Erro ao carregar agentes logados:", error)
        ),
        loadPausedAgents().catch((error) =>
          log.error("Erro ao carregar agentes em pausa:", error)
        ),
      ]);
    }, "Atualização completa");
  } catch (error) {
    log.error("Erro na atualização completa:", error);
    // Não encerra o processo, apenas registra o erro
  }
}

// Agendamento de tarefas

/**
 * Executa a atualização completa dos dados às 7:00.
 */
cron.schedule("0 7 * * *", async () => {
  log.info("Executando atualização completa - 7:00:");
  await loadDataIntoCache();
});

/**
 * Executa atualização a cada 2 horas, começando às 8:00
 * Roda às: 8h, 10h, 12h, 14h, 16h, 18h, 20h, 22h
 */
cron.schedule("0 */2 * * *", async () => {
  log.info(
    "Executando atualização a cada 2 horas: [loadDepartments, loadProjects, loadPauses]"
  );
  await measurePerformance(async () => {
    await Promise.all([loadDepartments(), loadProjects(), loadPauses()]);
  }, "Atualização 2 horas");
});

/**
 * Executa atualização a cada hora nos minutos 15
 * Exemplo: 7:15, 8:15, 9:15, etc.
 */
cron.schedule("15 * * * *", async () => {
  log.info("Executando atualização horária: [loadAgents, loadExtensions]");
  await measurePerformance(async () => {
    await Promise.all([loadAgents(), loadExtensions()]);
  }, "Atualização 1 hora");
});

/**
 * Executa atualização a cada 10 minutos, exceto quando coincide com outras atualizações
 * Roda nos minutos: 5, 25, 35, 45, 55
 */
cron.schedule("5,25,35,45,55 * * * *", async () => {
  log.info(
    "Executando atualização a cada 10 minutos: [loadLoggedAgents, loadPausedAgents]"
  );
  await measurePerformance(async () => {
    await Promise.all([loadLoggedAgents(), loadPausedAgents()]);
  }, "Atualização 10 minutos");
});

// Inicialização
loadDataIntoCache().catch((error) => {
  log.error("Erro na inicialização:", error);
  process.exit(1);
});
