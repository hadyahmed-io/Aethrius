import * as THREE from 'three';
import type { SpeciesConfig, CompanionSpecies } from '@/types/companion';

export interface BirdHierarchy {
  birdGroup: THREE.Group;
  bodyPivot: THREE.Group;
  bodyMesh: THREE.Mesh;
  headPivot: THREE.Group;
  headMesh: THREE.Mesh;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  beakPivot: THREE.Group;
  beakMesh: THREE.Mesh;
  leftWingPivot: THREE.Group;
  leftWingMesh: THREE.Mesh;
  rightWingPivot: THREE.Group;
  rightWingPivotWrapper: THREE.Group;
  leftWingMeshWrapper: THREE.Group;
  tailPivot: THREE.Group;
  tailMesh: THREE.Mesh;
  speciesDetails: THREE.Group;
  bodyMaterial: THREE.MeshStandardMaterial;
  eyeMaterial: THREE.MeshStandardMaterial;
  beakMaterial: THREE.MeshStandardMaterial;
  wingMaterial: THREE.MeshStandardMaterial;
  tailMaterial: THREE.MeshStandardMaterial;
  detailMaterial: THREE.MeshStandardMaterial;
}

function createCurvedBeakGeometry(
  thickness: number,
  length: number,
  curvature: number,
  species: CompanionSpecies
): THREE.BufferGeometry {
  const segments = 12;
  const radialSegments = 8;
  const geometry = new THREE.ConeGeometry(thickness, length, radialSegments, segments);
  const posAttr = geometry.attributes.position;
  const positions = posAttr.array as Float32Array;

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    const t = Math.max(0, Math.min(1, (y + length / 2) / length));

    // Aggressive downward curve for hooked beaks
    const curveZ = -curvature * t * t * length;
    // Additional side curve for raven
    const sideCurve = species === 'COSMIC_RAVEN' ? -0.1 * t * t * x : 0;

    // Taper: wider base, thinner tip
    const taper = 1.0 - 0.5 * t;
    // Flatten to make blade-like
    const flatten = species === 'COSMIC_SWALLOW' ? 0.4 : species === 'STAR_FALCON' ? 0.5 : 0.6;

    positions[i] = x * taper * flatten;
    positions[i + 1] = y;
    positions[i + 2] = z * taper * 0.6 + curveZ + sideCurve;
  }

  geometry.computeVertexNormals();
  return geometry;
}

