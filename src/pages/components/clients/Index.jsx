import { useRef } from 'react';
import clsx from 'clsx';
import { gsap } from 'gsap';
import AppearByWords from '@src/components/animationComponents/appearByWords/Index';
import AppearTitle from '@src/components/animationComponents/appearTitle/Index';
import useIsMobile from '@src/hooks/useIsMobile';
import { useIsomorphicLayoutEffect } from '@src/hooks/useIsomorphicLayoutEffect';
import styles from '@src/pages/components/clients/styles/clients.module.scss';

const LEFT_BRANCH = {
  category: 'SOFTWARE DEVELOPMENT',
  subtitle: 'De la estrategia de negocio a productos digitales escalables.',
  items: [
    {
      title: 'Resolución de problemas complejos',
      description: 'Transformo desafíos operativos en lógica clara, eficiente y optimizada para escalar sin cuellos de botella.',
    },
    {
      title: 'Software robusto y mantenible',
      description: 'Diseño sistemas modulares bajo principios sólidos que reducen fallos y facilitan su evolución a largo plazo.',
    },
    {
      title: 'Experiencias web de alto impacto',
      description: 'Construyo plataformas rápidas, intuitivas y enfocadas en convertir visitas en resultados reales de negocio.',
    },
    {
      title: 'Arquitectura limpia y desacoplada',
      description: 'Separo la lógica de negocio de la interfaz para garantizar un sistema ordenado, auditable y fácil de extender.',
    },
  ],
};

const RIGHT_BRANCH = {
  category: 'DATABASES & SYSTEMS',
  subtitle: 'Integridad de datos, rendimiento y continuidad operativa.',
  items: [
    {
      title: 'Modelado estratégico de datos',
      description: 'Estructuro la información con integridad y coherencia para respaldar decisiones críticas con precisión.',
    },
    {
      title: 'Rendimiento y disponibilidad',
      description: 'Aseguro consultas ágiles y almacenamiento confiable para que tu operación funcione sin interrupciones.',
    },
    {
      title: 'Entornos seguros y conectividad',
      description: 'Optimizo la comunicación entre servicios y servidores para garantizar estabilidad, protección y baja latencia.',
    },
    {
      title: 'Entrega continua y trazabilidad',
      description: 'Trabajo con flujos ordenados y control riguroso de cambios para desplegar mejoras sin poner en riesgo producción.',
    },
  ],
};

