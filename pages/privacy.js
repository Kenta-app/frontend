import Head from 'next/head';
import Layout from '../components/layout/Layout';
import { PRIVACY_CONTACT_EMAIL, PRIVACY_POLICY_VERSION } from '../lib/legal';

export default function PrivacyPage() {
    return (
        <Layout navVariant="register" maxWidth="max-w-3xl">
            <Head><title>Política de Privacidad — Kenta</title></Head>
            <article className="k-card p-7 md:p-10 space-y-5 leading-relaxed text-[color:var(--color-ink-soft)]">
                <p className="text-sm">Versión {PRIVACY_POLICY_VERSION}</p>
                <h1 className="text-3xl font-extrabold text-[color:var(--color-ink)]">Política de Privacidad</h1>
                <p>Kenta es un proyecto académico de tesis desarrollado en Perú. El equipo desarrollador de Kenta es responsable del tratamiento de los datos personales descritos en esta política.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Datos que recopilamos</h2>
                <p>Al crear una cuenta recopilamos nombre de usuario, correo electrónico, contraseña protegida mediante hash, fecha de nacimiento y género. También almacenamos las interacciones necesarias para el funcionamiento de la plataforma, como noticias guardadas, reacciones, visitas y sesiones.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Finalidades</h2>
                <p>Usamos estos datos para crear y proteger cuentas, confirmar el correo electrónico, prestar las funcionalidades solicitadas, prevenir usos indebidos y evaluar académicamente el funcionamiento de Kenta. Si lo autorizas expresamente durante el registro, enviaremos un único correo dos días después para recordarte continuar con la validación. Esta autorización es opcional. No vendemos datos personales ni los usamos para publicidad comportamental.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Proveedores y seguridad</h2>
                <p>Podemos recurrir a proveedores técnicos de alojamiento y correo transaccional para operar el servicio. Estos proveedores solo tratan los datos necesarios para su función. Aplicamos medidas razonables de seguridad; aun así, ningún sistema conectado a Internet es completamente infalible.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Conservación y derechos</h2>
                <p>Conservamos los datos mientras la cuenta sea necesaria para el proyecto o hasta que solicites su eliminación, salvo obligaciones técnicas o legales aplicables. Puedes solicitar acceso, actualización, corrección, revocación u oposición al tratamiento escribiendo a <a className="text-primary font-semibold hover:underline" href={`mailto:${PRIVACY_CONTACT_EMAIL}`}>{PRIVACY_CONTACT_EMAIL}</a>.</p>
                <h2 className="text-xl font-bold text-[color:var(--color-ink)]">Cambios</h2>
                <p>Publicaremos en esta página cualquier cambio relevante y actualizaremos su versión. Al continuar usando Kenta tras la publicación, podrás revisar la versión vigente antes de aceptarla cuando corresponda.</p>
            </article>
        </Layout>
    );
}
