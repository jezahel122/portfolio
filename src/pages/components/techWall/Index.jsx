import { useEffect, useState } from 'react';
import clsx from 'clsx';
import AppearByWords from '@src/components/animationComponents/appearByWords/Index';
import FlexCarousel from '@src/pages/components/techWall/FlexCarousel';
import styles from '@src/pages/components/techWall/styles/techWall.module.scss';

const TECH_STACK = [
    {
        name: 'Java',
        category: 'Backend · Enterprise',
        accent: '#f97316',
        svg: '<path d="M8 17c-2.5.6-3 1.5-3 2.2 0 1.2 3.1 2.1 7 2.1s7-.9 7-2.1c0-.7-.6-1.5-2.8-2.1"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M7 11h9v4a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4v-4Z"/><path d="M10 3c0 1.5 2 2 2 3.5S10 8 10 8"/><path d="M13.5 3c0 1.5 2 2 2 3.5S13.5 8 13.5 8"/>',
    },
    {
        name: 'C#',
        category: 'Backend · .NET',
        accent: '#a855f7',
        svg: '<path d="M11.5 7.5a5 5 0 1 0 0 9"/><path d="M15.5 8v8"/><path d="M18.5 8v8"/><path d="M13.8 10.5h6.4"/><path d="M13.8 13.5h6.4"/>',
    },
    {
        name: 'Python',
        category: 'Backend · Data & AI',
        accent: '#38bdf8',
        svg: '<path d="M12 3c-3 0-4 1.3-4 3v2h5v1H7c-2 0-3.5 1.3-3.5 3.8S5 16.5 7 16.5h1.5v-2.2c0-1.6 1.3-2.8 3-2.8h4c1.4 0 2.5-1.1 2.5-2.5V6c0-1.7-1.5-3-6-3Z"/><path d="M12 21c3 0 4-1.3 4-3v-2h-5v-1h6c2 0 3.5-1.3 3.5-3.8S19 7.5 17 7.5h-1.5v2.2c0 1.6-1.3 2.8-3 2.8h-4c-1.4 0-2.5 1.1-2.5 2.5V18c0 1.7 1.5 3 6 3Z"/><circle cx="10" cy="5.5" r="0.8" fill="#ffffff"/><circle cx="14" cy="18.5" r="0.8" fill="#ffffff"/>',
    },
    {
        name: 'JavaScript',
        category: 'Frontend · Fullstack',
        accent: '#facc15',
        svg: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 10v5.5a1.5 1.5 0 0 1-3 0"/><path d="M17 11.2c0-.8-.7-1.2-1.6-1.2-1 0-1.6.5-1.6 1.2 0 1.8 3.2 1.2 3.2 3.1 0 .9-.7 1.5-1.8 1.5-1 0-1.7-.5-1.8-1.3"/>',
    },
    {
        name: '.NET Core',
        category: 'Framework · APIs',
        accent: '#818cf8',
        svg: '<circle cx="12" cy="12" r="9"/><circle cx="6.8" cy="14.5" r="0.8" fill="#ffffff"/><path d="M9.5 15V9l4 6V9"/><path d="M15.8 9h2.7"/><path d="M17.1 9v6"/>',
    },
    {
        name: 'Entity Framework',
        category: 'ORM · Data Access',
        accent: '#c084fc',
        svg: '<ellipse cx="12" cy="6" rx="6" ry="2.5"/><path d="M6 6v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/><path d="M9 17h6"/><path d="M12 13.5V20"/><circle cx="8" cy="19.5" r="1.5"/><circle cx="16" cy="19.5" r="1.5"/>',
    },
    {
        name: 'Jakarta EE',
        category: 'Java Enterprise',
        accent: '#fb923c',
        svg: '<path d="M12 3L4 8l8 5 8-5-8-5Z"/><path d="M4 12.5l8 5 8-5"/><path d="M4 17l8 4.5 8-4.5"/>',
    },
    {
        name: 'Apache Tomcat',
        category: 'Servlet Container',
        accent: '#fbbf24',
        svg: '<path d="M5 9l2-5 3 3h4l3-3 2 5v4a7 7 0 0 1-14 0V9Z"/><circle cx="9.5" cy="12" r="1" fill="#ffffff"/><circle cx="14.5" cy="12" r="1" fill="#ffffff"/><path d="M10.5 15l1.5 1 1.5-1"/>',
    },
    {
        name: 'Node.js',
        category: 'Runtime · Backend',
        accent: '#4ade80',
        svg: '<path d="M12 2.5l8.5 4.9v9.2L12 21.5l-8.5-4.9V7.4L12 2.5Z"/><path d="M9.5 14.5V9.5l5 5V9.5"/>',
    },
    {
        name: 'REST API',
        category: 'Arquitectura · Servicios',
        accent: '#22d3ee',
        svg: '<path d="M7 8l-4 4 4 4"/><path d="M17 8l4 4-4 4"/><path d="M14 5l-4 14"/>',
    },
    {
        name: 'React',
        category: 'UI · Web Interactiva',
        accent: '#38bdf8',
        svg: '<circle cx="12" cy="12" r="2" fill="#ffffff"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
    },
    {
        name: 'HTML5',
        category: 'Semántica · Web',
        accent: '#f97316',
        svg: '<path d="M4 3h16l-1.5 16L12 21l-6.5-2L4 3Z"/><path d="M15.5 8H8.8l.3 3.5h5.8l-.5 4.2-2.4.7-2.4-.7-.2-1.7"/>',
    },
    {
        name: 'CSS3',
        category: 'Estilos · Diseño',
        accent: '#60a5fa',
        svg: '<path d="M4 3h16l-1.5 16L12 21l-6.5-2L4 3Z"/><path d="M8.5 8h7l-.4 3.5H10"/><path d="M15.1 11.5l-.5 4.2-2.6.8-2.6-.8-.2-1.7"/>',
    },
    {
        name: 'PostgreSQL',
        category: 'Base de Datos SQL',
        accent: '#60a5fa',
        svg: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3 1.8 0 3.5-.3 4.8-.8"/><path d="M17 16v4"/>',
    },
    {
        name: 'SQL Server',
        category: 'Base de Datos · MS',
        accent: '#f43f5e',
        svg: '<ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v6.5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V5.5"/><path d="M5 12v6.5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V12"/>',
    },
    {
        name: 'MySQL',
        category: 'Base de Datos Relacional',
        accent: '#2dd4bf',
        svg: '<path d="M4 17V8l4 5 4-5v9"/><path d="M15 11.5c0-1.2 1-2 2.2-2s2.3.8 2.3 2c0 2.2-4.5 2-4.5 4.2 0 1.1 1 1.8 2.3 1.8 1.2 0 2.2-.7 2.2-1.8"/>',
    },
    {
        name: 'MongoDB',
        category: 'NoSQL · Documentos',
        accent: '#34d399',
        svg: '<path d="M12 3c3.5 3.5 5.5 7 5.5 10.5 0 3.2-2.2 5.5-5.5 6.5-3.3-1-5.5-3.3-5.5-6.5C6.5 10 8.5 6.5 12 3Z"/><path d="M12 8v13"/>',
    },
    {
        name: 'Redis',
        category: 'Caché · In-Memory',
        accent: '#fb7185',
        svg: '<path d="M12 4l8 3.5-8 3.5-8-3.5L12 4Z"/><path d="M4 12l8 3.5 8-3.5"/><path d="M4 16.5l8 3.5 8-3.5"/>',
    },
    {
        name: 'Git',
        category: 'Control de Versiones',
        accent: '#f97316',
        svg: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(45 12 12)"/><circle cx="12" cy="9" r="1.3" fill="#ffffff"/><circle cx="12" cy="15" r="1.3" fill="#ffffff"/><circle cx="15" cy="12" r="1.3" fill="#ffffff"/><path d="M12 10.3v3.4"/><path d="M12 10.5l2.2 1.2"/>',
    },
    {
        name: 'Postman',
        category: 'Testing · APIs',
        accent: '#fb923c',
        svg: '<circle cx="12" cy="12" r="9"/><path d="M8.5 15.5L16 8"/><path d="M11 8h5v5"/>',
    },
    {
        name: 'Power BI',
        category: 'Analytics · BI',
        accent: '#facc15',
        svg: '<rect x="5" y="13" width="3" height="6" rx="1"/><rect x="10.5" y="9" width="3" height="10" rx="1"/><rect x="16" y="5" width="3" height="14" rx="1"/>',
    },
    {
        name: 'Linux',
        category: 'Servidores · CLI',
        accent: '#94a3b8',
        svg: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    },
];

