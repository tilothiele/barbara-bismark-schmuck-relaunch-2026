module.exports = ({ env }) => ({
  host: env("HOST", "0.0.0.0"),
  port: env.int("PORT", 1337),
  app: {
    keys: env.array("APP_KEYS"),
  },
  cors: {
    origin: env("ALLOW_ORIGIN", "http://localhost:3000"),
  },
});
