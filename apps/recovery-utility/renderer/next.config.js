/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // output: 'export', // Cannot be used with nextron
  // eslint-disable-next-line turbo/no-undeclared-env-vars
  eslint: { ignoreDuringBuilds: true }, // !!process.env.CI },
  transpilePackages: ['@fireblocks/asset-config', '@fireblocks/recovery-shared', '@fireblocks/wallet-derivation'],
  webpack: (config, { isServer, dev }) => ({
    ...config,
    target: isServer ? config.target : 'electron-renderer',
    // Electron 44's renderer no longer executes eval(TrustedScript), which silently
    // no-ops every module in Next's eval-source-map dev bundles. Disable the TT wrapper in dev.
    output: dev && !isServer ? { ...config.output, trustedTypes: undefined } : config.output,
    experiments: {
      ...config.experiments,
      asyncWebAssembly: true,
    },
  }),
};

module.exports = nextConfig;
