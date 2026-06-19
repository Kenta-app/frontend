const API_PROXY_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:8000';

module.exports = {
    reactStrictMode: true,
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
