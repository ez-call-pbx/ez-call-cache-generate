module.exports = {
  timezone: process.env.TIMEZONE || "America/Sao_Paulo",
  logLevel: "DEBUG", // Pode ser 'DEBUG', 'INFO', 'WARN' ou 'ERROR'
  isProduction: process.env.NODE_ENV === "production",
  host: "0.0.0.0", // comment it, for listen only on localhost(127.0.0.1), needed reverse-proxy, nginx as example
};
