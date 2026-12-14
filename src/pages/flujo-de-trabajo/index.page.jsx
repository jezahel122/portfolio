/* eslint-disable react/jsx-props-no-spreading */
import CustomHead from '@src/components/dom/CustomHead';
import Process from '@src/pages/about/components/process/Process';

const seo = {
    title: 'Jezahel Revelo - Flujo de Trabajo',
    description: 'Conoce mi flujo de trabajo y ciclo de desarrollo frontend enfocado en calidad, rendimiento y experiencia de usuario.',
    keywords: [
        'Jez',
        'Flujo de Trabajo',
        'Jezahel Revelo',
        'Proceso de Desarrollo',
        'Desarrollo Frontend',
        'Diseño UI/UX',
        'Metodología de Trabajo',
    ],
};

function Page() {
    return (
        <>
            <CustomHead {...seo} />
            <Process />
        </>
    );
}

export default Page;