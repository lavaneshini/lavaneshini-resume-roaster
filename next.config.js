/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    serverComponentsExternalPackages: ['pdf-parse', '@prisma/client'],
    outputFileTracingIncludes: {
      '/api/upload': [
        './node_modules/pdf-parse/dist/pdf-parse/cjs/pdf.worker.mjs',
        './node_modules/@napi-rs/canvas/**/*',
        './node_modules/@napi-rs/canvas-linux-x64-gnu/**/*'
      ]
    }
  },
  webpack(config, { isServer }) {
    if (isServer) config.externals.push('pdf-parse');
    return config;
  }
};
