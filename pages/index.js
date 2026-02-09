import Head from 'next/head';
import Layout from '../components/Layout';

export default function Home() {
    return (
        <Layout>
            <Head>
                <title>Inicio</title>
            </Head>
            <main>
                <h1>Proyecto con Next.js y React</h1>
                <p>Lista para migrar tu código actual.</p>
            </main>
        </Layout>
    );
}