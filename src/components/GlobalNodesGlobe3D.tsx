import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  Globe,
  Radio,
  Activity,
  Layers,
  Sparkles,
  Zap,
  RotateCcw,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Maximize2,
  Sliders,
  Filter,
  Clock,
  ArrowRight,
  ShieldCheck,
  Signal,
} from 'lucide-react';
import { DeploymentNode } from '../types';
import { DEPLOYMENT_NODES, calculateDragon9Time } from '../lib/dragon9Engine';

// Accurate Latitudes & Longitudes for all 36 Planetary Deployment Nodes
export const NODE_COORDINATES: Record<number, { lat: number; lon: number }> = {
  1: { lat: -37.3882, lon: 174.7222 }, // NZ-PW: Port Waikato ("pee dub"), NZ (Zenith Master)
  2: { lat: -33.8688, lon: 151.2093 }, // AU-SYD: Sydney / Byron Bay, Australia
  3: { lat: 35.6762, lon: 139.6503 },  // JP-TYO: Tokyo, Japan
  4: { lat: 37.5665, lon: 126.9780 },  // KR-SEL: Seoul, South Korea
  5: { lat: 1.3521, lon: 103.8198 },   // SG-SIN: Singapore
  6: { lat: -8.4095, lon: 115.1889 },  // ID-DPS: Bali, Indonesia
  7: { lat: 13.7563, lon: 100.5018 },  // TH-BKK: Bangkok, Thailand
  8: { lat: 19.0760, lon: 72.8777 },   // IN-BOM: Mumbai, India
  9: { lat: 25.2048, lon: 55.2708 },   // AE-DXB: Dubai, UAE
  10: { lat: -33.9249, lon: 18.4241 }, // ZA-CPT: Cape Town, South Africa
  11: { lat: -1.2921, lon: 36.8219 },  // KE-NBO: Nairobi, Kenya
  12: { lat: 30.0444, lon: 31.2357 },  // EG-CAI: Cairo, Egypt
  13: { lat: 37.9838, lon: 23.7275 },  // GR-ATH: Athens, Greece
  14: { lat: 52.5200, lon: 13.4050 },  // DE-BER: Berlin, Germany
  15: { lat: 48.8566, lon: 2.3522 },   // FR-PAR: Paris, France
  16: { lat: 51.5074, lon: -0.1278 },  // GB-LON: London, UK
  17: { lat: 64.1466, lon: -21.9426 }, // IS-KEF: Reykjavik, Iceland
  18: { lat: -23.5505, lon: -46.6333 },// BR-SAO: São Paulo, Brazil
  19: { lat: -34.6037, lon: -58.3816 },// AR-BUE: Buenos Aires, Argentina
  20: { lat: -33.4489, lon: -70.6693 },// CL-SCL: Santiago, Chile
  21: { lat: 40.7128, lon: -74.0060 }, // US-NYC: New York, USA
  22: { lat: 41.8781, lon: -87.6298 }, // US-CHI: Chicago, USA
  23: { lat: 39.7392, lon: -104.9903 },// US-DEN: Denver, USA
  24: { lat: 34.0522, lon: -118.2437 },// US-LAX: Los Angeles, USA
  25: { lat: 49.2827, lon: -123.1207 },// CA-YVR: Vancouver, Canada
  26: { lat: 19.4326, lon: -99.1332 }, // MX-MEX: Mexico City, Mexico
  27: { lat: 4.7110, lon: -74.0721 },  // CO-BOG: Bogotá, Colombia
  28: { lat: 21.3069, lon: -157.8583 },// US-HNL: Honolulu, Hawaii
  29: { lat: -17.5516, lon: -149.5584 },// PF-PPT: Tahiti, French Polynesia
  30: { lat: -18.1248, lon: 178.4501 },// FJ-SUV: Suva, Fiji
  31: { lat: 59.9139, lon: 10.7522 },  // NO-OSL: Oslo, Norway
  32: { lat: 41.3879, lon: 2.1699 },   // ES-BCN: Barcelona, Spain
  33: { lat: 41.9028, lon: 12.4964 },  // IT-ROM: Rome, Italy
  34: { lat: 41.0082, lon: 28.9784 },  // TR-IST: Istanbul, Turkey
  35: { lat: 6.5244, lon: 3.3792 },    // NG-LOS: Lagos, Nigeria
  36: { lat: 31.2304, lon: 121.4737 }, // CN-SHG: Shanghai, China
};

export type NodeHealthTier = 'MASTER' | 'OPTIMAL' | 'NOMINAL' | 'STABLE' | 'CALIBRATING';

export interface NodeHealthInfo {
  tier: NodeHealthTier;
  label: string;
  colorHex: number;
  colorTailwind: string;
  packetLoss: string;
  jitter: string;
}

