const API_PROXY_TARGET = process.env.API_PROXY_TARGET || 'https://api.ikenta.app';

module.exports = {
    reactStrictMode: true,
    output: 'standalone',
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: `${API_PROXY_TARGET}/:path*`,
            },
        ];
    },
    images: {
        unoptimized: true,
        remotePatterns: [],
    },
};
