const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");
const sharedDir = path.resolve(workspaceRoot, "packages/shared");

const config = getDefaultConfig(projectRoot);

// Allow Metro to watch and bundle pure domain modules from packages/shared
config.watchFolders = [sharedDir];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
];
config.resolver.extraNodeModules = {
  "@": path.resolve(projectRoot, "src"),
  "@shared": path.resolve(sharedDir, "src"),
};

module.exports = config;
