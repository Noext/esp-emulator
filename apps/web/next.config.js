/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@emulator/core", "@emulator/shared"],
};

module.exports = nextConfig;
