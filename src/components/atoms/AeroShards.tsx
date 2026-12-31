'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  BRAND,
  createStudioPMREMEnvironment,
  createBrandMaterials,
  createAeroShard,
  createGlassPolyhedron,
  createFloatingCrystal,
  createLiquidGeometry,
  createWireframeStructure,
  createGlassCube,
  createAbstractPyramid,
  createAmbientParticles,
  createInstancedFragments,
} from '@/components/3d/sceneBuilders';

export interface AeroShardsProps {
  backgroundColor?: string;
  shardColor?: string;
  accentColor?: string;
  placement?: 'full' | 'center';
  material?: string;
  detail?: string;
  effect?: string;
  flow?: string;
  rippleIntensity?: number;
  holdToGather?: boolean;
  scale?: number;
  spread?: number;
  depth?: number;
  speed?: number;
  spin?: number;
  interaction?: 'repel' | 'attract';
  density?: number;
  shardSize?: number;
  stretch?: number;
  turbulence?: number;
  glow?: number;
  edgeSoftness?: number;
  bloom?: number;
  grain?: number;
  chromaticAberration?: number;
  transitionDuration?: number;
  interactionRadius?: number;
  interactionStrength?: number;
  paused?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

interface ChapterPose {
  pos: [number, number, number];
  scale: number;
  rotSpeed: [number, number, number];
}

interface ChoreographedObject {
  object: THREE.Object3D;
  poses: Record<
    'hero' | 'projects' | 'team' | 'expertise' | 'about' | 'milestones' | 'footer',
    ChapterPose
  >;
  floatAmp: number;
  floatSpeed: number;
  phase: number;
  pointerPull: number;
  baseScale: number;
}

const CHAPTER_KEYS = [
  'hero',
  'projects',
  'team',
  'expertise',
  'about',
  'milestones',
  'footer',
] as const;

export default function AeroShards({
  speed = 0.85,
  spin = 0.8,
  density = 1.15,
  shardSize = 1.0,
  interaction = 'repel',
  interactionStrength = 0.6,
  paused = false,
  style,
  className,
}: AeroShardsProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    // WebGL availability guard
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) return;
    } catch {
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(BRAND.bg, 0.032);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, isMobile ? 16 : 13);

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('Three.js WebGLRenderer init error:', err);
      return;
    }

    // Procedural studio reflections (PMREM) — zero external HDR assets
    const envTarget = createStudioPMREMEnvironment(renderer);
    scene.environment = envTarget.texture;
    const materials = createBrandMaterials(envTarget.texture);

    // Sync subtle fog tint with active theme without recreating context
    const syncThemeFog = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(isLight ? 0xf8fafc : BRAND.bg);
        scene.fog.density = isLight ? 0.028 : 0.032;
      }
      materials.redGlass.opacity = isLight ? 0.56 : 0.72;
      materials.blueCrystal.opacity = isLight ? 0.62 : 0.78;
      materials.darkMetallic.metalness = isLight ? 0.72 : 0.92;
    };
    syncThemeFog();

    const themeObserver = new MutationObserver(syncThemeFog);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Cinematic three-point brand lighting
    const ambientLight = new THREE.AmbientLight(BRAND.white, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(BRAND.white, 1.8);
    keyLight.position.set(8, 12, 10);
    scene.add(keyLight);

    const redRimLight = new THREE.PointLight(BRAND.red, 14, 34, 1.6);
    redRimLight.position.set(-9, 3, 5);
    scene.add(redRimLight);

    const blueRimLight = new THREE.PointLight(BRAND.blue, 18, 38, 1.6);
    blueRimLight.position.set(9, -2, 5);
    scene.add(blueRimLight);

    const pointerLight = new THREE.PointLight(BRAND.white, 4.5, 18, 1.8);
    pointerLight.position.set(0, 0, 7);
    scene.add(pointerLight);

    // Art-directed hero sculptures (zero center-text clutter)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const s = shardSize;
    const redShardHero = createAeroShard(materials, 1.25 * s, 'red');
    const blueCrystalHero = createFloatingCrystal(materials, 1.1 * s);
    const liquidOrb = createLiquidGeometry(materials, 1.05 * s);
    const wireStructure = createWireframeStructure(materials, 1.15 * s);
    const glassCube = createGlassCube(materials, 0.95 * s);
    const redPoly = createGlassPolyhedron(materials, 0.75 * s, 'red');
    const bluePoly = createGlassPolyhedron(materials, 0.85 * s, 'blue');
    const darkPyramid = createAbstractPyramid(materials, 1.25 * s, 'dark');
    const metalShard = createAeroShard(materials, 1.0 * s, 'metallic');
    const frostedPoly = createGlassPolyhedron(materials, 0.65 * s, 'frosted');

    const actors: ChoreographedObject[] = [
      {
        object: redShardHero,
        poses: {
          hero: { pos: [-7.4, 2.2, -1.5], scale: 1.05, rotSpeed: [0.14, 0.28, 0.08] },
          projects: { pos: [-8.6, 0.8, -0.5], scale: 0.95, rotSpeed: [0.16, 0.24, 0.1] },
          team: { pos: [-10.2, 2.6, -4.2], scale: 0.65, rotSpeed: [0.08, 0.12, 0.04] },
          expertise: { pos: [-8.2, -1.6, -2.0], scale: 0.85, rotSpeed: [0.18, 0.22, 0.09] },
          about: { pos: [-6.8, 1.6, -1.2], scale: 1.18, rotSpeed: [0.12, 0.26, 0.06] },
          milestones: { pos: [-9.8, 1.0, -4.8], scale: 0.58, rotSpeed: [0.06, 0.1, 0.04] },
          footer: { pos: [-7.0, 0.6, -1.0], scale: 1.0, rotSpeed: [0.12, 0.22, 0.08] },
        },
        floatAmp: 0.42,
        floatSpeed: 0.55,
        phase: 0.2,
        pointerPull: 0.9,
        baseScale: 1,
      },
      {
        object: blueCrystalHero,
        poses: {
          hero: { pos: [7.6, -1.4, -1.8], scale: 1.08, rotSpeed: [0.1, 0.22, 0.06] },
          projects: { pos: [8.4, 1.8, -1.0], scale: 1.0, rotSpeed: [0.12, 0.24, 0.05] },
          team: { pos: [10.4, -2.4, -4.5], scale: 0.62, rotSpeed: [0.06, 0.1, 0.03] },
          expertise: { pos: [8.6, 2.0, -2.2], scale: 0.82, rotSpeed: [0.16, 0.28, 0.08] },
          about: { pos: [7.2, -1.8, -1.6], scale: 1.15, rotSpeed: [0.09, 0.2, 0.06] },
          milestones: { pos: [9.9, -1.2, -5.0], scale: 0.56, rotSpeed: [0.05, 0.09, 0.03] },
          footer: { pos: [7.2, -0.5, -1.2], scale: 1.02, rotSpeed: [0.1, 0.22, 0.06] },
        },
        floatAmp: 0.48,
        floatSpeed: 0.48,
        phase: 1.4,
        pointerPull: 0.85,
        baseScale: 1,
      },
      {
        object: liquidOrb.group,
        poses: {
          hero: { pos: [0.2, 0.4, -6.4], scale: 1.0, rotSpeed: [0.08, 0.14, 0.05] },
          projects: { pos: [-5.8, -3.2, -5.2], scale: 0.82, rotSpeed: [0.1, 0.18, 0.06] },
          team: { pos: [0, 3.6, -7.8], scale: 0.6, rotSpeed: [0.05, 0.08, 0.03] },
          expertise: { pos: [6.4, -2.2, -3.6], scale: 0.96, rotSpeed: [0.12, 0.2, 0.07] },
          about: { pos: [5.4, 2.4, -3.4], scale: 1.18, rotSpeed: [0.1, 0.16, 0.05] },
          milestones: { pos: [0, -3.8, -7.6], scale: 0.58, rotSpeed: [0.06, 0.09, 0.04] },
          footer: { pos: [0, -1.6, -5.2], scale: 1.08, rotSpeed: [0.08, 0.15, 0.05] },
        },
        floatAmp: 0.3,
        floatSpeed: 0.38,
        phase: 2.3,
        pointerPull: 0.45,
        baseScale: 1,
      },
      {
        object: wireStructure,
        poses: {
          hero: { pos: [-6.4, -3.3, -2.6], scale: 0.85, rotSpeed: [0.12, 0.16, 0.08] },
          projects: { pos: [7.6, -3.0, -2.8], scale: 0.78, rotSpeed: [0.1, 0.15, 0.06] },
          team: { pos: [-9.2, -2.8, -5.6], scale: 0.58, rotSpeed: [0.06, 0.08, 0.04] },
          expertise: { pos: [-7.2, 1.8, -1.8], scale: 1.12, rotSpeed: [0.16, 0.22, 0.1] },
          about: { pos: [-8.4, -2.8, -3.4], scale: 0.82, rotSpeed: [0.09, 0.14, 0.06] },
          milestones: { pos: [8.8, 2.8, -4.6], scale: 0.65, rotSpeed: [0.08, 0.11, 0.05] },
          footer: { pos: [-6.2, 2.8, -3.2], scale: 0.8, rotSpeed: [0.1, 0.16, 0.07] },
        },
        floatAmp: 0.36,
        floatSpeed: 0.42,
        phase: 3.1,
        pointerPull: 0.65,
        baseScale: 1,
      },
      {
        object: glassCube,
        poses: {
          hero: { pos: [6.5, 3.2, -2.8], scale: 0.88, rotSpeed: [0.14, 0.2, 0.1] },
          projects: { pos: [-7.4, 3.2, -2.6], scale: 0.8, rotSpeed: [0.12, 0.18, 0.08] },
          team: { pos: [9.0, 2.8, -5.8], scale: 0.52, rotSpeed: [0.07, 0.1, 0.04] },
          expertise: { pos: [7.4, 0.2, -2.0], scale: 1.1, rotSpeed: [0.18, 0.24, 0.1] },
          about: { pos: [-7.4, 3.4, -3.8], scale: 0.78, rotSpeed: [0.1, 0.14, 0.06] },
          milestones: { pos: [-8.6, -2.6, -4.8], scale: 0.55, rotSpeed: [0.06, 0.09, 0.04] },
          footer: { pos: [6.2, 2.8, -2.8], scale: 0.84, rotSpeed: [0.14, 0.18, 0.09] },
        },
        floatAmp: 0.34,
        floatSpeed: 0.52,
        phase: 4.0,
        pointerPull: 0.7,
        baseScale: 1,
      },
      {
        object: redPoly,
        poses: {
          hero: { pos: [-9.2, 0.1, -3.8], scale: 0.68, rotSpeed: [0.22, 0.18, 0.12] },
          projects: { pos: [6.6, 3.1, -2.0], scale: 0.96, rotSpeed: [0.2, 0.26, 0.1] },
          team: { pos: [-10.8, 0.2, -6.4], scale: 0.48, rotSpeed: [0.1, 0.12, 0.06] },
          expertise: { pos: [-9.4, -3.2, -3.2], scale: 0.72, rotSpeed: [0.18, 0.22, 0.1] },
          about: { pos: [-6.4, -2.2, -2.2], scale: 0.98, rotSpeed: [0.16, 0.2, 0.08] },
          milestones: { pos: [-9.8, 3.2, -5.6], scale: 0.46, rotSpeed: [0.08, 0.1, 0.04] },
          footer: { pos: [-8.8, -2.2, -2.4], scale: 0.88, rotSpeed: [0.18, 0.24, 0.1] },
        },
        floatAmp: 0.45,
        floatSpeed: 0.62,
        phase: 0.9,
        pointerPull: 0.8,
        baseScale: 1,
      },
      {
        object: bluePoly,
        poses: {
          hero: { pos: [9.4, 0.8, -3.6], scale: 0.72, rotSpeed: [0.16, 0.22, 0.08] },
          projects: { pos: [-6.8, -1.6, -1.9], scale: 1.02, rotSpeed: [0.18, 0.24, 0.1] },
          team: { pos: [11.0, 0.6, -6.2], scale: 0.48, rotSpeed: [0.08, 0.1, 0.05] },
          expertise: { pos: [9.2, -3.0, -3.0], scale: 0.75, rotSpeed: [0.18, 0.2, 0.08] },
          about: { pos: [8.4, 0.4, -2.8], scale: 0.94, rotSpeed: [0.14, 0.18, 0.08] },
          milestones: { pos: [9.8, 1.0, -5.8], scale: 0.45, rotSpeed: [0.07, 0.09, 0.04] },
          footer: { pos: [8.6, -2.4, -2.6], scale: 0.86, rotSpeed: [0.16, 0.2, 0.08] },
        },
        floatAmp: 0.4,
        floatSpeed: 0.56,
        phase: 2.8,
        pointerPull: 0.75,
        baseScale: 1,
      },
      {
        object: darkPyramid,
        poses: {
          hero: { pos: [-4.8, 3.9, -5.2], scale: 0.72, rotSpeed: [0.08, 0.14, 0.04] },
          projects: { pos: [5.4, -3.8, -4.4], scale: 0.82, rotSpeed: [0.1, 0.16, 0.05] },
          team: { pos: [-8.6, 3.8, -7.2], scale: 0.52, rotSpeed: [0.05, 0.08, 0.03] },
          expertise: { pos: [6.8, 3.6, -4.2], scale: 0.85, rotSpeed: [0.12, 0.18, 0.06] },
          about: { pos: [6.6, -0.4, -2.4], scale: 1.2, rotSpeed: [0.1, 0.16, 0.04] },
          milestones: { pos: [-7.4, 3.6, -6.4], scale: 0.48, rotSpeed: [0.05, 0.08, 0.03] },
          footer: { pos: [5.2, -3.2, -3.8], scale: 0.92, rotSpeed: [0.09, 0.15, 0.05] },
        },
        floatAmp: 0.28,
        floatSpeed: 0.36,
        phase: 4.8,
        pointerPull: 0.5,
        baseScale: 1,
      },
      {
        object: metalShard,
        poses: {
          hero: { pos: [4.8, -3.7, -4.6], scale: 0.74, rotSpeed: [0.16, 0.22, 0.1] },
          projects: { pos: [-5.4, 3.6, -4.2], scale: 0.78, rotSpeed: [0.18, 0.24, 0.08] },
          team: { pos: [8.8, -3.8, -6.8], scale: 0.5, rotSpeed: [0.07, 0.1, 0.05] },
          expertise: { pos: [-5.8, 3.8, -4.0], scale: 0.8, rotSpeed: [0.16, 0.2, 0.08] },
          about: { pos: [-5.6, -3.6, -3.8], scale: 0.92, rotSpeed: [0.14, 0.22, 0.08] },
          milestones: { pos: [7.8, -3.2, -6.0], scale: 0.48, rotSpeed: [0.06, 0.1, 0.04] },
          footer: { pos: [-5.4, -3.4, -3.4], scale: 0.88, rotSpeed: [0.14, 0.22, 0.09] },
        },
        floatAmp: 0.38,
        floatSpeed: 0.5,
        phase: 5.5,
        pointerPull: 0.6,
        baseScale: 1,
      },
      {
        object: frostedPoly,
        poses: {
          hero: { pos: [-3.4, -3.9, -5.6], scale: 0.76, rotSpeed: [0.12, 0.16, 0.06] },
          projects: { pos: [9.2, 0.0, -3.4], scale: 0.72, rotSpeed: [0.14, 0.18, 0.08] },
          team: { pos: [0.0, -4.0, -8.2], scale: 0.45, rotSpeed: [0.06, 0.08, 0.04] },
          expertise: { pos: [-8.8, 3.6, -4.4], scale: 0.7, rotSpeed: [0.14, 0.2, 0.08] },
          about: { pos: [3.6, 3.8, -5.4], scale: 0.8, rotSpeed: [0.1, 0.16, 0.05] },
          milestones: { pos: [6.8, 3.8, -6.4], scale: 0.46, rotSpeed: [0.05, 0.09, 0.04] },
          footer: { pos: [3.8, 3.6, -4.8], scale: 0.78, rotSpeed: [0.12, 0.16, 0.06] },
        },
        floatAmp: 0.32,
        floatSpeed: 0.45,
        phase: 1.9,
        pointerPull: 0.55,
        baseScale: 1,
      },
    ];

    actors.forEach((a) => {
      const initPose = a.poses.hero;
      a.object.position.set(...initPose.pos);
      a.object.scale.setScalar(initPose.scale * (isMobile ? 0.62 : 1));
      a.baseScale = isMobile ? 0.62 : 1;
      rootGroup.add(a.object);
    });

    // GPU-efficient fine particle atmosphere & instanced outer shards
    const particleCount = isMobile ? 90 : Math.floor(210 * Math.min(density, 1.4));
    const particles = createAmbientParticles(particleCount);
    scene.add(particles.points);

    const instancedCount = isMobile ? 18 : Math.floor(42 * Math.min(density, 1.4));
    const instancedField = createInstancedFragments(instancedCount, materials);
    scene.add(instancedField.mesh);

    // Input & scroll tracking (zero React re-renders)
    const targetMouse = new THREE.Vector2(0, 0);
    const currentMouse = new THREE.Vector2(0, 0);
    let targetScroll = 0;
    let currentScroll = 0;
    let tabHidden = false;

    const readScrollProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      targetScroll = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
    };
    readScrollProgress();

    const handlePointerMove = (e: PointerEvent) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleResize = () => {
      if (!renderer) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 16 : 13;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handleVisibility = () => {
      tabHidden = document.hidden;
    };

    window.addEventListener('scroll', readScrollProgress, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    // Interpolate smoothly between scroll chapter poses
    const tempPos = new THREE.Vector3();
    const pullSign = interaction === 'attract' ? 1 : -1;

    const samplePose = (actor: ChoreographedObject, scrollNorm: number) => {
      const scaled = scrollNorm * (CHAPTER_KEYS.length - 1);
      const idx = Math.min(CHAPTER_KEYS.length - 2, Math.floor(scaled));
      const frac = scaled - idx;
      const smoothFrac = frac * frac * (3 - 2 * frac); // smoothstep

      const a = actor.poses[CHAPTER_KEYS[idx]];
      const b = actor.poses[CHAPTER_KEYS[idx + 1]];

      tempPos.set(
        THREE.MathUtils.lerp(a.pos[0], b.pos[0], smoothFrac),
        THREE.MathUtils.lerp(a.pos[1], b.pos[1], smoothFrac),
        THREE.MathUtils.lerp(a.pos[2], b.pos[2], smoothFrac)
      );
      const scale = THREE.MathUtils.lerp(a.scale, b.scale, smoothFrac);
      const rx = THREE.MathUtils.lerp(a.rotSpeed[0], b.rotSpeed[0], smoothFrac);
      const ry = THREE.MathUtils.lerp(a.rotSpeed[1], b.rotSpeed[1], smoothFrac);
      const rz = THREE.MathUtils.lerp(a.rotSpeed[2], b.rotSpeed[2], smoothFrac);
      return { tempPos, scale, rx, ry, rz };
    };

    // Render one clean static frame for reduced-motion users
    const renderFrame = (elapsed: number, dt: number) => {
      currentMouse.lerp(targetMouse, prefersReducedMotion ? 1 : 0.05);
      currentScroll = THREE.MathUtils.lerp(
        currentScroll,
        targetScroll,
        prefersReducedMotion ? 1 : 0.06
      );

      // Gentle camera parallax tilt
      camera.position.x = currentMouse.x * (isMobile ? 0.25 : 0.85);
      camera.position.y = currentMouse.y * (isMobile ? 0.2 : 0.55);
      camera.lookAt(0, 0, -2);

      // Reactive brand lighting following pointer
      pointerLight.position.x = currentMouse.x * 8;
      pointerLight.position.y = currentMouse.y * 5;
      redRimLight.position.x = -9 + currentMouse.x * 1.6;
      redRimLight.position.y = 3 + Math.sin(elapsed * 0.4) * 1.5;
      blueRimLight.position.x = 9 + currentMouse.x * -1.4;
      blueRimLight.position.y = -2 + Math.cos(elapsed * 0.35) * 1.5;

      // Update art-directed hero objects
      for (const actor of actors) {
        const pose = samplePose(actor, currentScroll);
        const floatY = prefersReducedMotion
          ? 0
          : Math.sin(elapsed * actor.floatSpeed + actor.phase) * actor.floatAmp;
        const floatX = prefersReducedMotion
          ? 0
          : Math.cos(elapsed * actor.floatSpeed * 0.72 + actor.phase) * (actor.floatAmp * 0.55);

        const pushX =
          currentMouse.x * actor.pointerPull * interactionStrength * 0.75 * pullSign;
        const pushY =
          currentMouse.y * actor.pointerPull * interactionStrength * 0.55 * pullSign;

        actor.object.position.set(
          pose.tempPos.x + floatX + pushX,
          pose.tempPos.y + floatY + pushY,
          pose.tempPos.z
        );
        actor.object.scale.setScalar(pose.scale * actor.baseScale);

        if (!prefersReducedMotion) {
          actor.object.rotation.x += pose.rx * dt * spin + currentMouse.y * 0.002;
          actor.object.rotation.y += pose.ry * dt * spin + currentMouse.x * 0.0025;
          actor.object.rotation.z += pose.rz * dt * spin;
        }
      }

      if (!prefersReducedMotion) {
        liquidOrb.update(elapsed);
        instancedField.update(elapsed, currentScroll);
        particles.points.rotation.y = elapsed * 0.025 + currentMouse.x * 0.08;
        particles.points.rotation.x = currentMouse.y * 0.04;
      }

      renderer?.render(scene, camera);
    };

    // Initial frame immediately visible
    renderFrame(0, 0.016);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (paused || tabHidden || prefersReducedMotion || !renderer) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = ((now - startTime) / 1000) * speed;
      renderFrame(elapsed, dt);
    };

    if (!prefersReducedMotion) {
      loop();
    }

    // Re-render on scroll for reduced-motion users so chapter transitions still work
    const onScrollStatic = () => {
      if (prefersReducedMotion) {
        readScrollProgress();
        renderFrame(0, 0);
      }
    };
    if (prefersReducedMotion) {
      window.addEventListener('scroll', onScrollStatic, { passive: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener('scroll', readScrollProgress);
      window.removeEventListener('scroll', onScrollStatic);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
        }
      });
      particles.dispose();
      instancedField.dispose();
      materials.dispose();
      envTarget.dispose();

      if (renderer) {
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
    };
  }, [speed, spin, density, shardSize, interaction, interactionStrength, paused]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`aeroshards-layer ${className || ''}`}
      style={{
        width: '100%',
        height: '100%',
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
        ...style,
      }}
    />
  );
}
