import * as THREE from 'three';
import {
  createBrushedMetalBumpTexture,
  createContactShadowTexture,
  createStudioFloorTexture,
  createUltrawideCodeTexture,
  createVerticalMonitorTexture,
} from './proceduralTextures';

export interface ExplodablePart {
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface WorkstationRig {
  group: THREE.Group;
  explodableParts: ExplodablePart[];
  gyroOuter: THREE.Mesh;
  gyroInner: THREE.Mesh;
  gyroCore: THREE.Mesh;
  dispose: () => void;
}

/**
 * Builds the central 11+ part composite Developer Workstation & Kinetic Gyroscope Core.
 * Grounded cleanly at y = 0 with a beveled studio plinth and soft radial contact shadow.
 */
export function buildWorkstation(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): WorkstationRig {
  const group = new THREE.Group();
  group.name = 'DeveloperWorkstation';

  const explodableParts: ExplodablePart[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const registerExplode = (object: THREE.Object3D, offset: [number, number, number]) => {
    explodableParts.push({
      object,
      restPos: object.position.clone(),
      explodeOffset: new THREE.Vector3(...offset),
    });
  };

  // Procedural Textures
  const floorTex = createStudioFloorTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  const metalBump = createBrushedMetalBumpTexture();
  const ultrawideTex = createUltrawideCodeTexture(maxAnisotropy);
  const verticalTex = createVerticalMonitorTexture(maxAnisotropy);
  textures.push(floorTex, shadowTex, metalBump, ultrawideTex, verticalTex);

  // Materials (varied roughness >= 0.25 & metalness across adjacent surfaces)
  const brushedAluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    metalness: 0.88,
    roughness: 0.26,
    bumpMap: metalBump,
    bumpScale: 0.008,
    anisotropy: 0.75,
  });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x161e2e,
    metalness: 0.78,
    roughness: 0.34,
  });
  const matteSlateTopMat = new THREE.MeshStandardMaterial({
    color: 0x1e2533,
    metalness: 0.12,
    roughness: 0.76,
  });
  const warmGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5b041,
    metalness: 0.94,
    roughness: 0.18,
    anisotropy: 0.85,
  });
  const cyanEmissiveMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.35,
    roughness: 0.3,
    metalness: 0.2,
  });
  const glassCoreMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    metalness: 0,
    roughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 1,
    ior: 1.55,
    thickness: 1.1,
    attenuationColor: new THREE.Color(0x38bdf8),
    attenuationDistance: 2.2,
    clearcoat: 1.0,
    depthWrite: false,
  });
  materials.push(
    brushedAluminumMat,
    darkAnodizedMat,
    matteSlateTopMat,
    warmGoldMat,
    cyanEmissiveMat,
    glassCoreMat,
  );

  // 1. Wide Studio Ground Plane with Precision Grid (y = 0)
  const studioGroundGeo = new THREE.CircleGeometry(28, 72);
  studioGroundGeo.rotateX(-Math.PI / 2);
  const studioGroundMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.86,
    metalness: 0.1,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const studioGround = new THREE.Mesh(studioGroundGeo, studioGroundMat);
  studioGround.receiveShadow = true;
  studioGround.position.y = 0;
  group.add(studioGround);
  geometries.push(studioGroundGeo);
  materials.push(studioGroundMat);

  // 2. Central Turntable Plinth (LatheGeometry with beveled profile, seated at y = 0)
  const plinthPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(3.45, 0),
    new THREE.Vector2(3.45, 0.08),
    new THREE.Vector2(3.32, 0.16),
    new THREE.Vector2(3.15, 0.16),
    new THREE.Vector2(3.1, 0.22),
    new THREE.Vector2(0, 0.22),
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPoints, 64);
  plinthGeo.computeVertexNormals();
  const plinthMesh = new THREE.Mesh(plinthGeo, darkAnodizedMat);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  plinthMesh.position.y = 0.01;
  group.add(plinthMesh);
  geometries.push(plinthGeo);

  // Soft contact shadow under plinth
  const plinthShadowGeo = new THREE.PlaneGeometry(7.6, 7.6);
  plinthShadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const plinthShadow = new THREE.Mesh(plinthShadowGeo, shadowMat);
  plinthShadow.position.y = 0.008;
  group.add(plinthShadow);
  geometries.push(plinthShadowGeo);
  materials.push(shadowMat);

  // Luminous calibration ring inlaid on plinth top
  const plinthRingGeo = new THREE.RingGeometry(3.04, 3.09, 64);
  plinthRingGeo.rotateX(-Math.PI / 2);
  const plinthRing = new THREE.Mesh(plinthRingGeo, cyanEmissiveMat);
  plinthRing.position.y = 0.232;
  group.add(plinthRing);
  geometries.push(plinthRingGeo);

  // 3. Sculpted Cantilevered Desk Legs (Beveled ExtrudeGeometry)
  const legShape = new THREE.Shape();
  legShape.moveTo(-0.55, 0);
  legShape.lineTo(0.65, 0);
  legShape.lineTo(0.65, 0.09);
  legShape.lineTo(-0.22, 0.09);
  legShape.lineTo(-0.35, 1.02);
  legShape.lineTo(0.45, 1.02);
  legShape.lineTo(0.45, 1.12);
  legShape.lineTo(-0.52, 1.12);
  legShape.closePath();

  const legGeo = new THREE.ExtrudeGeometry(legShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  legGeo.rotateY(Math.PI / 2);
  geometries.push(legGeo);

  const leftLeg = new THREE.Mesh(legGeo, brushedAluminumMat);
  leftLeg.position.set(-1.35, 0.23, 0.05);
  leftLeg.castShadow = true;
  leftLeg.receiveShadow = true;
  group.add(leftLeg);
  registerExplode(leftLeg, [-0.55, 0.0, 0]);

  const rightLeg = new THREE.Mesh(legGeo, brushedAluminumMat);
  rightLeg.position.set(1.25, 0.23, 0.05);
  rightLeg.castShadow = true;
  rightLeg.receiveShadow = true;
  group.add(rightLeg);
  registerExplode(rightLeg, [0.55, 0.0, 0]);

  // Crossbar strut
  const strutGeo = new THREE.BoxGeometry(2.6, 0.08, 0.09);
  const strut = new THREE.Mesh(strutGeo, darkAnodizedMat);
  strut.position.set(0, 0.72, -0.35);
  strut.castShadow = true;
  group.add(strut);
  geometries.push(strutGeo);
  registerExplode(strut, [0, -0.1, -0.45]);

  // 4. Beveled Matte Carbon-Slate Tabletop
  const topShape = new THREE.Shape();
  const tw = 1.65;
  const td = 0.78;
  const tr = 0.12;
  topShape.moveTo(-tw + tr, -td);
  topShape.lineTo(tw - tr, -td);
  topShape.quadraticCurveTo(tw, -td, tw, -td + tr);
  topShape.lineTo(tw, td - tr);
  topShape.quadraticCurveTo(tw, td, tw - tr, td);
  topShape.lineTo(-tw + tr, td);
  topShape.quadraticCurveTo(-tw, td, -tw, td - tr);
  topShape.lineTo(-tw, -td + tr);
  topShape.quadraticCurveTo(-tw, -td, -tw + tr, -td);

  const tabletopGeo = new THREE.ExtrudeGeometry(topShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  tabletopGeo.rotateX(-Math.PI / 2);
  const tabletop = new THREE.Mesh(tabletopGeo, matteSlateTopMat);
  tabletop.position.set(0, 1.35, 0.05);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  group.add(tabletop);
  geometries.push(tabletopGeo);
  registerExplode(tabletop, [0, 0.25, 0]);

  // 5. Curved Ultrawide Developer Monitor Group
  const mainMonitorGroup = new THREE.Group();
  mainMonitorGroup.position.set(-0.15, 2.02, -0.34);

  // Monitor arm stand
  const standNeckGeo = new THREE.CylinderGeometry(0.045, 0.06, 0.65, 24);
  const standNeck = new THREE.Mesh(standNeckGeo, brushedAluminumMat);
  standNeck.position.set(0, -0.34, -0.18);
  standNeck.castShadow = true;
  mainMonitorGroup.add(standNeck);
  geometries.push(standNeckGeo);

  // Curved monitor chassis
  const arcAngle = Math.PI * 0.26;
  const arcRadius = 3.2;
  const chassisGeo = new THREE.CylinderGeometry(
    arcRadius + 0.04,
    arcRadius + 0.04,
    0.86,
    40,
    1,
    true,
    Math.PI - arcAngle / 2,
    arcAngle,
  );
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.8,
    roughness: 0.3,
    side: THREE.DoubleSide,
  });
  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
  chassisMesh.position.set(0, 0.08, arcRadius - 0.02);
  chassisMesh.castShadow = true;
  mainMonitorGroup.add(chassisMesh);
  geometries.push(chassisGeo);
  materials.push(chassisMat);

  // Curved glowing display panel
  const screenGeo = new THREE.CylinderGeometry(
    arcRadius,
    arcRadius,
    0.78,
    40,
    1,
    true,
    Math.PI - (arcAngle - 0.03) / 2,
    arcAngle - 0.03,
  );
  // Flip UV horizontally so text reads correctly facing +Z
  const uvAttr = screenGeo.attributes.uv;
  for (let i = 0; i < uvAttr.count; i++) {
    uvAttr.setX(i, 1 - uvAttr.getX(i));
  }
  const screenMat = new THREE.MeshStandardMaterial({
    map: ultrawideTex,
    emissiveMap: ultrawideTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.05,
    side: THREE.BackSide,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0.08, arcRadius - 0.01);
  mainMonitorGroup.add(screenMesh);
  geometries.push(screenGeo);
  materials.push(screenMat);

  group.add(mainMonitorGroup);
  registerExplode(mainMonitorGroup, [-0.15, 0.72, -0.5]);

  // 6. Secondary Vertical Portrait Monitor (Right wing)
  const sideMonitorGroup = new THREE.Group();
  sideMonitorGroup.position.set(1.22, 2.02, -0.14);
  sideMonitorGroup.rotation.y = -0.45;

  const sideChassisGeo = new THREE.BoxGeometry(0.62, 0.96, 0.045);
  const sideChassis = new THREE.Mesh(sideChassisGeo, darkAnodizedMat);
  sideChassis.castShadow = true;
  sideMonitorGroup.add(sideChassis);
  geometries.push(sideChassisGeo);

  const sideScreenGeo = new THREE.PlaneGeometry(0.56, 0.9);
  const sideScreenMat = new THREE.MeshStandardMaterial({
    map: verticalTex,
    emissiveMap: verticalTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.22,
  });
  const sideScreen = new THREE.Mesh(sideScreenGeo, sideScreenMat);
  sideScreen.position.z = 0.024;
  sideMonitorGroup.add(sideScreen);
  geometries.push(sideScreenGeo);
  materials.push(sideScreenMat);

  group.add(sideMonitorGroup);
  registerExplode(sideMonitorGroup, [0.7, 0.55, -0.25]);

  // 7. Mechanical Keyboard Assembly with InstancedMesh Keycaps
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.22, 1.46, 0.34);
  kbGroup.rotation.x = 0.08;

  const kbChassisGeo = new THREE.BoxGeometry(0.92, 0.036, 0.34);
  const kbChassis = new THREE.Mesh(kbChassisGeo, brushedAluminumMat);
  kbChassis.castShadow = true;
  kbGroup.add(kbChassis);
  geometries.push(kbChassisGeo);

  const keycapGeo = new THREE.BoxGeometry(0.044, 0.022, 0.044);
  const keycapMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.6,
    metalness: 0.15,
  });
  const rows = 5;
  const cols = 14;
  const keyCount = rows * cols;
  const keyInstanced = new THREE.InstancedMesh(keycapGeo, keycapMat, keyCount);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dummy.position.set(
        -0.39 + c * 0.06,
        0.025,
        -0.115 + r * 0.056,
      );
      dummy.updateMatrix();
      keyInstanced.setMatrixAt(idx, dummy.matrix);
      const isAccent = (r === 0 && c === 0) || (r === 4 && c >= 5 && c <= 8);
      keyInstanced.setColorAt(idx, new THREE.Color(isAccent ? 0x38bdf8 : 0x1e293b));
      idx++;
    }
  }
  keyInstanced.instanceMatrix.needsUpdate = true;
  if (keyInstanced.instanceColor) keyInstanced.instanceColor.needsUpdate = true;
  keyInstanced.computeBoundingSphere();
  kbGroup.add(keyInstanced);
  geometries.push(keycapGeo);
  materials.push(keycapMat);

  group.add(kbGroup);
  registerExplode(kbGroup, [0, 0.55, 0.45]);

  // 8. Sculpted Wireless Mouse & Machined Rotary Desk Dial
  const peripheralsGroup = new THREE.Group();
  peripheralsGroup.position.set(0.55, 1.46, 0.35);

  const mouseGeo = new THREE.CapsuleGeometry(0.06, 0.09, 8, 16);
  mouseGeo.rotateX(Math.PI / 2);
  mouseGeo.scale(1, 0.55, 1);
  const mouseMesh = new THREE.Mesh(mouseGeo, darkAnodizedMat);
  mouseMesh.position.set(0, 0.02, 0);
  mouseMesh.castShadow = true;
  peripheralsGroup.add(mouseMesh);
  geometries.push(mouseGeo);

  // Rotary anodized aluminum studio dial (LatheGeometry)
  const dialPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.09, 0),
    new THREE.Vector2(0.09, 0.03),
    new THREE.Vector2(0.075, 0.035),
    new THREE.Vector2(0.075, 0.085),
    new THREE.Vector2(0.065, 0.095),
    new THREE.Vector2(0, 0.095),
  ];
  const dialGeo = new THREE.LatheGeometry(dialPts, 32);
  const dialMesh = new THREE.Mesh(dialGeo, warmGoldMat);
  dialMesh.position.set(-1.32, 0, -0.04);
  dialMesh.castShadow = true;
  peripheralsGroup.add(dialMesh);
  geometries.push(dialGeo);

  group.add(peripheralsGroup);
  registerExplode(peripheralsGroup, [0.35, 0.5, 0.45]);

  // 9. Articulated TubeGeometry Desk Lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.26, 1.45, -0.35);

  const lampBaseGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.04, 24);
  const lampBase = new THREE.Mesh(lampBaseGeo, darkAnodizedMat);
  lampBase.position.y = 0.02;
  lampGroup.add(lampBase);
  geometries.push(lampBaseGeo);

  const lampCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(-0.08, 0.55, -0.05),
    new THREE.Vector3(0.1, 1.05, 0.14),
    new THREE.Vector3(0.32, 1.02, 0.28),
  ]);
  const lampArmGeo = new THREE.TubeGeometry(lampCurve, 28, 0.022, 12, false);
  const lampArm = new THREE.Mesh(lampArmGeo, brushedAluminumMat);
  lampArm.castShadow = true;
  lampGroup.add(lampArm);
  geometries.push(lampArmGeo);

  const lampShadeGeo = new THREE.CylinderGeometry(0.06, 0.12, 0.14, 24);
  const lampShade = new THREE.Mesh(lampShadeGeo, darkAnodizedMat);
  lampShade.position.set(0.34, 0.96, 0.3);
  lampShade.rotation.set(0.35, 0, -0.35);
  lampGroup.add(lampShade);
  geometries.push(lampShadeGeo);

  const lampEmitterGeo = new THREE.CircleGeometry(0.1, 20);
  lampEmitterGeo.rotateX(Math.PI / 2);
  const lampEmitter = new THREE.Mesh(lampEmitterGeo, cyanEmissiveMat);
  lampEmitter.position.set(0.36, 0.9, 0.32);
  lampEmitter.rotation.set(0.35, 0, -0.35);
  lampGroup.add(lampEmitter);
  geometries.push(lampEmitterGeo);

  group.add(lampGroup);
  registerExplode(lampGroup, [-0.65, 0.65, -0.25]);

  // 10. Kinetic Gyroscope & Optical Glass Core (Floating above desk center)
  const gyroGroup = new THREE.Group();
  gyroGroup.position.set(-0.22, 2.85, 0.18);

  const outerRingGeo = new THREE.TorusGeometry(0.46, 0.022, 18, 64);
  const gyroOuter = new THREE.Mesh(outerRingGeo, warmGoldMat);
  gyroOuter.castShadow = true;
  gyroGroup.add(gyroOuter);
  geometries.push(outerRingGeo);

  const innerRingGeo = new THREE.TorusGeometry(0.34, 0.018, 16, 56);
  const gyroInner = new THREE.Mesh(innerRingGeo, brushedAluminumMat);
  gyroInner.rotation.x = Math.PI / 3;
  gyroGroup.add(gyroInner);
  geometries.push(innerRingGeo);

  const coreGeo = new THREE.OctahedronGeometry(0.2, 0);
  const gyroCore = new THREE.Mesh(coreGeo, glassCoreMat);
  gyroCore.renderOrder = 2;
  gyroGroup.add(gyroCore);
  geometries.push(coreGeo);

  group.add(gyroGroup);
  registerExplode(gyroGroup, [0, 1.15, 0.25]);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    explodableParts,
    gyroOuter,
    gyroInner,
    gyroCore,
    dispose,
  };
}
