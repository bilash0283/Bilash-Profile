import * as THREE from 'three';
import type { PortfolioProject } from '../data/portfolio';
import {
  createContactShadowTexture,
  createProjectScreenTexture,
} from './proceduralTextures';

export interface MonolithItem {
  project: PortfolioProject;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  crownMat: THREE.MeshStandardMaterial;
  screenMat: THREE.MeshStandardMaterial;
  baseY: number;
  hoverAmount: number;
  ringPosition: THREE.Vector3;
  cameraFocusPos: THREE.Vector3;
  cameraLookTarget: THREE.Vector3;
}

export interface MonolithsRig {
  group: THREE.Group;
  items: MonolithItem[];
  hitProxies: THREE.Mesh[];
  dispose: () => void;
}

/**
 * Builds 5 composite 5-part Interactive Website Showcase Monoliths arranged
 * in an orbital arc around the central developer workstation.
 */
export function buildMonoliths(
  projects: PortfolioProject[],
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): MonolithsRig {
  const group = new THREE.Group();
  group.name = 'ProjectMonoliths';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.45,
  });
  const baseMetalMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.85,
    roughness: 0.28,
  });
  const pillarMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x64748b,
    metalness: 0.9,
    roughness: 0.22,
    anisotropy: 0.7,
  });
  const glassCoverMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.85,
    transparent: true,
    opacity: isSoftwareGl ? 0.16 : 0.92,
    ior: 1.52,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const proxyMat = new THREE.MeshBasicMaterial({
    visible: false,
  });
  materials.push(shadowMat, baseMetalMat, pillarMetalMat, glassCoverMat, proxyMat);

  // Shared Geometries
  const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
  shadowGeo.rotateX(-Math.PI / 2);

  const pedestalPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(1.08, 0),
    new THREE.Vector2(1.08, 0.07),
    new THREE.Vector2(0.95, 0.15),
    new THREE.Vector2(0.86, 0.15),
    new THREE.Vector2(0.82, 0.24),
    new THREE.Vector2(0, 0.24),
  ];
  const pedestalGeo = new THREE.LatheGeometry(pedestalPts, 40);
  pedestalGeo.computeVertexNormals();

  const pillarGeo = new THREE.BoxGeometry(0.09, 2.38, 0.12);
  const backingGeo = new THREE.BoxGeometry(1.58, 2.15, 0.08);
  const screenGeo = new THREE.PlaneGeometry(1.48, 2.02);
  const glassGeo = new THREE.PlaneGeometry(1.52, 2.06);
  const crownGeo = new THREE.BoxGeometry(1.74, 0.08, 0.16);
  const proxyGeo = new THREE.BoxGeometry(1.9, 2.7, 0.7);
  geometries.push(
    shadowGeo,
    pedestalGeo,
    pillarGeo,
    backingGeo,
    screenGeo,
    glassGeo,
    crownGeo,
    proxyGeo,
  );

  const items: MonolithItem[] = [];
  const hitProxies: THREE.Mesh[] = [];

  const ringRadius = 6.7;
  // Spread 5 monoliths cleanly across a scenic 250-degree arc facing front/sides
  const startAngle = -Math.PI * 0.72;
  const endAngle = Math.PI * 0.72;

  projects.forEach((project, idx) => {
    const t = projects.length > 1 ? idx / (projects.length - 1) : 0.5;
    // Arrange around back/sides/front-diagonal so front camera sees all 5 clearly
    const angle = startAngle + t * (endAngle - startAngle) + Math.PI;
    // Actually let's place them in a semi-circular amphitheater behind & flanking the desk
    // Center at z = 0: angles from -130 deg to +130 deg around back (-Z)
    const arcTheta = -Math.PI * 0.68 + t * (Math.PI * 1.36);
    const x = Math.sin(arcTheta) * ringRadius;
    const z = -Math.cos(arcTheta) * ringRadius * 0.86 + 0.8;
    void angle;

    const monolithGroup = new THREE.Group();
    monolithGroup.position.set(x, 0, z);
    // Face inward toward studio center (0, 0, 0.5)
    monolithGroup.lookAt(0, 0, 0.6);

    // Part 1: Grounded contact shadow
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.y = 0.006;
    monolithGroup.add(shadowMesh);

    // Part 2: Beveled titanium pedestal (bottom-center flush at y = 0)
    const pedestal = new THREE.Mesh(pedestalGeo, baseMetalMat);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    monolithGroup.add(pedestal);

    // Part 3: Twin vertical brushed steel frame uprights
    const leftPillar = new THREE.Mesh(pillarGeo, pillarMetalMat);
    leftPillar.position.set(-0.83, 1.42, 0);
    leftPillar.castShadow = true;
    monolithGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, pillarMetalMat);
    rightPillar.position.set(0.83, 1.42, 0);
    rightPillar.castShadow = true;
    monolithGroup.add(rightPillar);

    // Part 4: Backing chassis & custom procedural website UI screen
    const backing = new THREE.Mesh(backingGeo, baseMetalMat);
    backing.position.set(0, 1.44, -0.02);
    backing.castShadow = true;
    monolithGroup.add(backing);

    const screenTex = createProjectScreenTexture(project, maxAnisotropy);
    textures.push(screenTex);

    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.25,
      metalness: 0.05,
    });
    materials.push(screenMat);

    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 1.44, 0.025);
    monolithGroup.add(screen);

    // Part 5: Optical glass plate & emissive accent crown bar
    const glass = new THREE.Mesh(glassGeo, glassCoverMat);
    glass.position.set(0, 1.44, 0.042);
    glass.renderOrder = 3;
    monolithGroup.add(glass);

    const accentColor = new THREE.Color(project.accentHex);
    const crownMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 1.25,
      roughness: 0.25,
      metalness: 0.35,
    });
    materials.push(crownMat);

    const crown = new THREE.Mesh(crownGeo, crownMat);
    crown.position.set(0, 2.62, 0);
    monolithGroup.add(crown);

    // Subtle orbital rail connecting pedestal to center plinth
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0.85),
      new THREE.Vector3(0, 0.03, 2.2),
      new THREE.Vector3(0, 0.02, 3.5),
    ]);
    const railGeo = new THREE.TubeGeometry(railCurve, 16, 0.016, 8, false);
    const railMesh = new THREE.Mesh(railGeo, crownMat);
    monolithGroup.add(railMesh);
    geometries.push(railGeo);

    // Layer 1 Proxy hitbox for fast, accurate raycasting
    const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
    hitProxy.position.set(0, 1.44, 0.05);
    hitProxy.layers.set(1);
    hitProxy.userData.projectId = project.id;
    monolithGroup.add(hitProxy);
    hitProxies.push(hitProxy);

    group.add(monolithGroup);

    // Pre-compute ideal camera inspect pose directly in front of this monolith
    const forward = new THREE.Vector3(0, 0, 1)
      .applyQuaternion(monolithGroup.quaternion)
      .normalize();
    const centerPoint = new THREE.Vector3(x, 1.52, z);
    const cameraFocusPos = centerPoint.clone().addScaledVector(forward, 3.65);
    cameraFocusPos.y = 1.95;

    items.push({
      project,
      group: monolithGroup,
      hitProxy,
      crownMat,
      screenMat,
      baseY: 0,
      hoverAmount: 0,
      ringPosition: new THREE.Vector3(x, 0, z),
      cameraFocusPos,
      cameraLookTarget: centerPoint,
    });
  });

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    items,
    hitProxies,
    dispose,
  };
}