// Escapa caracteres especiales para evitar errores de sintaxis XML en el SVG
const escapeXml = (str) =>
    String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

// Genera una tarjeta vertical (portrait 600x800) nítida en formato SVG Data URL para cada tecnología
function buildTechCardDataUrl(tech, index) {
    const num = String(index + 1).padStart(2, '0');
    const safeName = escapeXml(tech.name);
    const safeCategory = escapeXml(tech.category.toUpperCase());

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0b0d14"/>
        <stop offset="55%" stop-color="#07080c"/>
        <stop offset="100%" stop-color="#111626"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="${tech.accent}" stop-opacity="0.34"/>
        <stop offset="55%" stop-color="${tech.accent}" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="prism" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.7"/>
        <stop offset="50%" stop-color="${tech.accent}" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#e879f9" stop-opacity="0.7"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg)"/>
    <rect width="600" height="800" fill="url(#glow)"/>
    <rect x="28" y="28" width="544" height="744" rx="34" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
    <line x1="70" y1="88" x2="530" y2="88" stroke="url(#prism)" stroke-width="2" stroke-opacity="0.45"/>
    <text x="72" y="136" fill="rgba(255,255,255,0.45)" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="600" letter-spacing="3">${num} / 22</text>
    <circle cx="300" cy="365" r="132" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>
    <g transform="translate(196, 261) scale(8.66)" fill="none" stroke="#ffffff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
      ${tech.svg}
    </g>
    <text x="300" y="605" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="700" letter-spacing="-0.5">${safeName}</text>
    <text x="300" y="655" text-anchor="middle" fill="rgba(255,255,255,0.58)" font-family="system-ui, -apple-system, sans-serif" font-size="23" font-weight="500" letter-spacing="1.5">${safeCategory}</text>
  </svg>`;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export default function TechWall() {
    const [items, setItems] = useState([]);

    useEffect(() => {
        const generated = TECH_STACK.map((tech, index) => ({
            src: buildTechCardDataUrl(tech, index),
            alt: `${tech.name} - ${tech.category}`,
            title: tech.name,
            subtitle: tech.category,
        }));
        setItems(generated);
    }, []);

    return (
        <section className={clsx(styles.root, 'layout-grid-inner')}>
            <div className={styles.header}>
                <h1 className={clsx('h1')}>
                    <AppearByWords>Tech Stack</AppearByWords>
                </h1>
                <p className={styles.subtitle}>22 tecnologías · Arrastra o haz clic para enfocar</p>
            </div>

            <div className={styles.carouselWrapper}>
                {items.length > 0 && (
                    <FlexCarousel
                        items={items}
                        preset="vortex"
                        intro="rise"
                        cardHeight={0.58}
                        gap={14}
                        squeeze={0.2}
                        focusOnClick
                        captions
                        fit="portrait"
                        radius={28}
                        lensWidth={0.7}
                        lensHeight={0.95}
                        tilt={30}
                        roundness={1}
                        bend={0.36}
                        reach={0.3}
                        curl="twist"
                        dispersion={0.9}
                        liquid={0}
                        followCursor={false}
                        autoplay={false}
                        interval={4}
                        captureWheel
                    />
                )}
            </div>
        </section>
    );
}