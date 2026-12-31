import * as THREE from 'three';

/* === Strict Tech Team Studio Brand Palette === */
export const BRAND = {
  bg: 0x07060e,
  surface: 0x0e1322,
  red: 0xec170f,
  blue: 0x0b3b9b,
  white: 0xf8fafc,
  success: 0x10b981,
} as const;

export interface StudioMaterialSet {
  redGlass: THREE.MeshPhysicalMaterial;
  blueCrystal: THREE.MeshPhysicalMaterial;
  darkMetallic: THREE.MeshPhysicalMaterial;
  frostedGlass: THREE.MeshPhysicalMaterial;
  liquidRedBlue: THREE.MeshPhysicalMaterial;
  wireRed: THREE.LineBasicMaterial;
  wireBlue: THREE.LineBasicMaterial;
  wireWhite: THREE.LineBasicMaterial;
  dispose: () => void;
}

/**
 * Generates a procedural studio reflection environment map (PMREM) with
 * red, royal-blue, and crisp white softbox panels — zero external HDR fetch.
 */
export function createStudioPMREMEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(BRAND.bg);

  // Overhead crisp white softbox strip
  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 6),
    new THREE.MeshBasicMaterial({ color: BRAND.white, side: THREE.DoubleSide })
  );
  topPanel.position.set(0, 9, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  // Left editorial red rim softbox
  const redPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshBasicMaterial({ color: BRAND.red, side: THREE.DoubleSide })
  );
  redPanel.position.set(-10, 2, -2);
  redPanel.lookAt(0, 0, 0);
  envScene.add(redPanel);

  // Right royal-blue rim softbox
  const bluePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: BRAND.blue, side: THREE.DoubleSide })
  );
  bluePanel.position.set(10, -1, 1);
  bluePanel.lookAt(0, 0, 0);
  envScene.add(bluePanel);

  // Subtle rear white specular highlight strip
  const rearStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3),
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0, side: THREE.DoubleSide })
  );
  rearStrip.position.set(0, 3, -11);
  rearStrip.lookAt(0, 0, 0);
  envScene.add(rearStrip);

  const renderTarget = pmrem.fromScene(envScene, 0.04);

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();

  return renderTarget;
}

/**
 * Shared brand-aligned PBR & physical glass materials.
 */
export function createBrandMaterials(envMap: THREE.Texture | null): StudioMaterialSet {
  const redGlass = new THREE.MeshPhysicalMaterial({
    color: BRAND.red,
    emissive: BRAND.red,
    emissiveIntensity: 0.16,
    metalness: 0.12,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.72,
    flatShading: true,
    envMap,
    envMapIntensity: 1.65,
    side: THREE.DoubleSide,
  });

  const blueCrystal = new THREE.MeshPhysicalMaterial({
    color: BRAND.blue,
    emissive: BRAND.blue,
    emissiveIntensity: 0.24,
    metalness: 0.22,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.78,
    flatShading: true,
    envMap,
    envMapIntensity: 1.9,
  });

  const darkMetallic = new THREE.MeshPhysicalMaterial({
    color: BRAND.surface,
    metalness: 0.92,
    roughness: 0.2,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
    envMap,
    envMapIntensity: 2.1,
    flatShading: true,
  });

  const frostedGlass = new THREE.MeshPhysicalMaterial({
    color: BRAND.white,
    metalness: 0.05,
    roughness: 0.34,
    clearcoat: 0.65,
    transparent: true,
    opacity: 0.16,
    envMap,
    envMapIntensity: 1.5,
  });

  const liquidRedBlue = new THREE.MeshPhysicalMaterial({
    color: BRAND.surface,
    emissive: BRAND.blue,
    emissiveIntensity: 0.12,
    metalness: 0.78,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.86,
    envMap,
    envMapIntensity: 2.2,
  });

  const wireRed = new THREE.LineBasicMaterial({
    color: BRAND.red,
    transparent: true,
    opacity: 0.42,
  });

  const wireBlue = new THREE.LineBasicMaterial({
    color: BRAND.blue,
    transparent: true,
    opacity: 0.55,
  });

  const wireWhite = new THREE.LineBasicMaterial({
    color: BRAND.white,
    transparent: true,
    opacity: 0.22,
  });

  return {
    redGlass,
    blueCrystal,
    darkMetallic,
    frostedGlass,
    liquidRedBlue,
    wireRed,
    wireBlue,
    wireWhite,
    dispose: () => {
      redGlass.dispose();
      blueCrystal.dispose();
      darkMetallic.dispose();
      frostedGlass.dispose();
      liquidRedBlue.dispose();
      wireRed.dispose();
      wireBlue.dispose();
      wireWhite.dispose();
    },
  };
}

