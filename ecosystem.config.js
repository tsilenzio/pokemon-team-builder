// Tilt seemingly replaced pm2, which was then removed as a dependency. I think
// this file was missed, but in case it was deliberate I updated it to reflect
// the changes I've made.
module.exports = {
  apps: [
    {
      name: 'ui',
      script: 'pnpm',
      args: 'dev:ui',
      interpreter: 'none',
      instances: 1,
    },
    {
      name: 'server',
      script: 'pnpm',
      args: 'dev:api',
      interpreter: 'none',
      instances: 1,
    },
  ],
};
