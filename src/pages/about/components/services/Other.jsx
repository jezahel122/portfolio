import { Fragment, memo, useCallback, useRef, useState } from 'react';

import AppearByWords from '@src/components/animationComponents/appearByWords/Index';
import AppearTitle from '@src/components/animationComponents/appearTitle/Index';
import Arrow from '@src/components/imageComponents/Arrow';
import MagicBall from '@src/pages/about/components/magicball/MagicBall';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import clsx from 'clsx';
import containt from '@src/pages/about/components/services/constants/Containt';
import { gsap } from 'gsap';
import styles from '@src/pages/about/components/services/styles/services.module.scss';
import useIsMobile from '@src/hooks/useIsMobile';
import { useIsomorphicLayoutEffect } from '@src/hooks/useIsomorphicLayoutEffect';
import { useShallow } from 'zustand/react/shallow';
import { useStore } from '@src/store';
import { useWindowSize } from '@darkroom.engineering/hamo';

/* eslint-disable react/no-array-index-key */

const colors = ['#8A2BE2', '#FFFF00', '#DC143C'];

const areEqual = () => true;

const Other = memo(({ setPortals }) => {
  const [isLoading] = useStore(useShallow((state) => [state.isLoading]));
  const isMobile = useIsMobile();

  const rootRef = useRef();
  const rightContainerRef = useRef();
  const leftContainerRef = useRef();
  const categoriesRef = useRef([]);
  const shapesRef = useRef([]);
  const optionTitlesRef = useRef(containt.map((category) => category.options.map(() => [])));
  const windowSize = useWindowSize();

  // El Canvas 3D que dibuja las MagicBall es global y se pinta por encima de toda la página
  // (ver app.module.scss: .canvasContainer tiene z-index mayor que .main), y cada <View/> de
  // drei recorta su render únicamente según el getBoundingClientRect() del elemento que trackea,
  // SIN tener en cuenta ningún overflow:hidden de sus contenedores padres. Por eso, aunque el
  // recuadro blanco (DOM) se recorte bien con CSS, la esfera en sí puede seguir dibujándose fuera
  // de su caja (p. ej. sobre el footer) si no apagamos explícitamente su render. activeShapeIndex
  // guarda qué categoría está realmente "activa" para poder pasar visible={false} a las demás.
  const [activeShapeIndex, setActiveShapeIndex] = useState(null);

  useIsomorphicLayoutEffect(() => {
    const vw = (coef) => windowSize.width * (coef / 100);

    const ctx = gsap.context(() => {
      if (!isMobile && !isLoading) {
        ScrollTrigger.create({
          id: 'services',
          trigger: rightContainerRef.current,
          start: 'top',
          end: `bottom-=${vw(30)}`,
          pin: leftContainerRef.current,
          scrub: true,
          scroller: document?.querySelector('main'),
          invalidateOnRefresh: true,
          pinSpacing: false,
        });

        shapesRef.current.forEach((shapeRef, index) => {
          if (shapeRef) {
            gsap.set(shapeRef, {
              yPercent: -100,
            });
            gsap.timeline({
              scrollTrigger: {
                trigger: categoriesRef.current[index],
                start: index === 0 ? 'top-=500%' : 'top center',
                end: 'bottom center',
                id: `services-${index}`,
                scroller: document?.querySelector('main'),
                onEnter: () => {
                  setActiveShapeIndex(index);
                  if (index === 0) {
                    gsap.set(shapeRef, {
                      yPercent: 0,
                    });
                  } else {
                    gsap.set(shapeRef, {
                      yPercent: -100,
                      overwrite: true,
                    });
                    gsap.to(shapeRef, {
                      yPercent: 0,
                      duration: 1,
                      ease: 'bounce.out',
                    });
                  }
                },
                onLeave: () => {
                  // Solo limpiamos si esta categoría seguía siendo la "activa": si ya entró la
                  // siguiente, su propio onEnter ya actualizó el índice y no queremos pisarlo.
                  setActiveShapeIndex((current) => (current === index ? null : current));
                  gsap.to(shapeRef, {
                    yPercent: 100,
                    duration: 1,
                    ease: 'power1.out',
                  });
                },
                onEnterBack: () => {
                  setActiveShapeIndex(index);
                  gsap.set(shapeRef, {
                    yPercent: -100,
                    overwrite: true,
                  });
                  gsap.to(shapeRef, {
                    yPercent: 0,
                    duration: 1,
                    ease: 'bounce.out',
                  });
                },
                onLeaveBack: () => {
                  setActiveShapeIndex((current) => (current === index ? null : current));
                  gsap.to(shapeRef, {
                    yPercent: 100,
                    duration: 1,
                    ease: 'power1.out',
                  });
                },
                invalidateOnRefresh: true,
              },
            });
          }
        });
      }
    });

    return () => {
      ctx.kill();
      if (ScrollTrigger.getById('services')) {
        ScrollTrigger.getById('services').kill();
      }
    };
  }, [isMobile, isLoading, windowSize.width]);

  const handleMouseEnter = useCallback((index, optionIndex, option) => {
    if (typeof window !== 'undefined') {
      gsap.to(optionTitlesRef.current[index][optionIndex], { color: '#28282b', duration: 0.35, ease: 'none' });

      const element = document.querySelector('main');
      element?.classList.add('color-change');

      const sections = document.getElementById('mainContainer')?.querySelectorAll('section');
      sections?.forEach((sec) => sec.classList.add('fill-change'));

      setPortals((prevPortals) => {
        const existingPortal = prevPortals.findIndex((portal) => portal.title === option.title);
        if (existingPortal !== -1) {
          const newPortals = [...prevPortals];
          newPortals[existingPortal] = { ...newPortals[existingPortal], fadeIn: true };
          return newPortals;
        }

        const newPortal = { title: option.title, desc: option.desc, fadeIn: true };
        return [...prevPortals, newPortal];
      });
    }
  }, [setPortals]);

  const handleMouseLeave = useCallback((index, optionIndex, option) => {
    gsap.to(optionTitlesRef.current[index][optionIndex], { color: 'unset', duration: 0.35, ease: 'none' });

    const element = document?.querySelector('main');
    element?.classList.remove('color-change');

    const sections = document.getElementById('mainContainer')?.querySelectorAll('section');
    sections?.forEach((sec) => sec.classList.remove('fill-change'));

    setPortals((prevPortals) => {
      const existingPortal = prevPortals.findIndex((portal) => portal.title === option.title);
      if (existingPortal === -1) {
        return prevPortals;
      }
      const newPortals = [...prevPortals];
      newPortals[existingPortal] = { ...newPortals[existingPortal], fadeIn: false };
      return newPortals;
    });
  }, [setPortals]);

  return (
    <section ref={rootRef} className={clsx(styles.root, 'layout-block-inner')}>
      <div className={styles.topContainer}>
        <h1 className={clsx(styles.text, 'h1')}>
          <AppearByWords>Servicios</AppearByWords>
        </h1>
      </div>

      <div className={styles.servicesContainer}>
        <div ref={leftContainerRef} className={styles.leftContainer}>
          {!isMobile ? (
            <>
              {containt.map((category, index) => (
                <div key={`services-shape-${index}`} className={styles.shapesContainer}>
                  <div
                    ref={(el) => {
                      shapesRef.current[index] = el;
                    }}
                    className={styles.shape}
                  >
                    <MagicBall
                      isSphere
                      color={colors[index]}
                      text={category.smallTitle}
                      roughness={0.4}
                      visible={activeShapeIndex === index}
                    />
                  </div>
                </div>
              ))}
            </>
          ) : null}
          <div className={styles.spacing} />
        </div>

        <div ref={rightContainerRef} className={styles.rightContainer}>
          {containt.map((category, index) => (
            <div
              ref={(el) => {
                categoriesRef.current[index] = el;
              }}
              key={category.bigTitle}
              className={styles.category}
            >
              {isMobile ? (
                <div
                  ref={(el) => {
                    shapesRef.current[index] = el;
                  }}
                  className={styles.shape}
                >
                  <MagicBall isSphere color={colors[index]} text={category.smallTitle} roughness={0.5} />
                </div>
              ) : null}

              <div className={styles.innerContainer}>
                <AppearTitle>
                  <h6 className="h6">{category.bigTitle}</h6>
                </AppearTitle>
                {isMobile ? (
                  <AppearTitle>
                    {category.descMobile.map((descMobile, idx) => (
                      <Fragment key={`services-descMobile-${idx}`}>{descMobile}</Fragment>
                    ))}
                  </AppearTitle>
                ) : null}

                {!isMobile ? (
                  <AppearTitle>
                    {category.desc.map((desc, idx) => (
                      <Fragment key={`services-desc-${idx}`}>{desc}</Fragment>
                    ))}
                  </AppearTitle>
                ) : null}
                <div className={styles.options}>
                  {category.options.map((option, optionIndex) => (
                    <div
                      onMouseEnter={() => handleMouseEnter(index, optionIndex, option)}
                      onMouseLeave={() => handleMouseLeave(index, optionIndex, option)}
                      key={option.title}
                      className={styles.option}
                    >
                      <Arrow className={styles.arrow} />
                      <div className="p-l">
                        <AppearTitle index={index} optionIndex={optionIndex} ref={optionTitlesRef}>
                          <div>{option.title}</div>
                        </AppearTitle>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}, areEqual);

export default Other;