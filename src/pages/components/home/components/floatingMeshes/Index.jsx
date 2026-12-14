import * as THREE from 'three';
import { useMemo } from 'react';
import { Environment, PerspectiveCamera, View } from '@react-three/drei';

import FloatRigidBody from '@src/pages/components/home/components/floatingMeshes/FloatRigidBody';
import { Physics } from '@react-three/rapier';
import useIsMobile from '@src/hooks/useIsMobile';

function PrismLinesBackdrop() {
  const texture = useMemo(() => {
    const width = 2048;
    const height = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // 1. Fondo negro profundo intacto
    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, width, height);

    // 2. Textura de grano sutil sobre el negro (como el fondo actual)
    const imgData = ctx.getImageData(0, 0, width, height);
    const { data } = imgData;
    for (let i = 0; i < data.length; i += 4) {
      const grain = (Math.random() - 0.5) * 14;
      data[i] = Math.max(0, Math.min(255, data[i] + grain));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + grain));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + grain));
    }
    ctx.putImageData(imgData, 0, 0);

    // 3. Función para dibujar cada línea/mancha prismática diagonal con dispersión RGB
    const drawPrismStreak = ({ x, y, length, thickness, angleDeg, intensity = 1, blur = 12 }) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((angleDeg * Math.PI) / 180);
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = `blur(${blur}px)`;

      // Desvanecimiento longitudinal (extremos suaves en punta)
      const longGrad = ctx.createLinearGradient(0, -length / 2, 0, length / 2);
      longGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
      longGrad.addColorStop(0.18, `rgba(255, 45, 10, ${0.85 * intensity})`);
      longGrad.addColorStop(0.34, `rgba(255, 165, 15, ${0.95 * intensity})`);
      longGrad.addColorStop(0.48, `rgba(40, 235, 110, ${0.85 * intensity})`);
      longGrad.addColorStop(0.65, `rgba(0, 195, 255, ${0.95 * intensity})`);
      longGrad.addColorStop(0.82, `rgba(25, 70, 255, ${0.9 * intensity})`);
      longGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

      // Perfil transversal estrecho para dar efecto de haz lineal afilado
      ctx.fillStyle = longGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, thickness, length / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Núcleo brillante sutil en el centro del prisma
      const coreGrad = ctx.createLinearGradient(0, -length * 0.35, 0, length * 0.35);
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      coreGrad.addColorStop(0.45, `rgba(255, 230, 180, ${0.35 * intensity})`);
      coreGrad.addColorStop(0.6, `rgba(140, 235, 255, ${0.35 * intensity})`);
      coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, thickness * 0.35, length * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    // 4. Distribución orgánica de líneas prismáticas de distintos tamaños (ángulo ~36°)
    const streaks = [
      // Trazo largo principal izquierdo (naranja -> verde -> cian)
      { x: 260, y: 340, length: 620, thickness: 14, angleDeg: 35, intensity: 0.95, blur: 10 },
      // Estela tenue paralela junto al trazo izquierdo
      { x: 330, y: 260, length: 340, thickness: 9, angleDeg: 35, intensity: 0.25, blur: 16 },

      // Destellos cortos escalonados en la zona centro-izquierda
      { x: 640, y: 640, length: 190, thickness: 7, angleDeg: 36, intensity: 0.45, blur: 9 },
      { x: 690, y: 780, length: 140, thickness: 6, angleDeg: 36, intensity: 0.38, blur: 8 },
      { x: 620, y: 890, length: 110, thickness: 6, angleDeg: 36, intensity: 0.32, blur: 8 },
      { x: 520, y: 860, length: 260, thickness: 16, angleDeg: 36, intensity: 0.22, blur: 20 },

      // Destello medio afilado en el centro
      { x: 1060, y: 580, length: 230, thickness: 7, angleDeg: 36, intensity: 0.68, blur: 8 },
      { x: 1010, y: 340, length: 280, thickness: 8, angleDeg: 36, intensity: 0.22, blur: 14 },

      // Grupo superior derecho (uno medio intenso + uno largo fino hacia la esquina)
      { x: 1360, y: 240, length: 360, thickness: 11, angleDeg: 36, intensity: 0.78, blur: 10 },
      { x: 1760, y: 210, length: 560, thickness: 11, angleDeg: 36, intensity: 0.85, blur: 10 },

      // Trazo largo intenso inferior derecho (rojo/naranja -> verde -> azul eléctrico)
      { x: 1480, y: 760, length: 540, thickness: 13, angleDeg: 36, intensity: 0.95, blur: 10 },
      { x: 1240, y: 920, length: 130, thickness: 5, angleDeg: 36, intensity: 0.28, blur: 8 },
    ];

    streaks.forEach(drawPrismStreak);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <mesh position={[0, 0, -20]} receiveShadow={false}>
      <planeGeometry args={[56, 32]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export default function Index() {
  const isMobile = useIsMobile();

  return (
    <View style={{ position: 'relative', display: 'block', backgroundColor: 'transparent', borderRadius: '1.3888888889vw', height: '100%', width: '100%' }}>
      <PerspectiveCamera makeDefault position={[0, 0, 20]} fov={20} />
      <PrismLinesBackdrop />
      <Physics interpolate timeStep={1 / 60} gravity={[0, 0, 0]}>
        <FloatRigidBody transparentCount={isMobile ? 3 : 5} totalCount={isMobile ? 12 : 18} />
      </Physics>
      <Environment files="/other/studio_small_09_1k.hdr" blur={1} />
    </View>
  );
}