const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);
config.watchFolders = [workspaceRoot];
config.resolver = {
  ...config.resolver,
  extraNodeModules: config.resolver.extraNodeModules,
};

module.exports = withNativeWind(config, { input: "./global.css" });