/**
 * Custom elongated razor-faceted diamond shard BufferGeometry.
 */
export function buildAeroShardGeometry(scale = 1): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const s = scale;
  const vertices = new Float32Array([
    // Top tip (0)
    0, 1.55 * s, 0,
    // Bottom tip (1)
    0, -1.15 * s, 0,
    // Front ridge (2)
    0, 0.1 * s, 0.34 * s,
    // Back ridge (3)
    0, 0.1 * s, -0.26 * s,
    // Left wing (4)
    -0.62 * s, -0.05 * s, 0,
    // Right wing (5)
    0.48 * s, 0.18 * s, 0,
  ]);
  const indices = [
    0, 2, 5,
    0, 5, 3,
    0, 3, 4,
    0, 4, 2,
    1, 5, 2,
    1, 3, 5,
    1, 4, 3,
    1, 2, 4,
  ];
  geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/* === Reusable Art-Directed 3D Builders === */

export function createAeroShard(
  materials: StudioMaterialSet,
  size = 1,
  variant: 'red' | 'metallic' = 'red'
): THREE.Group {
  const group = new THREE.Group();
  const geo = buildAeroShardGeometry(size);
  const mesh = new THREE.Mesh(
    geo,
    variant === 'red' ? materials.redGlass : materials.darkMetallic
  );
  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    variant === 'red' ? materials.wireWhite : materials.wireRed
  );
  mesh.add(wire);
  group.add(mesh);
  return group;
}

export function createGlassPolyhedron(
  materials: StudioMaterialSet,
  radius = 0.85,
  variant: 'blue' | 'red' | 'frosted' = 'blue'
): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(radius, 0);
  const mat =
    variant === 'red'
      ? materials.redGlass
      : variant === 'frosted'
        ? materials.frostedGlass
        : materials.blueCrystal;
  const mesh = new THREE.Mesh(geo, mat);
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    variant === 'red' ? materials.wireWhite : materials.wireBlue
  );
  mesh.add(edges);
  group.add(mesh);
  return group;
}

export function createFloatingCrystal(
  materials: StudioMaterialSet,
  size = 1
): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(size * 0.72, 0);
  geo.scale(0.68, 1.85, 0.68);
  const mesh = new THREE.Mesh(geo, materials.blueCrystal);
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), materials.wireWhite);
  mesh.add(wire);
  group.add(mesh);

  // Inner slender core shard
  const innerGeo = new THREE.OctahedronGeometry(size * 0.32, 0);
  innerGeo.scale(0.55, 1.45, 0.55);
  const innerMesh = new THREE.Mesh(innerGeo, materials.redGlass);
  group.add(innerMesh);

  return group;
}

export interface LiquidMeshHandle {
  group: THREE.Group;
  update: (time: number) => void;
}

export function createLiquidGeometry(
  materials: StudioMaterialSet,
  radius = 1.15
): LiquidMeshHandle {
  const group = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(radius, 3);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const basePositions = new Float32Array(posAttr.array.length);
  basePositions.set(posAttr.array);

  const mesh = new THREE.Mesh(geo, materials.liquidRedBlue);
  group.add(mesh);

  const ringGeo = new THREE.TorusGeometry(radius * 1.42, 0.015, 8, 64);
  const ringMesh = new THREE.Mesh(ringGeo, materials.redGlass);
  ringMesh.rotation.x = Math.PI * 0.38;
  group.add(ringMesh);

  const update = (time: number) => {
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = basePositions[i];
      const by = basePositions[i + 1];
      const bz = basePositions[i + 2];
      const wave =
        Math.sin(bx * 2.2 + time * 1.15) *
        Math.cos(by * 2.0 + time * 0.9) *
        Math.sin(bz * 2.4 + time * 0.75);
      const factor = 1 + wave * 0.14;
      arr[i] = bx * factor;
      arr[i + 1] = by * factor;
      arr[i + 2] = bz * factor;
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
    ringMesh.rotation.z = time * 0.25;
  };

  return { group, update };
}