export function getNodeHealthInfo(node: DeploymentNode): NodeHealthInfo {
  if (node.isZenithMaster) {
    return {
      tier: 'MASTER',
      label: 'ZENITH MASTER ANCHOR',
      colorHex: 0xf59e0b, // Amber Gold
      colorTailwind: 'text-amber-400 bg-amber-500/20 border-amber-500/40',
      packetLoss: '0.00%',
      jitter: '0.1 ms',
    };
  }
  if (node.latencyMs < 50) {
    return {
      tier: 'OPTIMAL',
      label: 'OPTIMAL (<50ms)',
      colorHex: 0x10b981, // Emerald Green
      colorTailwind: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40',
      packetLoss: '0.00%',
      jitter: '0.4 ms',
    };
  }
  if (node.latencyMs <= 100) {
    return {
      tier: 'NOMINAL',
      label: 'NOMINAL (50-100ms)',
      colorHex: 0x06b6d4, // Cyan
      colorTailwind: 'text-cyan-400 bg-cyan-500/20 border-cyan-500/40',
      packetLoss: '0.01%',
      jitter: '1.2 ms',
    };
  }
  if (node.latencyMs <= 160) {
    return {
      tier: 'STABLE',
      label: 'STABLE (100-160ms)',
      colorHex: 0x818cf8, // Indigo
      colorTailwind: 'text-indigo-400 bg-indigo-500/20 border-indigo-500/40',
      packetLoss: '0.02%',
      jitter: '2.5 ms',
    };
  }
  return {
    tier: 'CALIBRATING',
    label: 'EXTENDED (>160ms)',
    colorHex: 0xfb923c, // Orange / Alert
    colorTailwind: 'text-orange-400 bg-orange-500/20 border-orange-500/40',
    packetLoss: '0.04%',
    jitter: '4.1 ms',
  };
}

