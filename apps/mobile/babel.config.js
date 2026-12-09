module.exports = (api) => {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Reanimated 4 worklets plugin; must stay last in the plugin list.
    plugins: ['react-native-worklets/plugin'],
  };
};
