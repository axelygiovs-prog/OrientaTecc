module.exports = {
  apps: [
    {
      name: "orientatec-api",
      script: "server.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
      },
      error_file: "/dev/stderr",
      out_file: "/dev/stdout",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
  ],
};