function Clients() {
  const isMobile = useIsMobile();
  const rootRef = useRef(null);
  const leftArcRef = useRef(null);
  const rightArcRef = useRef(null);
  const topDotRef = useRef(null);
  const bottomDotRef = useRef(null);
  const leftNodesRef = useRef([]);
  const rightNodesRef = useRef([]);

  useIsomorphicLayoutEffect(() => {
    if (isMobile) return undefined;

    const ctx = gsap.context(() => {
      const leftPath = leftArcRef.current;
      const rightPath = rightArcRef.current;
      if (!leftPath || !rightPath) return;

      const leftLen = leftPath.getTotalLength();
      const rightLen = rightPath.getTotalLength();

      gsap.set([leftPath, rightPath], {
        strokeDasharray: (i) => (i === 0 ? leftLen : rightLen),
        strokeDashoffset: (i) => (i === 0 ? leftLen : rightLen),
      });

      gsap.set([topDotRef.current, bottomDotRef.current], { scale: 0, transformOrigin: 'center' });
      gsap.set([...leftNodesRef.current, ...rightNodesRef.current], { opacity: 0, y: 16 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top 65%',
          end: 'bottom 80%',
          scrub: 0.8,
          scroller: document?.querySelector('main'),
          invalidateOnRefresh: true,
        },
      });

      tl.to(topDotRef.current, { scale: 1, duration: 0.1 })
        .to([leftPath, rightPath], { strokeDashoffset: 0, duration: 1, ease: 'none' })
        .to(
          leftNodesRef.current,
          { opacity: 1, y: 0, duration: 0.25, stagger: 0.18, ease: 'power2.out' },
          0.12,
        )
        .to(
          rightNodesRef.current,
          { opacity: 1, y: 0, duration: 0.25, stagger: 0.18, ease: 'power2.out' },
          0.12,
        )
        .to(bottomDotRef.current, { scale: 1, duration: 0.1 }, '-=0.05');
    }, rootRef);

    return () => ctx.kill();
  }, [isMobile]);

  return (
    <section ref={rootRef} className={clsx(styles.root, 'layout-grid-inner')}>
      <h1 className={clsx(styles.sectionTitle, 'h1')}>
        <AppearByWords>Capacidades</AppearByWords>
      </h1>

      {!isMobile ? (
        <div className={styles.circleStage}>
          {/* Encabezados de las dos ramas */}
          <div className={styles.branchesHeader}>
            <div className={clsx(styles.branchTitleBlock, styles.alignRight)}>
              <AppearTitle>
                <h4 className={clsx('h4', 'bold')}>{LEFT_BRANCH.category}</h4>
              </AppearTitle>
              <p className={styles.branchSubtitle}>{LEFT_BRANCH.subtitle}</p>
            </div>

            <div className={clsx(styles.branchTitleBlock, styles.alignLeft)}>
              <AppearTitle>
                <h4 className={clsx('h4', 'bold')}>{RIGHT_BRANCH.category}</h4>
              </AppearTitle>
              <p className={styles.branchSubtitle}>{RIGHT_BRANCH.subtitle}</p>
            </div>
          </div>

          {/* Contenedor central del óvalo SVG + nodos laterales */}
          <div className={styles.diagramWrapper}>
            {/* Columna izquierda de nodos */}
            <div className={styles.leftColumn}>
              {LEFT_BRANCH.items.map((item, idx) => (
                <div
                  key={item.title}
                  ref={(el) => {
                    leftNodesRef.current[idx] = el;
                  }}
                  className={styles.nodeCard}
                >
                  <span className={styles.nodeDot} />
                  <h6 className={clsx('h6', 'bold', styles.nodeTitle)}>{item.title}</h6>
                  <p className={styles.nodeDesc}>{item.description}</p>
                </div>
              ))}
            </div>

            {/* Hilo SVG forming the circle/oval */}
            <svg
              className={styles.circleSvg}
              viewBox="0 0 400 640"
              fill="none"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Trazo guía tenue de fondo */}
              <path
                d="M 200 20 C 30 120, 30 520, 200 620"
                stroke="rgba(26, 26, 26, 0.12)"
                strokeWidth="1.5"
              />
              <path
                d="M 200 20 C 370 120, 370 520, 200 620"
                stroke="rgba(26, 26, 26, 0.12)"
                strokeWidth="1.5"
              />

              {/* Arcos animados en negro */}
              <path
                ref={leftArcRef}
                d="M 200 20 C 30 120, 30 520, 200 620"
                stroke="#1A1A1A"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                ref={rightArcRef}
                d="M 200 20 C 370 120, 370 520, 200 620"
                stroke="#1A1A1A"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Nodos de unión superior e inferior */}
              <circle id="capacidades-top-node" ref={topDotRef} cx="200" cy="20" r="5" fill="#1A1A1A" />
              <circle ref={bottomDotRef} cx="200" cy="620" r="5" fill="#1A1A1A" />
            </svg>

            {/* Columna derecha de nodos */}
            <div className={styles.rightColumn}>
              {RIGHT_BRANCH.items.map((item, idx) => (
                <div
                  key={item.title}
                  ref={(el) => {
                    rightNodesRef.current[idx] = el;
                  }}
                  className={styles.nodeCard}
                >
                  <span className={styles.nodeDot} />
                  <h6 className={clsx('h6', 'bold', styles.nodeTitle)}>{item.title}</h6>
                  <p className={styles.nodeDesc}>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Versión móvil limpia con hilo vertical */
        <div className={styles.mobileWrapper}>
          {[LEFT_BRANCH, RIGHT_BRANCH].map((branch) => (
            <div key={branch.category} className={styles.mobileBranch}>
              <h4 className={clsx('h4', 'bold')}>{branch.category}</h4>
              <p className={styles.branchSubtitle}>{branch.subtitle}</p>
              <div className={styles.mobileTimeline}>
                {branch.items.map((item) => (
                  <div key={item.title} className={styles.mobileNode}>
                    <span className={styles.mobileDot} />
                    <h6 className={clsx('h6', 'bold')}>{item.title}</h6>
                    <p className={styles.nodeDesc}>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Clients;