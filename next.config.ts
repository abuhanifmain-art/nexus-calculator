import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import withSerwistInit from '@serwist/next';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const withSerwist = withSerwistInit({
  swSrc: 'app/sw.ts',
  swDest: 'public/sw.js',
  disable: true,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'picsum.photos', port: '', pathname: '/**' },
      { protocol: 'https', hostname: 'ik.imagekit.io', port: '', pathname: '/**' },
    ],
  },
  // Pure static export for Cloudflare Workers Static Assets ($0/mo, unlimited bandwidth & requests)
  output: 'export',
  productionBrowserSourceMaps: false,
  transpilePackages: ['motion'],
  experimental: {
    ...(process.platform === 'win32' || process.env.CI_ENV === 'local' ? { cpus: 1 } : {}),
    webpackMemoryOptimizations: true,
    optimizePackageImports: ['lucide-react', 'date-fns', 'chart.js', 'katex'],
  },
  webpack: (config, { dev, isServer, webpack }) => {
    config.resolve.alias.canvas = false;

    // @imgly/background-removal downloads ONNX WASM at runtime from staticimgly.com
    config.module.rules.unshift({
      test: /ort-wasm.*\.wasm$/,
      type: 'asset/resource',
      generator: {
        emit: false,
      },
    });

    if (isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@imgly/background-removal': false,
        'onnxruntime-web': false,
        'onnxruntime-web/webgpu': false,
        '@vladmandic/face-api': false,
        typescript: false,
        '@typescript/ata': false,
        'prettier/standalone': false,
        'prettier/plugins/babel': false,
        'prettier/plugins/estree': false,
        'prettier/plugins/typescript': false,
      };
    }

    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        os: false,
        https: false,
        http: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        zlib: false,
      };
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: { request: string }) => {
          resource.request = resource.request.replace(/^node:/, '');
        })
      );
    }

    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = { ignored: /.*/ };
    }
    return config;
  },
};

export default withSerwist(withNextIntl(nextConfig));
