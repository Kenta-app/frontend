module.exports = {
    reactStrictMode: true,
    images: {
        // Mitigación temporal: desactiva optimizador de imágenes
        unoptimized: true,
        // Mantener vacío o solo hosts de confianza
        remotePatterns: []
    }
};