function createWingGeometry(span: number, species: CompanionSpecies): THREE.BufferGeometry {
  const chordRoot = species === 'ETHEREAL_OWL' ? 1.6 : species === 'STAR_FALCON' ? 0.9 : 1.3;
  const chordTip = species === 'ETHEREAL_OWL' ? 0.5 : species === 'STAR_FALCON' ? 0.15 : 0.25;
  const spanSegments = 16;
  const chordSegments = 6;
  const vertices: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= spanSegments; i++) {
    const t = i / spanSegments;
    const spanPos = t * span;
    const chord = chordRoot * (1 - t) + chordTip * t;
    const taper = 1.0 - t * 0.3;

    for (let j = 0; j <= chordSegments; j++) {
      const s = j / chordSegments;
      const x = (s - 0.5) * chord * taper;
      const y = Math.sin(t * Math.PI) * 0.15;
      const z = spanPos;

      // Wing camber (airfoil shape)
      const camber = Math.sin(s * Math.PI) * 0.08 * (1 - t);

      vertices.push(x, y + camber, z);
    }
  }

  for (let i = 0; i < spanSegments; i++) {
    for (let j = 0; j < chordSegments; j++) {
      const a = i * (chordSegments + 1) + j;
      const b = a + chordSegments + 1;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createTailGeometry(length: number, species: CompanionSpecies): THREE.BufferGeometry {
  const width = species === 'EMBER_PHOENIX' ? 0.8 : species === 'ETHEREAL_OWL' ? 0.7 : 0.5;
  const segments = 10;
  const vertices: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = t * length;
    const w = width * (1 - t) * (species === 'EMBER_PHOENIX' ? 1.2 : 1.0);

    // Fork for swallow
    const fork = species === 'COSMIC_SWALLOW' && t > 0.5 ? Math.sin((t - 0.5) * Math.PI * 2) * 0.15 : 0;

    vertices.push(-w, fork, z);
    vertices.push(0, 0, z);
    vertices.push(w, fork, z);
  }

  for (let i = 0; i < segments; i++) {
    const base = i * 3;
    const next = (i + 1) * 3;
    indices.push(base, next, base + 1);
    indices.push(base + 1, next, next + 1);
    indices.push(base + 1, next + 1, base + 2);
    indices.push(base + 2, next + 1, next + 2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addRavenDetails(group: THREE.Group, material: THREE.MeshStandardMaterial) {
  // Feather tufts on head
  for (let i = 0; i < 5; i++) {
    const tuft = new THREE.Mesh(
      new THREE.ConeGeometry(0.04, 0.12, 4),
      material
    );
    const angle = (i / 5) * Math.PI - Math.PI / 2;
    tuft.position.set(Math.sin(angle) * 0.25, 0.35, 0.1 + Math.cos(angle) * 0.1);
    tuft.rotation.x = -0.3;
    tuft.rotation.z = angle * 0.3;
    group.add(tuft);
  }
}

function addFalconDetails(group: THREE.Group, material: THREE.MeshStandardMaterial) {
  // Streamlined brow ridge
  const brow = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.06, 0.15),
    material
  );
  brow.position.set(0, 0.18, 0.22);
  group.add(brow);
}

function addOwlDetails(group: THREE.Group, material: THREE.MeshStandardMaterial) {
  // Facial disc - prominent feature of owls
  const discGeometry = new THREE.RingGeometry(0.28, 0.55, 32);
  const disc = new THREE.Mesh(discGeometry, material);
  disc.position.set(0, 0.05, 0.25);
  group.add(disc);

  // Ear tufts
  const leftTuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), material);
  leftTuft.position.set(-0.25, 0.42, 0.05);
  leftTuft.rotation.z = 0.2;
  group.add(leftTuft);

  const rightTuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), material);
  rightTuft.position.set(0.25, 0.42, 0.05);
  rightTuft.rotation.z = -0.2;
  group.add(rightTuft);
}

function addPhoenixDetails(group: THREE.Group, material: THREE.MeshStandardMaterial) {
  // Crest feathers
  for (let i = 0; i < 7; i++) {
    const feather = new THREE.Mesh(
      new THREE.ConeGeometry(0.03, 0.15, 4),
      material
    );
    const angle = (i - 3) * 0.15;
    feather.position.set(Math.sin(angle) * 0.15, 0.35 - Math.abs(angle) * 0.1, -0.05);
    feather.rotation.z = angle;
    feather.rotation.x = -0.4;
    group.add(feather);
  }
}

function addSwallowDetails(group: THREE.Group, material: THREE.MeshStandardMaterial) {
  // Sleek head, minimal detail
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.02, 0.22),
    material
  );
  stripe.position.set(0, 0.1, 0.15);
  group.add(stripe);
}

