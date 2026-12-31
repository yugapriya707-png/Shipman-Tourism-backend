const env = require('./env');

module.exports = {
  development:
    env.db.dialect === 'sqlite'
      ? {
          dialect: 'sqlite',
          storage: env.db.sqliteStorage,
        }
      : {
          username: env.db.user,
          password: env.db.password,
          database: env.db.name,
          host: env.db.host,
          port: env.db.port,
          dialect: 'postgres',
        },
  test: {
    dialect: 'sqlite',
    storage: ':memory:',
  },
  production: {
    username: env.db.user,
    password: env.db.password,
    database: env.db.name,
    host: env.db.host,
    port: env.db.port,
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  },
};
