import AppearTitle from '@src/components/animationComponents/appearTitle/Index';
import ButtonLink from '@src/components/animationComponents/buttonLink/Index';
import Image from 'next/image';
import clsx from 'clsx';
import { gsap } from 'gsap';
import styles from '@src/pages/components/about/styles/about.module.scss';
import useIsMobile from '@src/hooks/useIsMobile';
import { useIsomorphicLayoutEffect } from '@src/hooks/useIsomorphicLayoutEffect';
import { useRef } from 'react';

function About() {
  const isMobile = useIsMobile();
  const rootRef = useRef();
  const animatedImageRef = useRef();

  const setupScrollAnimation = () => {
    const ctx = gsap.context(() => {
      gsap.set(animatedImageRef.current, { top: !isMobile ? '-20vw' : '0' });
      if (!isMobile) {
        gsap.to(animatedImageRef.current, {
          top: '20vw',
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            scroller: document?.querySelector('main'),
            invalidateOnRefresh: true,
          },
        });
      }
    });

    return ctx;
  };

  useIsomorphicLayoutEffect(() => {
    const ctx = setupScrollAnimation();
    return () => ctx.kill();
  }, [isMobile]);

  const renderImageContainer = () => (
    <div className={styles.imageContainer}>
      <Image priority src="/giats/JezahelRevelo.webp" sizes="100%" fill alt="Jezahel Revelo" />
    </div>
  );

  return (
    <section ref={rootRef} className={styles.root}>
      <div className={clsx(styles.nameContainer, 'layout-block-inner')}>
        <div
          id="bulb-anchor-slot"
          aria-hidden="true"
          style={{ height: 'clamp(140px, 14vw, 220px)', width: 'clamp(150px, 15vw, 240px)' }}
        />
        <AppearTitle>
          <h1 className={clsx('h1', 'medium')}>Hola, mi nombre es </h1>
          <h1 className={clsx('h1', 'medium')}>Jezahel Revelo</h1>
        </AppearTitle>
      </div>

      <div className={clsx(styles.container, 'layout-grid-inner')}>
        {isMobile ? renderImageContainer() : null}
        <div className={clsx(styles.descWrapper)} ref={animatedImageRef}>
          <AppearTitle>
            <div className="p-l">“Soy estudiante de Desarrollo de Software,</div>
            <div className="p-l">con una visión centrada en comprender a las personas,</div>
            <div className="p-l">interpretar sus necesidades</div>
            <div className="p-l">y dar forma a experiencias digitales que conecten con ellas.”</div>
          </AppearTitle>
        </div>
        {!isMobile ? renderImageContainer() : null}
        <div className={clsx(styles.descWrapperBottom)}>
          {!isMobile ? (
            <AppearTitle key="desktop-descWrapperBottom">
              <h6 className="h6">Tengo claro que desarrollar va más allá de escribir código: diseño la experiencia y la inteligencia que hay detrás de ella,</h6>
              <h6 className="h6">conectando la intención humana, el comportamiento de cada producto</h6>
              <h6 className="h6">y los sistemas que lo hacen funcionar.</h6>
            </AppearTitle>
          ) : (
            <AppearTitle key="mobile-descWrapperBottom">
              <h6 className="h6">Tengo claro que desarrollar va más allá de escribir código: diseño la experiencia y la inteligencia que hay detrás de ella,</h6>
              <h6 className="h6">conectando la intención humana, el comportamiento de cada producto</h6>
              <h6 className="h6">y los sistemas que lo hacen funcionar.</h6>
            </AppearTitle>
          )}
          <div className={clsx(styles.buttonContainer)}>
            <ButtonLink href="/about" label="ACERCA DE MÍ" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
