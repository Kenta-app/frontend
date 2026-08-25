const API_PROXY_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:8000';
const isDevelopment = process.env.NODE_ENV === 'development';

module.exports = {
    reactStrictMode: true,
    // DigitalOcean Static Sites publica el contenido de `out/`.
    output: 'export',
    // El proxy solo existe mientras usamos `next dev`; un Static Site no ejecuta
    // servidor Next ni admite rewrites.
    ...(isDevelopment && {
        async rewrites() {
            return [
                {
                    source: '/api/:path*',
                    destination: `${API_PROXY_TARGET}/:path*`,
                },
            ];
        },
    }),
    images: {
        unoptimized: true,
        remotePatterns: [],
    },
};
