/* eslint-disable */

import * as THREE from 'three';

import { Environment, Sphere, Text, View, useTexture } from '@react-three/drei';
import { createPortal, extend, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';

import PropTypes from 'prop-types';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

extend({ RoundedBoxGeometry });

const DEFAULT_ITERATIONS = 48;
const DEFAULT_SMOOTHING = 0.02;
const DEFAULT_RAY_DIR_POS = { x: 0, y: 0, z: 1 };
const DEFAULT_RAY_ORIG_POS = { x: 0, y: 0, z: 0 };

const RETRO_PALETTES = {
  // 1ra esfera: Rojo, naranja, amarillo y blanco luminoso
  '#8A2BE2': {
    c1: '#ff1a24',
    c2: '#ff6a00',
    c3: '#ffd500',
    highlight: '#ffffff',
    halo: '#ff2e00',
    deep: '#8f0016',
  },
  // 2da esfera: Violeta, azul eléctrico, cian y blanco luminoso
  '#FFFF00': {
    c1: '#6d28d9',
    c2: '#2563eb',
    c3: '#00f5d4',
    highlight: '#ffffff',
    halo: '#00bbf9',
    deep: '#240046',
  },
  // 3ra esfera: Esmeralda, turquesa, lima y blanco luminoso
  '#DC143C': {
    c1: '#00b862',
    c2: '#00e5ff',
    c3: '#c6ff00',
    highlight: '#ffffff',
    halo: '#00bfa5',
    deep: '#004d40',
  },
};

function getPalette(color) {
  const key = String(color || '').toUpperCase();
  return RETRO_PALETTES[key] || RETRO_PALETTES['#8A2BE2'];
}

function useRetroSphereTextTexture(text, color, isSphere) {
  const palette = getPalette(color);

  const texture = useMemo(() => {
    if (typeof document === 'undefined' || !isSphere) return null;

    const size = 1024;
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = size;
    rawCanvas.height = size;
    const ctx = rawCanvas.getContext('2d');

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, size, size);

    const rawWord = String(text || '')
      .replace(/&.*/, '')
      .trim()
      .toUpperCase();
    const label = rawWord || 'BACKEND';

    const baseFontSize = label.length >= 9 ? 122 : label.length >= 7 ? 145 : 175;
    const fontFamily = `'Arial Rounded MT Bold', 'Nunito', 'Rubik', 'Fredoka', system-ui, -apple-system, sans-serif`;

    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.scale(0.82, 1.45);
    ctx.font = `900 ${baseFontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Ecos laterales curvos tipo onda óptica
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = palette.halo;
    ctx.lineWidth = 22;
    ctx.strokeText(label, -38, 0);
    ctx.strokeText(label, 38, 0);
    ctx.restore();

    // 2. Halation difuso exterior con color de contraste de la esfera
    ctx.save();
    ctx.shadowColor = palette.halo;
    ctx.shadowBlur = 55;
    ctx.strokeStyle = palette.halo;
    ctx.lineWidth = 34;
    ctx.strokeText(label, 0, 0);
    ctx.restore();

    // 3. Resplandor luminoso intermedio
    ctx.save();
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 24;
    ctx.strokeStyle = palette.c3;
    ctx.lineWidth = 14;
    ctx.strokeText(label, 0, 0);
    ctx.restore();

    // 4. Núcleo tipográfico blanco luminoso y redondeado
    ctx.save();
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeText(label, 0, 0);
    ctx.fillText(label, 0, 0);
    ctx.restore();

    ctx.restore();

    // 5. Distorsión óptica esférica (Fisheye / Barrel Warp) + grano analógico
    const warpedCanvas = document.createElement('canvas');
    warpedCanvas.width = size;
    warpedCanvas.height = size;
    const wCtx = warpedCanvas.getContext('2d');

    const srcData = ctx.getImageData(0, 0, size, size);
    const dstData = wCtx.createImageData(size, size);
    const src = srcData.data;
    const dst = dstData.data;
    const half = size * 0.5;

    for (let y = 0; y < size; y++) {
      const ny = (y - half) / half;
      for (let x = 0; x < size; x++) {
        const nx = (x - half) / half;
        const r2 = nx * nx + ny * ny;

        const factor = 1.0 - 0.34 * Math.min(r2, 1.35);
        const sx = Math.round(nx * factor * half + half);
        const sy = Math.round(ny * factor * half + half);

        const dstIdx = (y * size + x) * 4;
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const srcIdx = (sy * size + sx) * 4;
          const grain = (Math.random() - 0.5) * 26;
          dst[dstIdx] = Math.min(255, Math.max(0, src[srcIdx] + grain));
          dst[dstIdx + 1] = Math.min(255, Math.max(0, src[srcIdx + 1] + grain));
          dst[dstIdx + 2] = Math.min(255, Math.max(0, src[srcIdx + 2] + grain));
          dst[dstIdx + 3] = 255;
        } else {
          dst[dstIdx + 3] = 255;
        }
      }
    }
    wCtx.putImageData(dstData, 0, 0);

    const tex = new THREE.CanvasTexture(warpedCanvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [text, isSphere, palette.halo, palette.c3]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function useRenderTargetTexture(isSphere) {
  const camera = useRef();
  const mesh = useRef();

  const [scene, target] = useMemo(() => {
    if (typeof window !== 'undefined' && !isSphere) {
      const scene = new THREE.Scene();
      const target = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight);
      return [scene, target];
    }
    return [null, null];
  }, [isSphere]);

  useFrame(({ clock, gl }) => {
    const time = clock.getElapsedTime();
    if (mesh.current) {
      if (isSphere) {
        mesh.current.rotation.y = Math.sin(time * 0.85) * 0.14;
        mesh.current.rotation.x = Math.cos(time * 0.65) * 0.08;
        mesh.current.rotation.z = Math.sin(time * 0.5) * 0.03;
      } else if (camera.current && target) {
        mesh.current.rotation.y = time;
        gl.setRenderTarget(target);
        gl.render(scene, camera.current);
        gl.setRenderTarget(null);
      }
    }
  });

  return { camera, mesh, scene, texture: target?.texture };
}

export default function MagicBall({ roughness, color, isSphere, text, visible = true }) {
  return (
    <View visible={visible}>
      <Marble roughness={roughness} color={color} isSphere={isSphere} text={text} />
      <Environment files={isSphere ? '/other/warehouse.hdr' : '/other/studio_small_09_1k.hdr'} blur={1} />
    </View>
  );
}

function Marble({ roughness, color, isSphere, text }) {
  const { camera, mesh, scene, texture: cubeTexture } = useRenderTargetTexture(isSphere);
  const sphereTextTexture = useRetroSphereTextTexture(text, color, isSphere);
  const activeTexture = isSphere ? sphereTextTexture : cubeTexture;

  return (
    <>
      {!isSphere && <perspectiveCamera aspect={1} far={20} fov={75} near={1} position={[0, 0, 5]} ref={camera} />}
      {isSphere ? (
        <Sphere args={[1.85, 64, 64]} ref={mesh}>
          <MagicMarbleMaterial isSphere={isSphere} texture={activeTexture} color={color} roughness={roughness} />
        </Sphere>
      ) : (
        <mesh ref={mesh}>
          <roundedBoxGeometry attach="geometry" args={[2.7, 2.7, 2.7, 7, 0.2]} />
          <MagicMarbleMaterial isSphere={isSphere} texture={activeTexture} color={color} roughness={roughness} />
        </mesh>
      )}
      {!isSphere &&
        scene &&
        createPortal(
          <Text scale={[0.7, 1.5, 1]} fontSize={0.8}>
            {text}
          </Text>,
          scene,
        )}
    </>
  );
}

MagicBall.propTypes = {
  roughness: PropTypes.number.isRequired,
  color: PropTypes.string.isRequired,
  isSphere: PropTypes.bool.isRequired,
  text: PropTypes.string.isRequired,
  visible: PropTypes.bool,
};

const sNoiseFuncs = `
vec3 mod289(vec3 x) {
   return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec2 mod289(vec2 x) {
   return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec3 permute(vec3 x) {
   return mod289(((x*34.0)+1.0)*x);
}

#define noiseFactor 0.2

float snoise(vec2 v) {
 const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
 vec2 i  = floor(v + dot(v, C.yy));
 vec2 x0 = v - i + dot(i, C.xx);

 vec2 i1;
 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
 vec4 x12 = x0.xyxy + C.xxzz;
 x12.xy -= i1;

 i = mod289(i);
 vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));

 vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
 m = m*m;
 m = m*m;

 vec3 x = 2.0 * fract(p * C.www) - 1.0;
 vec3 h = abs(x) - 0.5;
 vec3 ox = floor(x + 0.5);
 vec3 a0 = x - ox;

 m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);

 vec3 g;
 g.x  = a0.x  * x0.x  + h.x  * x0.y;
 g.yz = a0.yz * x12.xz + h.yz * x12.yw;
 return noiseFactor * dot(m, g);
}

float analogGrain(vec2 uv, float t) {
  return fract(sin(dot(uv + fract(t * 0.13), vec2(12.9898, 78.233))) * 43758.5453);
}`;

function MagicMarbleMaterial({ roughness, color, texture, isSphere }) {
  const palette = getPalette(color);
  const iterations = DEFAULT_ITERATIONS;
  const smoothing = DEFAULT_SMOOTHING;
  const rayDirPos = DEFAULT_RAY_DIR_POS;
  const rayOrigPos = DEFAULT_RAY_ORIG_POS;

  THREE.Cache.enabled = true;
  const [baseTexture1, baseTexture2, heightVolumeTexture1] = useTexture([
    '/other/noise1.png',
    '/other/peakpx.jpg',
    '/other/noise2.png',
  ]);

  const configureTexture = (tex) => {
    tex.minFilter = THREE.NearestFilter;
    tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
  };

  configureTexture(baseTexture1);
  configureTexture(baseTexture2);
  configureTexture(heightVolumeTexture1);

  const baseMap = baseTexture2;
  const heightVolumeMap = isSphere ? baseTexture1 : heightVolumeTexture1;

  const [uniforms] = useState(() => ({
    time: { value: 0 },
    volumeColor: { value: new THREE.Color(color) },
    uColor1: { value: new THREE.Color(palette.c1) },
    uColor2: { value: new THREE.Color(palette.c2) },
    uColor3: { value: new THREE.Color(palette.c3) },
    uHighlight: { value: new THREE.Color(palette.highlight) },
    uHalo: { value: new THREE.Color(palette.halo) },
    uIsSphere: { value: isSphere },
    baseMap: { value: baseMap },
    heightVolumeMap: { value: heightVolumeMap },
    iterations: { value: iterations },
    smoothing: { value: smoothing },
    rayDirPos: { value: rayDirPos },
    rayOrigPos: { value: rayOrigPos },
    uRepeats: { value: { x: 1, y: 1 } },
    uTextSpeed: { value: 0.3 },
    uHasTexture: { value: !!texture },
    uTexture: { value: texture },
    uUseTextAnimation: { value: !isSphere },
  }));

  useEffect(() => {
    uniforms.uTexture.value = texture;
    uniforms.uHasTexture.value = !!texture;
    uniforms.uColor1.value.set(palette.c1);
    uniforms.uColor2.value.set(palette.c2);
    uniforms.uColor3.value.set(palette.c3);
    uniforms.uHighlight.value.set(palette.highlight);
    uniforms.uHalo.value.set(palette.halo);
  }, [texture, palette, uniforms]);

  useFrame(({ clock }) => {
    uniforms.time.value = 1 + clock.elapsedTime * 0.05;
  });

  const onBeforeCompile = (shader) => {
    shader.uniforms = { ...shader.uniforms, ...uniforms };

    shader.vertexShader = /* glsl */ `
      varying vec3 v_pos;
      varying vec3 v_dir;
      varying vec2 vUv;
      varying vec3 vObjNormal;

    ${shader.vertexShader}`;

    shader.vertexShader = shader.vertexShader.replace(
      /void main\(\) {/,
      (match) =>
        `${match}
        vUv = uv;
        vNormal = normal;
        vObjNormal = normalize(normal);

        vec3 newPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
        `,
    );

    shader.fragmentShader = /* glsl */ `
      #define FLIP vec2(1., -1.)

      uniform vec3 volumeColor;
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform vec3 uColor3;
      uniform vec3 uHighlight;
      uniform vec3 uHalo;
      uniform bool uIsSphere;
      uniform sampler2D baseMap;
      uniform sampler2D heightVolumeMap;
      uniform int iterations;
      uniform float smoothing;
      uniform float time;
      uniform vec3 rayDirPos;
      uniform vec3 rayOrigPos;

      uniform bool uHasTexture;
      uniform vec2 uRepeats;
      uniform sampler2D uTexture;
      uniform float uTextSpeed;
      uniform float uTime;
      uniform bool uUseTextAnimation;

      varying vec3 v_pos;
      varying vec3 v_dir;
      varying vec2 vUv;
      varying vec3 vObjNormal;

    ${shader.fragmentShader}`;

    shader.fragmentShader = shader.fragmentShader.replace(
      /void main\(\) {/,
      (match) =>
        `${sNoiseFuncs}

      vec3 raymarching_sphere(vec3 rayOrigin, vec3 rayDir) {
        float perIteration = 1.0 / float(iterations);
        vec3 deltaRay = rayDir * perIteration;
        vec3 p = rayOrigin;
        float totalVolume = 0.0;
        vec2 uv2 = vUv;

        for (int i = 0; i < iterations; ++i) {
            vec2 uv = uv2;
            float s = snoise(vec2(uv.x * 1.0 + time * 10.0, uv.y * 1.3 + time * 10.0));
            uv *= 1.0 + s * 100.0;
            float heightMapVal = texture(heightVolumeMap, uv).r;
            float cutoff = 1.0 - float(i) * perIteration;
            float slice = smoothstep(cutoff, cutoff + smoothing, heightMapVal);
            totalVolume += slice * perIteration;
            p += deltaRay;

            if (totalVolume >= 1.0) {
                break;
            }
        }

        float s2 = snoise(vec2(uv2.x * 1.0 - time * 10.0, uv2.y * 1.3 - time * 10.0));
        uv2 *= 1.0 + s2 * 100.0;

        return mix(texture(baseMap, uv2).rgb, volumeColor.rgb, totalVolume);
      }
      ${match}`,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      /vec4 diffuseColor.*;/,
      `
      vec4 diffuseColor;
      if (uIsSphere) {
        float n1 = snoise(vObjNormal.xy * 1.8 + vec2(time * 3.5, -time * 2.5)) * 2.2;
        float n2 = snoise(vObjNormal.yz * 2.4 - vec2(time * 2.0, time * 3.0)) * 2.0;

        float gradA = clamp(vObjNormal.x * 0.5 + 0.5 + n1 * 0.25, 0.0, 1.0);
        float gradB = clamp(vObjNormal.y * 0.5 + 0.5 + n2 * 0.25, 0.0, 1.0);
        float rimGlow = pow(clamp(1.0 - abs(vObjNormal.z), 0.0, 1.0), 2.2);

        vec3 baseGrad = mix(uColor1, uColor2, gradA);
        baseGrad = mix(baseGrad, uColor3, gradB * 0.78);
        float specSpot = smoothstep(0.15, 0.95, vObjNormal.x * 0.55 + vObjNormal.y * 0.65 + 0.35);
        baseGrad = mix(baseGrad, uHighlight, specSpot * 0.55);
        baseGrad += uColor3 * rimGlow * 0.28;

        vec2 centered = vObjNormal.xy * 0.5 + 0.5;
        vec2 warpOffset = vec2(n1, n2) * 0.012;
        vec2 textUv = clamp(centered + warpOffset, 0.0, 1.0);
        float frontMask = smoothstep(-0.08, 0.32, vObjNormal.z);

        vec3 texSample = texture2D(uTexture, textUv).rgb * frontMask;
        float coreWhite = smoothstep(0.62, 0.92, texSample.g);
        float haloIntensity = smoothstep(0.08, 0.68, max(texSample.r, max(texSample.g, texSample.b)));

        vec3 fusedColor = mix(baseGrad, uHalo * 1.25, haloIntensity * 0.72);
        fusedColor = mix(fusedColor, vec3(1.0, 0.99, 0.96), coreWhite * 0.95);
        fusedColor += texSample * 0.32;

        float grain1 = analogGrain(vUv * 420.0, time * 18.0);
        float grain2 = analogGrain(vUv * 190.0 + 0.37, -time * 12.0);
        float filmGrain = ((grain1 + grain2) * 0.5 - 0.5) * 0.16;

        diffuseColor = vec4(clamp(fusedColor + filmGrain, 0.0, 1.0), 1.0);
      } else {
        vec2 repeat = vec2(uRepeats.x, uRepeats.y);
        float animationSpeed = uUseTextAnimation ? uTime * uTextSpeed * 0.5 : 0.0;
        vec2 uv = fract(animationSpeed + vUv * repeat);
        vec3 textureColor = texture2D(uTexture, uv).rgb;

        vec3 rayDir = normalize(v_dir) + rayDirPos;
        vec3 rayOrigin = v_pos + rayOrigPos;
        vec3 rgb = raymarching_sphere(rayOrigin, rayDir);
        vec4 sphereColor = vec4(rgb, 1.0);
        vec4 textColor = vec4(0.0, 0.0, 0.0, 1.0);
        diffuseColor = mix(sphereColor, textColor, step(0.5, textureColor.r));
      }
      `,
    );
  };

  return (
    <meshStandardMaterial
      roughness={isSphere ? Math.min(roughness + 0.18, 0.85) : roughness}
      metalness={0.05}
      onBeforeCompile={onBeforeCompile}
      customProgramCacheKey={() => `${isSphere ? 'retro-sphere-v1' : 'cube-v1'}-${color}`}
    />
  );
}