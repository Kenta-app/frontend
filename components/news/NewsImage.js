export default function NewsImage({ news, className = '' }) {
    if (!news.imageUrl) return null;

    return <img src={news.imageUrl} alt={news.title || ''} loading="lazy" decoding="async" className={`block aspect-video w-full object-cover ${className}`} />;
}
