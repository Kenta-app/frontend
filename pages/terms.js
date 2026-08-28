import Head from 'next/head';
import Layout from '../components/layout/Layout';
import { PRIVACY_CONTACT_EMAIL, TERMS_VERSION } from '../lib/legal';

export default function TermsPage() {
    return (
        <Layout navVariant="register" maxWidth="max-w-3xl">
            <Head><title>Términos de Servicio — Kenta</title></Head>
            <article className="k-card p-7 md:p-10 space-y-5 leading-relaxed text-[color:var(--color-ink-soft)]">
                <p className="text-sm">Versión {TERMS_VERSION}</p>
                <h1 className="text-3xl font-extrabold text-[color:var(--color-ink)]">Términos de Servicio</h1>
                <p>Kenta es un proyecto académico desarrollado como parte de una tesis universitaria en Perú. Estos términos regulan el uso de su sitio y funcionalidades.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Uso del servicio</h2>
                <p>La plataforma ofrece herramientas informativas para consultar y analizar noticias políticas. Su contenido no constituye asesoría profesional, legal, electoral ni una garantía de veracidad absoluta. El usuario debe contrastar la información con las fuentes originales.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Cuenta y conducta</h2>
                <p>El usuario debe proporcionar información veraz, proteger sus credenciales y utilizar el servicio de forma lícita y respetuosa. Podemos suspender cuentas que comprometan la seguridad, intenten alterar el servicio o incumplan estos términos.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Contenido y disponibilidad</h2>
                <p>Las noticias y enlaces pertenecen a sus respectivas fuentes. Kenta puede modificar, pausar o finalizar funcionalidades por motivos académicos, técnicos o de seguridad, sin compromiso de disponibilidad permanente.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Cambios y contacto</h2>
                <p>Podemos actualizar estos términos; la versión vigente se publicará en esta página. Para consultas, escríbenos a <a className="text-primary font-semibold hover:underline" href={`mailto:${PRIVACY_CONTACT_EMAIL}`}>{PRIVACY_CONTACT_EMAIL}</a>.</p>
            </article>
        </Layout>
    );
}