// Convert Geographic Lat/Lon to 3D Spherical Vector3
export function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Generate procedural Canvas Texture for stylized high-tech Globe with continent dots and meridians
function createEarthGlobeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep space ocean background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#040711');
  bgGrad.addColorStop(0.5, '#020409');
  bgGrad.addColorStop(1, '#040711');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Holographic Latitude & Longitude Coordinate Lines
  ctx.lineWidth = 1.0;
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.12)';

  // Longitudes (every 15 degrees = 24 segments)
  for (let x = 0; x <= canvas.width; x += canvas.width / 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Latitudes (every 15 degrees)
  for (let y = 0; y <= canvas.height; y += canvas.height / 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Highlight Equator & Prime Meridian
  ctx.lineWidth = 2.0;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();

  // Port Waikato Zenith Meridian (174.7° E)
  const pwX = ((174.7222 + 180) / 360) * canvas.width;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
  ctx.beginPath();
  ctx.moveTo(pwX, 0);
  ctx.lineTo(pwX, canvas.height);
  ctx.stroke();

  // Draw simplified high-tech continent clusters / dot matrix
  const continentBoxes = [
    { minLat: 15, maxLat: 70, minLon: -165, maxLon: -55 },
    { minLat: -55, maxLat: 12, minLon: -80, maxLon: -35 },
    { minLat: 36, maxLat: 70, minLon: -10, maxLon: 40 },
    { minLat: -35, maxLat: 37, minLon: -18, maxLon: 52 },
    { minLat: 5, maxLat: 75, minLon: 40, maxLon: 150 },
    { minLat: -45, maxLat: -10, minLon: 110, maxLon: 178 },
  ];

  ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
  for (const box of continentBoxes) {
    const startX = ((box.minLon + 180) / 360) * canvas.width;
    const endX = ((box.maxLon + 180) / 360) * canvas.width;
    const startY = ((90 - box.maxLat) / 180) * canvas.height;
    const endY = ((90 - box.minLat) / 180) * canvas.height;

    for (let x = startX; x < endX; x += 16) {
      for (let y = startY; y < endY; y += 16) {
        if (Math.sin(x * 0.05) * Math.cos(y * 0.05) > -0.2) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

interface HoveredNodeData {
  node: DeploymentNode;
  health: NodeHealthInfo;
  screenPos: { x: number; y: number };
}

interface GlobalNodesGlobe3DProps {
  selectedNode: DeploymentNode;
  onSelectNode: (node: DeploymentNode) => void;
  filterRegion?: string;
  searchTerm?: string;
}

export const GlobalNodesGlobe3D: React.FC<GlobalNodesGlobe3DProps> = ({
  selectedNode,
  onSelectNode,
  filterRegion = 'ALL',
  searchTerm = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Interactive controls state
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [rotationSpeed, setRotationSpeed] = useState<number>(1);
  const [showMeshArcs, setShowMeshArcs] = useState<boolean>(true);
  const [selectedHealthFilter, setSelectedHealthFilter] = useState<string>('ALL');
  const [hoveredNode, setHoveredNode] = useState<HoveredNodeData | null>(null);
  const [now, setNow] = useState<Date>(new Date());

  // Clock ticker for real-time tooltip precision
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Three.js instances refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const nodesGroupRef = useRef<THREE.Group | null>(null);
  const arcsGroupRef = useRef<THREE.Group | null>(null);
  const pulseRingsRef = useRef<THREE.Mesh[]>([]);

  // Node Meshes reference for raycasting and dynamic updates
  const nodePinsRef = useRef<
    {
      node: DeploymentNode;
      pinMesh: THREE.Mesh;
      hitMesh: THREE.Mesh;
      pulseRing: THREE.Mesh;
      lightBeam: THREE.Mesh;
      health: NodeHealthInfo;
      worldPos: THREE.Vector3;
    }[]
  >([]);

  // Animated Signal Packets travelling along Great-Circle Arcs
  const signalPacketsRef = useRef<{ mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; progress: number; speed: number }[]>([]);

  // Mouse / Touch orbit controls state
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetRotationRef = useRef<{ x: number; y: number }>({ x: 0.25, y: -2.8 }); // Initially focused towards Oceania / NZ
  const currentRotationRef = useRef<{ x: number; y: number }>({ x: 0.25, y: -2.8 });
  const targetZoomRef = useRef<number>(14.5);
  const currentZoomRef = useRef<number>(14.5);

  const GLOBE_RADIUS = 5.2;

  // Initialize Three.js WebGL Globe Scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    const width = container.clientWidth || 700;
    const height = container.clientHeight || 520;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 2, 14.5);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfef08a, 1.8);
    dirLight1.position.set(15, 20, 15);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x06b6d4, 1.2);
    dirLight2.position.set(-15, -10, -10);
    scene.add(dirLight2);

    // Master Globe Group
    const globeGroup = new THREE.Group();
    globeGroupRef.current = globeGroup;
    scene.add(globeGroup);

    // 1. THE 3D PLANETARY SPHERE GLOBE
    const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const globeTex = createEarthGlobeTexture();
    const globeMat = new THREE.MeshStandardMaterial({
      map: globeTex,
      color: 0x050813,
      emissive: 0x040817,
      emissiveIntensity: 0.8,
      roughness: 0.6,
      metalness: 0.4,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);

    // 2. ATMOSPHERIC OUTER GLOW HALO
    const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.15, 48, 48);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosMesh);

    // 3. ORBITAL EQUATORIAL & ZENITH RINGS
    const ringGeo = new THREE.RingGeometry(GLOBE_RADIUS * 1.08, GLOBE_RADIUS * 1.09, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    globeGroup.add(ringMesh);

    // 4. NODES GROUP & 36 COLOR-CODED CONNECTION HEALTH PINS
    const nodesGroup = new THREE.Group();
    nodesGroupRef.current = nodesGroup;
    globeGroup.add(nodesGroup);

    // 5. INTER-NODE GREAT-CIRCLE MESH SIGNAL ARCS GROUP
    const arcsGroup = new THREE.Group();
    arcsGroupRef.current = arcsGroup;
    globeGroup.add(arcsGroup);

    nodePinsRef.current = [];
    pulseRingsRef.current = [];
    signalPacketsRef.current = [];

    // Master Zenith anchor coordinate (Port Waikato, NZ)
    const zenithCoords = NODE_COORDINATES[1];
    const zenithPos = latLonToVector3(zenithCoords.lat, zenithCoords.lon, GLOBE_RADIUS);

    DEPLOYMENT_NODES.forEach((node) => {
      const coords = NODE_COORDINATES[node.id] || { lat: 0, lon: 0 };
      const health = getNodeHealthInfo(node);
      const pos = latLonToVector3(coords.lat, coords.lon, GLOBE_RADIUS);
      const normal = pos.clone().normalize();

      // Pin Head (Spherical Beacon)
      const pinRadius = node.isZenithMaster ? 0.16 : 0.09;
      const pinGeo = new THREE.SphereGeometry(pinRadius, 16, 16);
      const pinMat = new THREE.MeshStandardMaterial({
        color: health.colorHex,
        emissive: health.colorHex,
        emissiveIntensity: node.isZenithMaster ? 1.6 : 0.9,
        roughness: 0.2,
        metalness: 0.9,
      });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.12)));
      nodesGroup.add(pinMesh);

      // Invisible larger hit-sphere for responsive raycasting & hover
      const hitGeo = new THREE.SphereGeometry(0.38, 12, 12);
      const hitMat = new THREE.MeshBasicMaterial({
        visible: false,
      });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.copy(pinMesh.position);
      nodesGroup.add(hitMesh);

      // Vertical Light Beam Marker extending outwards from globe
      const beamHeight = node.isZenithMaster ? 1.0 : 0.45;
      const beamGeo = new THREE.CylinderGeometry(0.015, 0.03, beamHeight, 8);
      const beamMat = new THREE.MeshBasicMaterial({
        color: health.colorHex,
        transparent: true,
        opacity: node.isZenithMaster ? 0.85 : 0.55,
      });
      const beamMesh = new THREE.Mesh(beamGeo, beamMat);
      beamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      beamMesh.position.copy(pos.clone().add(normal.clone().multiplyScalar(beamHeight / 2)));
      nodesGroup.add(beamMesh);

      // Surface Pulse Wave Ring
      const pulseGeo = new THREE.RingGeometry(0.08, 0.15, 24);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: health.colorHex,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
      });
      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      pulseMesh.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.02)));
      pulseMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      nodesGroup.add(pulseMesh);
      pulseRingsRef.current.push(pulseMesh);

      nodePinsRef.current.push({
        node,
        pinMesh,
        hitMesh,
        pulseRing: pulseMesh,
        lightBeam: beamMesh,
        health,
        worldPos: pos.clone(),
      });

      // Great-Circle Quadratic Bezier Arcs to Zenith Master (Port Waikato)
      if (!node.isZenithMaster) {
        const midPoint = new THREE.Vector3().addVectors(zenithPos, pos).multiplyScalar(0.5);
        const distance = zenithPos.distanceTo(pos);
        const elevation = GLOBE_RADIUS + Math.min(3.2, distance * 0.45);
        midPoint.normalize().multiplyScalar(elevation);

        const curve = new THREE.QuadraticBezierCurve3(zenithPos, midPoint, pos);
        const points = curve.getPoints(36);
        const arcGeo = new THREE.BufferGeometry().setFromPoints(points);

        const arcMat = new THREE.LineBasicMaterial({
          color: health.colorHex,
          transparent: true,
          opacity: 0.22,
          linewidth: 1,
        });
        const arcLine = new THREE.Line(arcGeo, arcMat);
        arcsGroup.add(arcLine);

        // Animated Signal Photon / Packet traversing the arc
        const packetGeo = new THREE.SphereGeometry(0.04, 8, 8);
        const packetMat = new THREE.MeshBasicMaterial({
          color: health.colorHex,
        });
        const packetMesh = new THREE.Mesh(packetGeo, packetMat);
        arcsGroup.add(packetMesh);

        signalPacketsRef.current.push({
          mesh: packetMesh,
          curve,
          progress: Math.random(),
          speed: 0.003 + (1 / Math.max(10, node.latencyMs)) * 0.08,
        });
      }
    });

    // 6. BACKGROUND CELESTIAL STAR PARTICLES
    const starCount = 350;
    const starArray = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const radius = 18 + Math.random() * 25;
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = Math.cbrt(Math.random()) * radius;
      const sinPhi = Math.sin(phi);
      starArray[i] = r * sinPhi * Math.cos(theta);
      starArray[i + 1] = r * sinPhi * Math.sin(theta);
      starArray[i + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starArray, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.06,
      transparent: true,
      opacity: 0.6,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Animation & Render Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      const elapsedTime = clock.getElapsedTime();

      // Auto-Rotation
      if (autoRotate && !isDraggingRef.current) {
        targetRotationRef.current.y -= 0.003 * rotationSpeed;
      }

      // Smooth interpolation for Globe Rotations
      currentRotationRef.current.x += (targetRotationRef.current.x - currentRotationRef.current.x) * 0.08;
      currentRotationRef.current.y += (targetRotationRef.current.y - currentRotationRef.current.y) * 0.08;

      if (globeGroupRef.current) {
        globeGroupRef.current.rotation.x = currentRotationRef.current.x;
        globeGroupRef.current.rotation.y = currentRotationRef.current.y;
      }

      // Smooth Camera Zoom interpolation
      currentZoomRef.current += (targetZoomRef.current - currentZoomRef.current) * 0.08;
      if (cameraRef.current) {
        cameraRef.current.position.z = currentZoomRef.current;
      }

      // Animate Surface Pulse Rings
      pulseRingsRef.current.forEach((ring, idx) => {
        const pulse = ((elapsedTime * 1.5 + idx * 0.2) % 1.5) / 1.5;
        const scale = 1 + pulse * 2.2;
        ring.scale.set(scale, scale, 1);
        if (ring.material instanceof THREE.MeshBasicMaterial) {
          ring.material.opacity = Math.max(0, 0.7 * (1 - pulse));
        }
      });

      // Animate Signal Packets moving along Great-Circle Curves
      signalPacketsRef.current.forEach((packet) => {
        packet.progress = (packet.progress + packet.speed) % 1.0;
        const pt = packet.curve.getPoint(packet.progress);
        packet.mesh.position.copy(pt);
      });

      renderer.render(scene, camera);
    };

    render();

    // Resize Handler
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          camera.aspect = newW / newH;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      renderer.dispose();
      scene.clear();
    };
  }, []);

  // Update Visual State for Selected Node & Filters
  useEffect(() => {
    nodePinsRef.current.forEach(({ node, pinMesh, pulseRing, lightBeam, health }) => {
      const isSelected = node.id === selectedNode.id;
      const isHovered = hoveredNode?.node.id === node.id;
      const matchesSearch =
        !searchTerm ||
        node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRegion =
        filterRegion === 'ALL' || node.region.toLowerCase().includes(filterRegion.toLowerCase());
      const matchesHealth =
        selectedHealthFilter === 'ALL' || health.tier === selectedHealthFilter;

      const isVisible = matchesSearch && matchesRegion && matchesHealth;

      // Adjust Scale and Opacity based on filter state and hover state
      let targetScale = isSelected ? 2.4 : isHovered ? 2.0 : isVisible ? 1.0 : 0.3;
      pinMesh.scale.set(targetScale, targetScale, targetScale);

      if (pinMesh.material instanceof THREE.MeshStandardMaterial) {
        if (isSelected) {
          pinMesh.material.color.setHex(0xfbbf24);
          pinMesh.material.emissive.setHex(0xf59e0b);
          pinMesh.material.emissiveIntensity = 2.4;
        } else if (isHovered) {
          pinMesh.material.color.setHex(0xffffff);
          pinMesh.material.emissive.setHex(health.colorHex);
          pinMesh.material.emissiveIntensity = 2.2;
        } else if (isVisible) {
          pinMesh.material.color.setHex(health.colorHex);
          pinMesh.material.emissive.setHex(health.colorHex);
          pinMesh.material.emissiveIntensity = node.isZenithMaster ? 1.6 : 0.9;
        } else {
          pinMesh.material.color.setHex(0x334155);
          pinMesh.material.emissive.setHex(0x1e293b);
          pinMesh.material.emissiveIntensity = 0.1;
        }
      }

      if (lightBeam.material instanceof THREE.MeshBasicMaterial) {
        lightBeam.material.opacity = isSelected ? 1.0 : isHovered ? 0.95 : isVisible ? 0.6 : 0.1;
      }
      if (pulseRing.material instanceof THREE.MeshBasicMaterial) {
        pulseRing.visible = isVisible;
      }
    });
  }, [selectedNode, hoveredNode, filterRegion, searchTerm, selectedHealthFilter]);

  // Toggle Signal Arcs visibility
  useEffect(() => {
    if (arcsGroupRef.current) {
      arcsGroupRef.current.visible = showMeshArcs;
    }
  }, [showMeshArcs]);

  // Center Globe onto a selected node
  const focusOnNode = (node: DeploymentNode) => {
    const coords = NODE_COORDINATES[node.id];
    if (!coords) return;

    const latRad = (coords.lat * Math.PI) / 180;
    const lonRad = (coords.lon * Math.PI) / 180;

    targetRotationRef.current = {
      x: latRad * 0.7,
      y: -lonRad - Math.PI / 2,
    };
    targetZoomRef.current = 12.0;
    setAutoRotate(false);
  };

  // Mouse & Touch Drag Controls
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    setAutoRotate(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    // Check Raycasting hover on nodes
    if (canvasRef.current && cameraRef.current && globeGroupRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef.current);

      // Test hit against both visual pinMeshes and invisible larger hitMeshes
      const meshesToTest = nodePinsRef.current.flatMap((item) => [item.hitMesh, item.pinMesh]);
      const intersects = raycaster.intersectObjects(meshesToTest);

      if (intersects.length > 0 && !isDraggingRef.current) {
        const hitObj = intersects[0].object as THREE.Mesh;
        const found = nodePinsRef.current.find(
          (item) => item.hitMesh === hitObj || item.pinMesh === hitObj
        );
        if (found) {
          // Verify that node is on the front-facing hemisphere of Earth
          const worldPos = new THREE.Vector3();
          found.pinMesh.getWorldPosition(worldPos);
          const camPos = cameraRef.current.position;
          const toCam = new THREE.Vector3().subVectors(camPos, worldPos).normalize();
          const nodeNormal = worldPos.clone().normalize();

          // Only hover if front-facing relative to camera view
          if (nodeNormal.dot(toCam) > -0.05) {
            setHoveredNode({
              node: found.node,
              health: found.health,
              screenPos: { x: e.clientX - rect.left, y: e.clientY - rect.top },
            });
            return;
          }
        }
      }

      if (!isDraggingRef.current) {
        setHoveredNode(null);
      }
    }

    if (!isDraggingRef.current) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    targetRotationRef.current.y += deltaX * 0.006;
    targetRotationRef.current.x = Math.max(
      -Math.PI / 2.2,
      Math.min(Math.PI / 2.2, targetRotationRef.current.x + deltaY * 0.006)
    );

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    if (!isDraggingRef.current) {
      if (hoveredNode) {
        onSelectNode(hoveredNode.node);
        focusOnNode(hoveredNode.node);
      }
    }
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    targetZoomRef.current = Math.max(7.5, Math.min(22, targetZoomRef.current + e.deltaY * 0.012));
  };

  // Touch Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      setAutoRotate(false);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - previousMousePositionRef.current.x;
    const deltaY = e.touches[0].clientY - previousMousePositionRef.current.y;

    targetRotationRef.current.y += deltaX * 0.008;
    targetRotationRef.current.x = Math.max(
      -Math.PI / 2.2,
      Math.min(Math.PI / 2.2, targetRotationRef.current.x + deltaY * 0.008)
    );

    previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
  };

  // Health summary counters
  const healthStats = useMemo(() => {
    let optimal = 0;
    let nominal = 0;
    let stable = 0;
    let extended = 0;

    DEPLOYMENT_NODES.forEach((node) => {
      const h = getNodeHealthInfo(node);
      if (h.tier === 'MASTER' || h.tier === 'OPTIMAL') optimal++;
      else if (h.tier === 'NOMINAL') nominal++;
      else if (h.tier === 'STABLE') stable++;
      else extended++;
    });

    return { optimal, nominal, stable, extended };
  }, []);

  // Hovered node D9 calculations
  const hoveredNodeTime = useMemo(() => {
    if (!hoveredNode) return null;
    return calculateDragon9Time(now, hoveredNode.node.nzOffsetDelta);
  }, [hoveredNode, now]);

  return (
    <div
      ref={containerRef}
      id="global-nodes-webgl-globe"
      className="relative w-full h-[540px] sm:h-[620px] bg-gradient-to-b from-neutral-950 via-neutral-900/95 to-neutral-950 rounded-2xl border border-amber-500/30 overflow-hidden select-none shadow-2xl flex flex-col justify-between"
      onMouseLeave={() => setHoveredNode(null)}
    >
      {/* 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing z-0"
      />

      {/* Top Floating Control Bar */}
      <div className="relative z-10 p-4 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-neutral-950/95 via-neutral-950/60 to-transparent pointer-events-auto backdrop-blur-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-inner">
            <Globe className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                Dragon 9 Planetary Mesh // WebGL 3D Globe
              </span>
            </div>
            <h3 className="text-base font-black text-white font-['Syne'] flex items-center gap-2">
              <span>36 Planetary Nodes & Connection Health</span>
            </h3>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* Quick Regional Focus Presets */}
          <div className="flex items-center bg-neutral-900/90 border border-neutral-800 rounded-xl p-0.5 shadow-md">
            <button
              id="globe-focus-zenith"
              onClick={() => {
                focusOnNode(DEPLOYMENT_NODES[0]); // Port Waikato
                onSelectNode(DEPLOYMENT_NODES[0]);
              }}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-1"
              title="Focus Zenith Master (Port Waikato, NZ)"
            >
              <Compass className="w-3 h-3 text-amber-400" />
              <span>Zenith Anchor</span>
            </button>
            <button
              id="globe-focus-americas"
              onClick={() => {
                targetRotationRef.current = { x: 0.4, y: 1.2 };
                targetZoomRef.current = 14.5;
                setAutoRotate(false);
              }}
              className="px-2 py-1 rounded-lg text-[10px] font-bold text-neutral-400 hover:text-white transition-all"
            >
              Americas
            </button>
            <button
              id="globe-focus-eur-afr"
              onClick={() => {
                targetRotationRef.current = { x: 0.35, y: -0.2 };
                targetZoomRef.current = 14.5;
                setAutoRotate(false);
              }}
              className="px-2 py-1 rounded-lg text-[10px] font-bold text-neutral-400 hover:text-white transition-all"
            >
              Europe/Africa
            </button>
            <button
              id="globe-focus-apac"
              onClick={() => {
                targetRotationRef.current = { x: 0.2, y: -1.9 };
                targetZoomRef.current = 14.5;
                setAutoRotate(false);
              }}
              className="px-2 py-1 rounded-lg text-[10px] font-bold text-neutral-400 hover:text-white transition-all"
            >
              Asia-Pacific
            </button>
          </div>

          {/* Toggle Mesh Arcs */}
          <button
            id="btn-toggle-mesh-arcs"
            onClick={() => setShowMeshArcs(!showMeshArcs)}
            className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all shadow-md ${
              showMeshArcs
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-cyan-500/10'
                : 'bg-neutral-900/90 text-neutral-400 border-neutral-800'
            }`}
            title="Toggle signal routing mesh arcs"
          >
            <Zap className="w-3 h-3" />
            <span className="hidden sm:inline">Mesh Arcs</span>
          </button>

          {/* Auto Rotation Toggle */}
          <button
            id="btn-toggle-auto-rotate"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-1.5 rounded-xl border text-[10px] font-bold transition-all shadow-md ${
              autoRotate
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-emerald-500/10'
                : 'bg-neutral-900/90 text-neutral-400 border-neutral-800'
            }`}
            title={autoRotate ? 'Pause Globe Rotation' : 'Start Auto Orbit'}
          >
            <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '14s' }} />
          </button>
        </div>
      </div>

      {/* ENHANCED HOVER-OVER TOOLTIP FOR 3D GLOBE NODES */}
      {hoveredNode && hoveredNodeTime && (
        <div
          id={`node-tooltip-${hoveredNode.node.id}`}
          className="absolute z-30 pointer-events-auto p-4 rounded-2xl bg-neutral-950/95 border border-amber-500/50 shadow-2xl backdrop-blur-xl font-mono text-xs w-80 sm:w-96 transition-all animate-in fade-in zoom-in-95 duration-150 ring-1 ring-white/10"
          style={{
            // Smart bounding clamp so the tooltip remains fully visible on screen
            left: `${Math.min(
              (containerRef.current?.clientWidth || 700) - 340,
              Math.max(16, hoveredNode.screenPos.x - 160)
            )}px`,
            top: `${
              hoveredNode.screenPos.y > 280
                ? Math.max(64, hoveredNode.screenPos.y - 250)
                : Math.min(
                    (containerRef.current?.clientHeight || 520) - 260,
                    hoveredNode.screenPos.y + 20
                  )
            }px`,
          }}
        >
          {/* Header: Node Name, Badges & Zenith Indicator */}
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-neutral-800">
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-mono font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Node #{String(hoveredNode.node.id).padStart(2, '0')}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                  {hoveredNode.node.code}
                </span>
                {hoveredNode.node.isZenithMaster && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-neutral-950 border border-amber-400 animate-pulse">
                    ZENITH MASTER
                  </span>
                )}
              </div>
              <h4 className="text-base font-black text-white font-['Syne'] mt-1 leading-tight">
                {hoveredNode.node.name}
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {hoveredNode.node.country} • {hoveredNode.node.region}
              </p>
            </div>

            {/* Signal Indicator Icon */}
            <div className={`p-2 rounded-xl border flex items-center justify-center ${hoveredNode.health.colorTailwind}`}>
              <Signal className="w-4 h-4" />
            </div>
          </div>

          {/* Telemetry Grid: Current Latency Value & Connection Health */}
          <div className="grid grid-cols-2 gap-2 my-2.5">
            {/* Latency Metric */}
            <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800/80 flex flex-col justify-between">
              <span className="text-[10px] text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                <Activity className="w-3 h-3 text-amber-400" />
                Current Latency
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-lg font-black text-white font-['Syne']">
                  {hoveredNode.node.latencyMs}
                </span>
                <span className="text-xs text-amber-400 font-bold">ms</span>
              </div>
              <span className={`text-[9px] font-bold mt-1 px-1.5 py-0.2 rounded inline-block w-fit ${hoveredNode.health.colorTailwind}`}>
                {hoveredNode.health.label}
              </span>
            </div>

            {/* Connection Jitter & Loss */}
            <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800/80 flex flex-col justify-between">
              <span className="text-[10px] text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Signal Stability
              </span>
              <div className="mt-1 space-y-0.5 text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Packet Loss:</span>
                  <span className="text-emerald-400 font-bold">{hoveredNode.health.packetLoss}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Jitter:</span>
                  <span className="text-cyan-400 font-bold">{hoveredNode.health.jitter}</span>
                </div>
              </div>
              <span className="text-[9px] text-neutral-400 mt-1 block">
                Status: <strong className="text-emerald-400">100% ONLINE</strong>
              </span>
            </div>
          </div>

          {/* Localized Dragon 9 Time & Time Offset Details */}
          <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/10 via-neutral-900/90 to-neutral-950 border border-amber-500/30 mb-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-amber-400 uppercase tracking-wider font-bold flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" />
                Localized Dragon 9 Time
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                54-Min Hours
              </span>
            </div>

            {/* Localized D9 Display */}
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black text-amber-300 font-mono tracking-tight">
                {hoveredNodeTime.displayString}
              </span>
              <span className="text-xs font-bold text-neutral-300">
                H{hoveredNodeTime.hour} : M{hoveredNodeTime.minute.toString().padStart(2, '0')}
              </span>
            </div>

            {/* Localized Offset Delta Details */}
            <div className="mt-2 pt-2 border-t border-amber-500/20 grid grid-cols-2 gap-2 text-[10px]">
              <div>
                <span className="text-neutral-400 block text-[9px]">D9 Zenith Offset:</span>
                <span className="text-white font-bold">
                  {hoveredNode.node.nzOffsetDelta === 0 ? (
                    <span className="text-amber-300">0.0 D9h (Prime Anchor)</span>
                  ) : (
                    <span>
                      {hoveredNode.node.nzOffsetDelta > 0 ? `+${hoveredNode.node.nzOffsetDelta}` : hoveredNode.node.nzOffsetDelta} Solar Hrs
                      <span className="text-neutral-400 font-normal"> ({hoveredNode.node.nzOffsetDelta * 60}m)</span>
                    </span>
                  )}
                </span>
              </div>
              <div className="text-right">
                <span className="text-neutral-400 block text-[9px]">Phase Angle Shift:</span>
                <span className="text-cyan-300 font-bold">
                  {hoveredNode.node.phaseAngleDeg.toFixed(1)}° Harmonic
                </span>
              </div>
            </div>
          </div>

          {/* Quick Click-to-Select Action Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectNode(hoveredNode.node);
              focusOnNode(hoveredNode.node);
            }}
            className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer active:scale-98"
          >
            <span>Set as Active Observer Node</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bottom Floating Telemetry & Connection Health Legend Bar */}
      <div className="relative z-10 p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3 bg-gradient-to-t from-neutral-950/95 via-neutral-950/60 to-transparent pointer-events-none">
        {/* Active Node Observer Telemetry Card */}
        <div className="p-3 sm:p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 font-mono text-xs max-w-sm backdrop-blur-md shadow-xl pointer-events-auto">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider">
              Selected Observer Node:
            </span>
            {selectedNode.isZenithMaster && (
              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold">
                ZENITH MASTER
              </span>
            )}
          </div>
          <div className="text-base sm:text-lg font-black text-white font-['Syne'] flex items-center gap-2">
            <span>{selectedNode.name}</span>
            <span className="text-xs font-mono text-amber-400">[{selectedNode.code}]</span>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-neutral-800/80 text-[11px]">
            <div>
              <span className="text-neutral-500 block text-[9px]">D9 Synchronized Time</span>
              <span className="text-amber-400 font-bold">
                {calculateDragon9Time(now, selectedNode.nzOffsetDelta).displayString}
              </span>
            </div>
            <div>
              <span className="text-neutral-500 block text-[9px]">Signal Latency & Health</span>
              <span className="text-emerald-400 font-bold">
                {selectedNode.latencyMs}ms ({getNodeHealthInfo(selectedNode).label})
              </span>
            </div>
          </div>
        </div>

        {/* Connection Health Interactive Filter Legend */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-neutral-950/90 border border-neutral-800 font-mono text-xs backdrop-blur-md shadow-xl pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center justify-between text-[10px] text-neutral-400 uppercase">
            <span>Mesh Health Legend:</span>
            <span>36/36 Nodes Live</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSelectedHealthFilter('ALL')}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                selectedHealthFilter === 'ALL'
                  ? 'bg-amber-500 text-neutral-950 border-amber-400'
                  : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
              }`}
            >
              All (36)
            </button>
            <button
              onClick={() => setSelectedHealthFilter('OPTIMAL')}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 transition-all ${
                selectedHealthFilter === 'OPTIMAL'
                  ? 'bg-emerald-500 text-neutral-950 border-emerald-400 font-black'
                  : 'bg-neutral-900 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>Optimal ({healthStats.optimal})</span>
            </button>
            <button
              onClick={() => setSelectedHealthFilter('NOMINAL')}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 transition-all ${
                selectedHealthFilter === 'NOMINAL'
                  ? 'bg-cyan-500 text-neutral-950 border-cyan-400 font-black'
                  : 'bg-neutral-900 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/10'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              <span>Nominal ({healthStats.nominal})</span>
            </button>
            <button
              onClick={() => setSelectedHealthFilter('STABLE')}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 transition-all ${
                selectedHealthFilter === 'STABLE'
                  ? 'bg-indigo-500 text-white border-indigo-400 font-black'
                  : 'bg-neutral-900 text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/10'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
              <span>Stable ({healthStats.stable})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalNodesGlobe3D;
