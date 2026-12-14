import CustomHead from '@src/components/dom/CustomHead';
import Services from '@src/pages/about/components/services/Services';

const seo = {
    title: 'Jezahel Revelo - Servicios',
    description:
        'Servicios de Ingeniería Backend, Desarrollo Web Fullstack y Arquitectura de Datos & BI. Soluciones escalables con Java, .NET Core, React, SQL y Power BI.',
    keywords: [
        'Servicios de Desarrollo de Software',
        'Ingeniería Backend',
        'Desarrollo Web Fullstack',
        'Arquitectura de Datos',
        'Power BI',
        'APIs REST',
        'Jezahel Revelo',
    ],
};

function Page() {
    return (
        <>
            <CustomHead {...seo} />
            <Services />
        </>
    );
}

export default Page;