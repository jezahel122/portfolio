import * as THREE from 'three';

/* eslint-disable no-plusplus */
/* eslint-disable @react-three/no-new-in-loop */
/* eslint-disable no-shadow */
import { useEffect, useMemo, useRef, useState } from 'react';

import { InstancedRigidBodies } from '@react-three/rapier';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { easing } from 'maath';
import { useFrame } from '@react-three/fiber';
import useIsMobile from '@src/hooks/useIsMobile';

const accents = ['#8A2BE2', '#FF1493', '#FFFF00', '#DC143C'];

const r = THREE.MathUtils.randFloatSpread;

// Crea la malla 3D de pieza de rompecabezas con pestañas, encastres y bisel suave
function createPuzzleGeometry() {
  const s = 0.62; // Semi-ancho base de la pieza
  const neck = 0.14; // Ancho del cuello de la pestaña
  const tabDepth = 0.24; // Profundidad de pestaña/encastre
  const knobR = 0.18; // Radio de la cabeza redondeada

  const shape = new THREE.Shape();
  shape.moveTo(-s, -s);

  // Borde inferior: encastre hacia adentro (blank)
  shape.lineTo(-neck, -s);
  shape.bezierCurveTo(-neck * 0.7, -s + tabDepth * 0.35, -knobR, -s + tabDepth * 0.35, -knobR, -s + tabDepth * 0.75);
  shape.bezierCurveTo(-knobR, -s + tabDepth * 1.25, knobR, -s + tabDepth * 1.25, knobR, -s + tabDepth * 0.75);
  shape.bezierCurveTo(knobR, -s + tabDepth * 0.35, neck * 0.7, -s + tabDepth * 0.35, neck, -s);
  shape.lineTo(s, -s);

  // Borde derecho: pestaña hacia afuera (tab)
  shape.lineTo(s, -neck);
  shape.bezierCurveTo(s + tabDepth * 0.35, -neck * 0.7, s + tabDepth * 0.35, -knobR, s + tabDepth * 0.75, -knobR);
  shape.bezierCurveTo(s + tabDepth * 1.25, -knobR, s + tabDepth * 1.25, knobR, s + tabDepth * 0.75, knobR);
  shape.bezierCurveTo(s + tabDepth * 0.35, knobR, s + tabDepth * 0.35, neck * 0.7, s, neck);
  shape.lineTo(s, s);

  // Borde superior: pestaña hacia afuera (tab)
  shape.lineTo(neck, s);
  shape.bezierCurveTo(neck * 0.7, s + tabDepth * 0.35, knobR, s + tabDepth * 0.35, knobR, s + tabDepth * 0.75);
  shape.bezierCurveTo(knobR, s + tabDepth * 1.25, -knobR, s + tabDepth * 1.25, -knobR, s + tabDepth * 0.75);
  shape.bezierCurveTo(-knobR, s + tabDepth * 0.35, -neck * 0.7, s + tabDepth * 0.35, -neck, s);
  shape.lineTo(-s, s);

  // Borde izquierdo: encastre hacia adentro (blank)
  shape.lineTo(-s, neck);
  shape.bezierCurveTo(-s + tabDepth * 0.35, neck * 0.7, -s + tabDepth * 0.35, knobR, -s + tabDepth * 0.75, knobR);
  shape.bezierCurveTo(-s + tabDepth * 1.25, knobR, -s + tabDepth * 1.25, -knobR, -s + tabDepth * 0.75, -knobR);
  shape.bezierCurveTo(-s + tabDepth * 0.35, -knobR, -s + tabDepth * 0.35, -neck * 0.7, -s, -neck);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.07,
    bevelThickness: 0.08,
    curveSegments: 24,
  });

  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

