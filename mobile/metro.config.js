const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(__dirname);

config.watchFolders = [
    projectRoot,
    path.resolve(monorepoRoot, 'react-shared')
];

config.resolver = {
    ...config.resolver,
    extraNodeModules: {
        '@shared': path.resolve(monorepoRoot, 'react-shared'),
    },
    nodeModulesPaths: [
        path.resolve(projectRoot, 'node_modules'),
        path.resolve(monorepoRoot, 'node_modules')
    ],
};

config.transformer = {
    ...config.transformer,
    assetPlugins: ['expo-asset/tools/hashAssetFiles'],
};

module.exports = config;
