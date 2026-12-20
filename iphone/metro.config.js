// Metro: iPhone-i lexon rregullat te ../perbashket DREJTPËRDREJT, të njëjtët skedarë që lexon PC-ja
// dhe që provohen me node. Pa kopje (si te Muzika).
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [...(config.watchFolders || []), path.resolve(__dirname, '..', 'perbashket')];
config.resolver.nodeModulesPaths = [...new Set([...(config.resolver.nodeModulesPaths || []), path.resolve(__dirname, 'node_modules')])];

module.exports = config;