export default function FloatRigidBody({ totalCount, transparentCount }) {
  const apiNormal = useRef(null);
  const apiTransparent = useRef(null);
  const sphereRef = useRef();
  const isMobile = useIsMobile();

  const [currentAccentIndex, setCurrentAccentIndex] = useState(0);

  const normalCount = totalCount - transparentCount;

  const { factors, xFactors, yFactors, zFactors, normalInstances, transparentInstances, colors, normalGeometry, transparentGeometry } = useMemo(() => {
    const factors = [];

    const xFactors = [];
    const yFactors = [];
    const zFactors = [];

    const normalInstances = [];
    const transparentInstances = [];
    const colors = new Float32Array(normalCount * 3);
    const color = new THREE.Color();
    apiNormal.current = [];
    apiTransparent.current = [];
    for (let i = 0; i < totalCount; i++) {
      const instance = {
        key: isMobile ? `mobileInstance_${i}` : `desktopInstance_${i}`,
        position: [r(isMobile ? 10 : 20), r(10), r(20)],
        scale: isMobile ? 0.8 : 1,
      };
      factors.push(THREE.MathUtils.randInt(20, 100));

      xFactors.push(THREE.MathUtils.randFloatSpread(isMobile ? 14 : 40));
      yFactors.push(THREE.MathUtils.randFloatSpread(10));
      zFactors.push(THREE.MathUtils.randFloatSpread(10));
      if (i < normalCount) {
        normalInstances.push(instance);
        if ((!isMobile && i < 7) || (isMobile && i < 4)) {
          colors.set(color.set('#1A1A1A').toArray(), i * 3);
        } else {
          colors.set(color.set(accents[0]).toArray(), i * 3);
        }
      } else {
        transparentInstances.push(instance);
      }
    }

    const normalGeometry = createPuzzleGeometry();
    normalGeometry.setAttribute('color', new THREE.InstancedBufferAttribute(colors, 3));
    const transparentGeometry = createPuzzleGeometry();

    return { factors, xFactors, yFactors, zFactors, normalInstances, transparentInstances, colors, normalGeometry, transparentGeometry };
  }, [isMobile, normalCount, totalCount]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAccentIndex((prevIndex) => (prevIndex + 1) % accents.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useFrame((state) => {
    if (apiNormal.current) {
      apiNormal.current.forEach((body, i) => {
        if (apiNormal.current && body) {
          const t = factors[i] + state.clock.elapsedTime * 0.25;

          const targetPosition = new THREE.Vector3(
            Math.cos(t) + Math.sin(t * 1) / 10 + xFactors[i] + Math.cos((t / 10) * factors[i]) + (Math.sin(t * 1) * factors[i]) / 10,
            Math.sin(t) + Math.cos(t * 2) / 10 + yFactors[i] + Math.sin((t / 10) * factors[i]) + (Math.cos(t * 2) * factors[i]) / 10,
            Math.sin(t) + Math.cos(t * 2) / 10 + zFactors[i] + Math.cos((t / 10) * factors[i]) + (Math.sin(t * 3) * factors[i]) / 4,
          );

          const apiTranslation = body.translation();
          const currentPosition = new THREE.Vector3(apiTranslation.x, apiTranslation.y, apiTranslation.z);

          const direction = new THREE.Vector3().subVectors(targetPosition, currentPosition);

          const forceMagnitude = 0.5;
          const force = direction.normalize().multiplyScalar(forceMagnitude);

          body.applyImpulse(force, true);
        }
      });

      const newColor = new THREE.Color(accents[currentAccentIndex]);
      for (let i = !isMobile ? 7 : 4; i < normalCount; i++) {
        const currentColor = new THREE.Color().fromArray(colors.slice(i * 3, (i + 1) * 3));
        easing.dampC(currentColor, newColor, 0.1, state.delta);
        colors.set(currentColor.toArray(), i * 3);
      }

      if (sphereRef.current && sphereRef.current.geometry.attributes.color) {
        sphereRef.current.geometry.attributes.color.needsUpdate = true;
      }
    }

    if (apiTransparent.current) {
      apiTransparent.current.forEach((body, i) => {
        if (apiTransparent.current && body) {
          const t = factors[normalCount + i] + state.clock.elapsedTime * 0.25;

          const targetPosition = new THREE.Vector3(
            Math.cos(t) + Math.sin(t * 1) / 10 + xFactors[normalCount + i] + Math.cos((t / 10) * factors[normalCount + i]) + (Math.sin(t * 1) * factors[normalCount + i]) / 10,
            Math.sin(t) + Math.cos(t * 2) / 10 + yFactors[normalCount + i] + Math.sin((t / 10) * factors[normalCount + i]) + (Math.cos(t * 2) * factors[normalCount + i]) / 10,
            Math.sin(t) + Math.cos(t * 2) / 10 + zFactors[normalCount + i] + Math.cos((t / 10) * factors[normalCount + i]) + (Math.sin(t * 3) * factors[normalCount + i]) / 4,
          );

          const apiTranslation = body.translation();
          const currentPosition = new THREE.Vector3(apiTranslation.x, apiTranslation.y, apiTranslation.z);

          const direction = new THREE.Vector3().subVectors(targetPosition, currentPosition);

          const forceMagnitude = 0.5;
          const force = direction.normalize().multiplyScalar(forceMagnitude);

          body.applyImpulse(force, true);
        }
      });
    }
  });

  return (
    <>
      <InstancedRigidBodies type="dynamic" ref={apiNormal} colliders="ball" instances={normalInstances} linearDamping={50} angularDamping={50} friction={0.1}>
        <instancedMesh dispose={null} ref={sphereRef} castShadow receiveShadow geometry={normalGeometry} args={[null, null, normalCount]}>
          <meshStandardMaterial vertexColors roughness={0.5} metalness={0.2} />
        </instancedMesh>
      </InstancedRigidBodies>
      <InstancedRigidBodies type="dynamic" ref={apiTransparent} colliders="ball" instances={transparentInstances} linearDamping={50} angularDamping={50} friction={0.1}>
        <instancedMesh dispose={null} castShadow receiveShadow geometry={transparentGeometry} args={[null, null, transparentCount]}>
          <MeshTransmissionMaterial
            samples={10}
            transmission={1.0}
            roughness={0}
            thickness={4}
            ior={1.5}
            chromaticAberration={0.06}
            anisotropy={0.2}
            distortion={0}
            displacementScale={0.3}
            temporalDistortion={0.5}
            clearcoat={1}
            attenuationDistance={0.5}
          />
        </instancedMesh>
      </InstancedRigidBodies>
    </>
  );
}