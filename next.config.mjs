/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration pour le Fast Refresh et la compilation
  webpack: (config, { dev, isServer }) => {
    // Optimisations webpack personnalisées
    if (!dev && !isServer) {
      // Commenté temporairement pour tester si c'est la cause du problème avec Safari
      /*
      Object.assign(config.resolve.alias, {
        'react/jsx-runtime.js': 'preact/compat/jsx-runtime',
        react: 'preact/compat',
        'react-dom/test-utils': 'preact/test-utils',
        'react-dom': 'preact/compat',
      });
      */
    }
    return config;
  },
  // Optimisations générales
  poweredByHeader: false,
  reactStrictMode: true,
  swcMinify: true,
  
  // Configuration des images
  images: {
    domains: ['fonts.googleapis.com', 'fonts.gstatic.com'],
    formats: ['image/avif', 'image/webp'],
  },

  // Ajout d'en-têtes HTTP pour Safari
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
          },
        ],
      },
    ];
  },

  // Configuration expérimentale
  experimental: {
    optimizeCss: true,
    scrollRestoration: true,
    serverActions: true,
  },
};

export default nextConfig; 