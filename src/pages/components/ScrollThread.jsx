import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import useIsMobile from '@src/hooks/useIsMobile';
import { useIsomorphicLayoutEffect } from '@src/hooks/useIsomorphicLayoutEffect';

export default function ScrollThread({ children }) {
    const isMobile = useIsMobile();
    const wrapperRef = useRef(null);
    const pathRef = useRef(null);
    const [svgData, setSvgData] = useState({
        width: 0,
        height: 0,
        d: '',
        topX: 0,
        topY: 0,
        nodeX: 0,
        nodeY: 0,
    });

    const calculatePath = useCallback(() => {
        const wrapper = wrapperRef.current;
        const bulbSlot = document.getElementById('bulb-anchor-slot');
        const targetDot = document.getElementById('capacidades-top-node');
        if (!wrapper || !bulbSlot || !targetDot || isMobile) return;

        const wrapperRect = wrapper.getBoundingClientRect();
        const slotRect = bulbSlot.getBoundingClientRect();
        const dotRect = targetDot.getBoundingClientRect();

        const width = wrapperRect.width;
        const height = wrapperRect.height;

        // Centro y escala del espacio reservado sobre "Hola, mi nombre es Jezahel Revelo!"
        const bx = slotRect.left - wrapperRect.left + slotRect.width * 0.45;
        const by = slotRect.top - wrapperRect.top + 10;
        const s = Math.min(slotRect.width, slotRect.height) / 180;

        // 1. Punto de origen: coronilla superior central del foco
        const topX = bx + 2 * s;
        const topY = by - 36 * s;

        // 2. Coordenadas del doble círculo en la base del foco
        const nodeX = bx + 42 * s;
        const nodeY = by + 165 * s;

        // 3. Punto de destino: nodo superior de la circunferencia en Capacidades
        const endX = dotRect.left - wrapperRect.left + dotRect.width / 2;
        const endY = dotRect.top - wrapperRect.top + dotRect.height / 2;

        // Puntos de control para el descenso suave hacia la Vista 3
        const midY = nodeY + (endY - nodeY) * 0.5;
        const entryY = endY - 120;

        // TRAZO ÚNICO Y CONTINUO (sin saltos M intermedios) siguiendo el recorrido de tu cursor:
        const d = [
            // A. Nace en la coronilla superior y baja al filamento interno
            `M ${topX} ${topY}`,
            `L ${bx + 8 * s} ${by + 102 * s}`,
            // B. Curva en U del filamento y subida por el bulbo derecho
            `C ${bx + 8 * s} ${by + 114 * s}, ${bx + 26 * s} ${by + 114 * s}, ${bx + 26 * s} ${by + 102 * s}`,
            `L ${bx + 26 * s} ${by + 94 * s}`,
            `C ${bx + 26 * s} ${by + 80 * s}, ${bx + 84 * s} ${by + 66 * s}, ${bx + 84 * s} ${by + 28 * s}`,
            // C. Rodea el domo superior hacia la izquierda (sentido antihorario)
            `C ${bx + 84 * s} ${by - 18 * s}, ${bx + 40 * s} ${by - 36 * s}, ${topX} ${topY}`,
            `C ${bx - 38 * s} ${by - 36 * s}, ${bx - 82 * s} ${by - 18 * s}, ${bx - 82 * s} ${by + 28 * s}`,
            // D. Baja por la curva izquierda del foco y cuello izquierdo
            `C ${bx - 82 * s} ${by + 68 * s}, ${bx - 24 * s} ${by + 84 * s}, ${bx - 24 * s} ${by + 98 * s}`,
            `L ${bx - 24 * s} ${by + 128 * s}`,
            `C ${bx - 24 * s} ${by + 140 * s}, ${bx - 16 * s} ${by + 142 * s}, ${bx - 6 * s} ${by + 142 * s}`,
            // E. Rizo inferior que entra exactamente al doble círculo
            `L ${bx + 42 * s} ${by + 142 * s}`,
            `C ${bx + 72 * s} ${by + 142 * s}, ${bx + 72 * s} ${by + 165 * s}, ${nodeX} ${nodeY}`,
            // F. Sale desde el doble círculo hacia abajo hasta conectar con Capacidades
            `C ${bx + 12 * s} ${nodeY}, ${bx - 18 * s} ${nodeY + 45}, ${bx - 14 * s} ${nodeY + 110}`,
            `C ${bx - 8 * s} ${nodeY + 210}, ${width * 0.16} ${midY - 80}, ${width * 0.16} ${midY}`,
            `C ${width * 0.16} ${midY + 140}, ${endX - 180} ${entryY}, ${endX} ${endY}`,
        ].join(' ');

        setSvgData({ width, height, d, topX, topY, nodeX, nodeY });
    }, [isMobile]);

    useEffect(() => {
        calculatePath();
        const timer = setTimeout(calculatePath, 450);
        window.addEventListener('resize', calculatePath);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', calculatePath);
        };
    }, [calculatePath]);

    useIsomorphicLayoutEffect(() => {
        if (isMobile || !svgData.d || !pathRef.current) return undefined;

        const ctx = gsap.context(() => {
            const path = pathRef.current;
            const totalLength = path.getTotalLength();

            gsap.set(path, {
                strokeDasharray: totalLength,
                strokeDashoffset: totalLength,
            });

            gsap.to(path, {
                strokeDashoffset: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: wrapperRef.current,
                    start: 'top 75%',
                    end: () => `+=${svgData.height * 0.62}`,
                    scrub: 0.7,
                    scroller: document?.querySelector('main'),
                    invalidateOnRefresh: true,
                },
            });
        }, wrapperRef);

        return () => ctx.kill();
    }, [isMobile, svgData.d, svgData.height]);

    return (
        <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
            {!isMobile && svgData.d && (
                <svg
                    width={svgData.width}
                    height={svgData.height}
                    viewBox={`0 0 ${svgData.width} ${svgData.height}`}
                    fill="none"
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        pointerEvents: 'none',
                        zIndex: 2,
                        overflow: 'visible',
                    }}
                >
                    {/* Guía tenue de todo el recorrido */}
                    <path d={svgData.d} stroke="rgba(26, 26, 26, 0.1)" strokeWidth="1.5" />

                    {/* Hilo negro continuo animado por el scroll */}
                    <path
                        ref={pathRef}
                        d={svgData.d}
                        stroke="#1A1A1A"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Punto de nacimiento arriba en el domo del foco */}
                    <circle cx={svgData.topX} cy={svgData.topY} r="3.5" fill="#1A1A1A" />

                    {/* Nodo doble en la base del foco desde donde continúa hacia abajo */}
                    <circle cx={svgData.nodeX} cy={svgData.nodeY} r="9" stroke="#1A1A1A" strokeWidth="1.8" />
                    <circle cx={svgData.nodeX} cy={svgData.nodeY} r="3.5" fill="#1A1A1A" />
                </svg>
            )}
            {children}
        </div>
    );
}