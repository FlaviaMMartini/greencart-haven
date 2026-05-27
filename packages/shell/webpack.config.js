const { ModuleFederationPlugin } = require('webpack').container;
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const path = require('path');

module.exports = (env, argv) => {
  const isDev = argv.mode === 'development';

  return {
    entry: './src/index.tsx',
    output: {
      path: path.resolve(__dirname, 'dist'),
      publicPath: 'auto',
      clean: true,
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js'],
    },
    module: {
      rules: [
        {
          test: /\.(ts|tsx)$/,
          use: 'babel-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: [
            isDev ? 'style-loader' : MiniCssExtractPlugin.loader,
            'css-loader',
            'postcss-loader',
          ],
        },
        {
          test: /\.(png|jpg|gif|svg)$/,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'shell',
        filename: 'remoteEntry.js',
        remotes: {
          header: 'header@http://localhost:3001/remoteEntry.js',
          footer: 'footer@http://localhost:3002/remoteEntry.js',
          cards: 'cards@http://localhost:3003/remoteEntry.js',
        },
        exposes: {
          './store': './src/store/index',
          './hooks': './src/store/hooks',
          './cartSlice': './src/store/cartSlice',
        },
        shared: {
          react: { singleton: true, requiredVersion: '^18.2.0', eager: false },
          'react-dom': { singleton: true, requiredVersion: '^18.2.0', eager: false },
          '@reduxjs/toolkit': { singleton: true, requiredVersion: '^2.2.1' },
          'react-redux': { singleton: true, requiredVersion: '^9.1.0' },
          '@tanstack/react-query': { singleton: true, requiredVersion: '^5.28.0' },
          axios: { singleton: true, requiredVersion: '^1.6.8' },
        },
      }),
      new HtmlWebpackPlugin({
        template: './public/index.html',
      }),
      ...(isDev ? [] : [new MiniCssExtractPlugin({ filename: '[name].[contenthash].css' })]),
    ],
    devServer: {
      port: 3000,
      historyApiFallback: true,
      hot: true,
      headers: { 'Access-Control-Allow-Origin': '*' },
    },
    performance: {
      hints: false,
    },
    optimization: {
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
          },
        },
      },
    },
  };
};