export function buildBird(species: CompanionSpecies, config: SpeciesConfig): BirdHierarchy {
  const birdGroup = new THREE.Group();
  const bodyPivot = new THREE.Group();
  birdGroup.add(bodyPivot);

  // Materials
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: config.colors.baseColor,
    emissive: config.colors.highlightColor,
    emissiveIntensity: 0.6,
    roughness: 0.35,
    metalness: 0.15,
  });

  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: config.colors.eyeColor,
    emissive: config.colors.eyeColor,
    emissiveIntensity: 1.5,
    roughness: 0.1,
    metalness: 0.8,
  });

  const beakMaterial = new THREE.MeshStandardMaterial({
    color: species === 'EMBER_PHOENIX' ? '#F0A030' : species === 'COSMIC_SWALLOW' ? '#1A6666' : '#3A3528',
    roughness: 0.25,
    metalness: 0.65,
  });

  const wingMaterial = new THREE.MeshStandardMaterial({
    color: config.colors.baseColor,
    emissive: config.colors.highlightColor,
    emissiveIntensity: 0.4,
    roughness: 0.4,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const tailMaterial = new THREE.MeshStandardMaterial({
    color: config.colors.baseColor,
    emissive: config.colors.highlightColor,
    emissiveIntensity: 0.5,
    roughness: 0.35,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const detailMaterial = new THREE.MeshStandardMaterial({
    color: config.colors.highlightColor,
    emissive: config.colors.highlightColor,
    emissiveIntensity: 0.8,
    roughness: 0.3,
    metalness: 0.2,
  });

  // Body
  const bodyGeometry = new THREE.SphereGeometry(0.5, 24, 18);
  bodyGeometry.scale(...config.geometry.bodyScale);
  const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
  bodyMesh.castShadow = true;
  bodyPivot.add(bodyMesh);

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.set(...config.geometry.headPosition);
  bodyPivot.add(headPivot);

  const headGeometry = new THREE.SphereGeometry(0.28, 20, 16);
  headGeometry.scale(...config.geometry.headScale);
  const headMesh = new THREE.Mesh(headGeometry, bodyMaterial);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Eyes
  const eyeSize = 0.06 * config.geometry.eyeSize;
  const eyeGeometry = new THREE.SphereGeometry(eyeSize, 16, 12);
  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.12 * config.geometry.eyeSize, 0.05, 0.2);
  headPivot.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.12 * config.geometry.eyeSize, 0.05, 0.2);
  headPivot.add(rightEye);

  // Beak
  const beakPivot = new THREE.Group();
  beakPivot.position.set(0, -0.02, 0.22);
  headPivot.add(beakPivot);

  const beakGeometry = createCurvedBeakGeometry(
    config.geometry.beakThickness,
    config.geometry.beakLength,
    config.geometry.beakCurvature,
    species
  );
  const beakMesh = new THREE.Mesh(beakGeometry, beakMaterial);
  beakMesh.rotation.x = Math.PI / 2;
  beakMesh.castShadow = true;
  beakPivot.add(beakMesh);

  // Wings
  const wingGeometry = createWingGeometry(config.geometry.wingSpan / 2, species);

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(0.35, 0.15, 0);
  bodyPivot.add(leftWingPivot);

  const leftWingMesh = new THREE.Mesh(wingGeometry, wingMaterial);
  leftWingMesh.castShadow = true;
  leftWingMesh.receiveShadow = true;

  // Wrapper for wing folding
  const leftWingMeshWrapper = new THREE.Group();
  leftWingMeshWrapper.add(leftWingMesh);
  // Offset mesh so pivot is at the wing root
  leftWingMesh.position.x = config.geometry.wingSpan / 4;
  leftWingPivot.add(leftWingMeshWrapper);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(-0.35, 0.15, 0);
  bodyPivot.add(rightWingPivot);

  const rightWingPivotWrapper = new THREE.Group();
  const rightWingMesh = new THREE.Mesh(wingGeometry, wingMaterial);
  rightWingMesh.scale.x = -1; // Mirror
  rightWingMesh.castShadow = true;
  rightWingMesh.receiveShadow = true;
  rightWingMesh.position.x = -config.geometry.wingSpan / 4;
  rightWingPivotWrapper.add(rightWingMesh);
  rightWingPivot.add(rightWingPivotWrapper);

  // Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.05, -0.55);
  bodyPivot.add(tailPivot);

  const tailGeometry = createTailGeometry(config.geometry.tailLength, species);
  const tailMesh = new THREE.Mesh(tailGeometry, tailMaterial);
  tailMesh.rotation.x = -Math.PI / 2;
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);

  // Species-specific details
  const speciesDetails = new THREE.Group();
  headPivot.add(speciesDetails);

  switch (species) {
    case 'COSMIC_RAVEN':
      addRavenDetails(speciesDetails, detailMaterial);
      break;
    case 'STAR_FALCON':
      addFalconDetails(speciesDetails, detailMaterial);
      break;
    case 'ETHEREAL_OWL':
      addOwlDetails(speciesDetails, detailMaterial);
      break;
    case 'EMBER_PHOENIX':
      addPhoenixDetails(speciesDetails, detailMaterial);
      break;
    case 'COSMIC_SWALLOW':
      addSwallowDetails(speciesDetails, detailMaterial);
      break;
  }

  return {
    birdGroup,
    bodyPivot,
    bodyMesh,
    headPivot,
    headMesh,
    leftEye,
    rightEye,
    beakPivot,
    beakMesh,
    leftWingPivot,
    leftWingMesh,
    rightWingPivot,
    rightWingPivotWrapper,
    leftWingMeshWrapper,
    tailPivot,
    tailMesh,
    speciesDetails,
    bodyMaterial,
    eyeMaterial,
    beakMaterial,
    wingMaterial,
    tailMaterial,
    detailMaterial,
  };
}
