const { defineConfig } = require('cypress');
const webpack = require('@cypress/webpack-preprocessor');
const webpackConfig = require('./config/webpack.cypress.config');
const codeCoverage = require('@cypress/code-coverage/task');
const useBabelRc = require('@cypress/code-coverage/use-babelrc');

module.exports = defineConfig({
  component: {
    devServer: {
      framework: 'react',
      bundler: 'webpack',
      webpackConfig,
    },

    specPattern: 'src/**/*.cy.{js,jsx}',

    setupNodeEvents(on, config) {
      
      const options = {
        webpackOptions: webpackConfig,
        watchOptions: {},
      };

      on('file:preprocessor', webpack(options));

      codeCoverage(on, config);
      on('file:preprocessor', useBabelRc);

      return config;
    },
  },

  e2e: {

    baseUrl: 'http://localhost:9000',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx}',

    setupNodeEvents(on, config) {
      return config;
    },
  },
});
