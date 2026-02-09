export default function Layout({ children }) {
    return (
        <div className="container">
            <header className="header">
                <nav>Navbar</nav>
            </header>

            <section className="content">{children}</section>

            <footer className="footer">Footer</footer>

            <style jsx>{`
        .container { max-width: 960px; margin: 0 auto; padding: 16px; }
        .header, .footer { padding: 8px 0; }
      `}</style>
        </div>
    );
}