export function createWireframeStructure(
  materials: StudioMaterialSet,
  size = 1.1
): THREE.Group {
  const group = new THREE.Group();
  const outerGeo = new THREE.DodecahedronGeometry(size, 0);
  const outerWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(outerGeo),
    materials.wireWhite
  );
  outerGeo.dispose();
  group.add(outerWire);

  const innerGeo = new THREE.OctahedronGeometry(size * 0.58, 0);
  const innerWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(innerGeo),
    materials.wireRed
  );
  innerGeo.dispose();
  group.add(innerWire);

  return group;
}

export function createGlassCube(
  materials: StudioMaterialSet,
  size = 1.0
): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(size, size, size);
  const mesh = new THREE.Mesh(geo, materials.frostedGlass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), materials.wireBlue);
  mesh.add(edges);
  group.add(mesh);

  const coreGeo = new THREE.BoxGeometry(size * 0.42, size * 0.42, size * 0.42);
  const coreMesh = new THREE.Mesh(coreGeo, materials.redGlass);
  group.add(coreMesh);

  return group;
}

export function createAbstractPyramid(
  materials: StudioMaterialSet,
  size = 1.0,
  variant: 'dark' | 'red' = 'dark'
): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.ConeGeometry(size * 0.65, size * 1.45, 4);
  const mesh = new THREE.Mesh(
    geo,
    variant === 'red' ? materials.redGlass : materials.darkMetallic
  );
  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    variant === 'red' ? materials.wireWhite : materials.wireBlue
  );
  mesh.add(wire);
  group.add(mesh);
  return group;
}

export function createAmbientParticles(count: number): {
  points: THREE.Points;
  dispose: () => void;
} {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const cRed = new THREE.Color(BRAND.red);
  const cBlue = new THREE.Color(BRAND.blue);
  const cWhite = new THREE.Color(BRAND.white);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 32;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;

    const pick = i % 5 === 0 ? cRed : i % 3 === 0 ? cBlue : cWhite;
    colors[i * 3] = pick.r;
    colors[i * 3 + 1] = pick.g;
    colors[i * 3 + 2] = pick.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.065,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  return {
    points,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export interface InstancedShardField {
  mesh: THREE.InstancedMesh;
  update: (time: number, scroll: number) => void;
  dispose: () => void;
}

export function createInstancedFragments(
  count: number,
  materials: StudioMaterialSet
): InstancedShardField {
  const geo = new THREE.TetrahedronGeometry(0.18, 0);
  const mesh = new THREE.InstancedMesh(geo, materials.darkMetallic, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const dummy = new THREE.Object3D();
  const seeds: Array<{
    x: number;
    y: number;
    z: number;
    scale: number;
    phase: number;
    speed: number;
    rx: number;
    ry: number;
  }> = [];

  const cRed = new THREE.Color(BRAND.red);
  const cBlue = new THREE.Color(BRAND.blue);
  const cDark = new THREE.Color(BRAND.surface);

  for (let i = 0; i < count; i++) {
    // Keep center band quieter by pushing X outward
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (4.2 + Math.random() * 9.5);
    const y = (Math.random() - 0.5) * 18;
    const z = -2.5 - Math.random() * 10;

    seeds.push({
      x,
      y,
      z,
      scale: 0.65 + Math.random() * 1.15,
      phase: Math.random() * Math.PI * 2,
      speed: 0.25 + Math.random() * 0.45,
      rx: 0.2 + Math.random() * 0.5,
      ry: 0.25 + Math.random() * 0.55,
    });

    mesh.setColorAt(i, i % 3 === 0 ? cRed : i % 3 === 1 ? cBlue : cDark);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const update = (time: number, scroll: number) => {
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const t = time * s.speed + s.phase;
      dummy.position.set(
        s.x + Math.sin(t * 0.7) * 0.45,
        s.y + Math.cos(t * 0.6) * 0.55 + (scroll - 0.5) * (s.z * 0.35),
        s.z
      );
      dummy.rotation.set(t * s.rx, t * s.ry, t * 0.2);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  update(0, 0);

  return {
    mesh,
    update,
    dispose: () => {
      geo.dispose();
    },
  };
}
