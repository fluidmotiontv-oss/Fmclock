import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  Volume2,
  Layers,
  Eye,
  Sliders,
  Sparkles,
  Zap,
  Play,
  Pause,
  FastForward,
  Compass,
  Info,
  Globe,
} from 'lucide-react';
import { Dragon9Time, DeploymentNode } from '../types';
import { DEPLOYMENT_NODES, calculateDragon9Time } from '../lib/dragon9Engine';

interface Dragon9Clock3DProps {
  d9Time: Dragon9Time;
  selectedNode: DeploymentNode;
  onSelectNode?: (node: DeploymentNode) => void;
  className?: string;
}

type ThemeMode = 'gold' | 'cyber' | 'obsidian';
type CameraView = 'iso' | 'top' | 'front' | 'free';

export const Dragon9Clock3D: React.FC<Dragon9Clock3DProps> = ({
  d9Time,
  selectedNode,
  onSelectNode,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Interaction & Display State
  const [theme, setTheme] = useState<ThemeMode>('gold');
  const [cameraView, setCameraView] = useState<CameraView>('iso');
  const [isExploded, setIsExploded] = useState<boolean>(false);
  const [explodedElevation, setExplodedElevation] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1 = Realtime, 60 = 1m/s, 360 = 6m/s, 1440 = 24m/s
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [simulatedMinutes, setSimulatedMinutes] = useState<number | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [hoveredNodeInfo, setHoveredNodeInfo] = useState<string | null>(null);
  const [isHoveringCanvas, setIsHoveringCanvas] = useState<boolean>(false);

  // References for Three.js state
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const clockGroupRef = useRef<THREE.Group | null>(null);
  const handGroupRef = useRef<THREE.Group | null>(null);
  const nodesGroupRef = useRef<THREE.Group | null>(null);
  const gimbalRing1Ref = useRef<THREE.Mesh | null>(null);
  const gimbalRing2Ref = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const handPointLightRef = useRef<THREE.PointLight | null>(null);
  const nodeMeshesRef = useRef<{ id: number; mesh: THREE.Mesh; node: DeploymentNode }[]>([]);

  // Layer groups for exploded view animation
  const baseDialLayerRef = useRef<THREE.Group | null>(null);
  const markersLayerRef = useRef<THREE.Group | null>(null);
  const intermissionsLayerRef = useRef<THREE.Group | null>(null);
  const handLayerRef = useRef<THREE.Group | null>(null);
  const ringsLayerRef = useRef<THREE.Group | null>(null);

  // Mouse drag orbit controls state
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rotationAnglesRef = useRef<{ pitch: number; yaw: number }>({ pitch: 0.45, yaw: -0.35 });
  const targetZoomRef = useRef<number>(18);
  const currentZoomRef = useRef<number>(18);

  // Effective total minutes for dial hand angle
  const effectiveTotalMinutes = useMemo(() => {
    if (simulatedMinutes !== null) return simulatedMinutes;
    return d9Time.totalMinutes + d9Time.second / 60;
  }, [simulatedMinutes, d9Time]);

  // Handle simulation scrubber / tick loop
  useEffect(() => {
    if (playbackSpeed === 1 && !isPaused && simulatedMinutes === null) return;

    const interval = setInterval(() => {
      if (isPaused) return;
      setSimulatedMinutes((prev) => {
        const base = prev !== null ? prev : d9Time.totalMinutes + d9Time.second / 60;
        // In 1 second at playbackSpeed, advance speed / 60 minutes
        const next = (base + playbackSpeed / 20) % 1440;
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [playbackSpeed, isPaused, simulatedMinutes, d9Time]);

  // Reset to live sync
  const handleResetToLive = () => {
    setSimulatedMinutes(null);
    setPlaybackSpeed(1);
    setIsPaused(false);
  };

  // Color schemes based on Theme
  const themeColors = useMemo(() => {
    if (theme === 'cyber') {
      return {
        basePlate: 0x050811,
        rim: 0x06b6d4,
        accentGold: 0x00f5ff,
        middayZenith: 0x06b6d4,
        midnightReset: 0x8b5cf6,
        hand: 0x22d3ee,
        ticks: 0x0ea5e9,
        core: 0x0284c7,
        particle: 0x38bdf8,
        lightColor: 0x00f5ff,
      };
    } else if (theme === 'obsidian') {
      return {
        basePlate: 0x0f0f12,
        rim: 0x52525b,
        accentGold: 0xd4d4d8,
        middayZenith: 0xf59e0b,
        midnightReset: 0x6366f1,
        hand: 0xf4f4f5,
        ticks: 0x71717a,
        core: 0x27272a,
        particle: 0xa1a1aa,
        lightColor: 0xffffff,
      };
    }
    // Gold Standard (default)
    return {
      basePlate: 0x14120e,
      rim: 0xd97706,
      accentGold: 0xf59e0b,
      middayZenith: 0xfbbf24,
      midnightReset: 0x6366f1,
      hand: 0xfef08a,
      ticks: 0xfbbf24,
      core: 0x78350f,
      particle: 0xfcd34d,
      lightColor: 0xf59e0b,
    };
  }, [theme]);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    camera.position.set(0, 8, 16);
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
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfff3d6, 1.8);
    dirLight1.position.set(12, 20, 15);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x4338ca, 0.9);
    dirLight2.position.set(-15, -10, -10);
    scene.add(dirLight2);

    // Master Clock Group
    const masterClockGroup = new THREE.Group();
    clockGroupRef.current = masterClockGroup;
    scene.add(masterClockGroup);

    // Layer Groups for Exploded View
    const baseDialLayer = new THREE.Group();
    const markersLayer = new THREE.Group();
    const intermissionsLayer = new THREE.Group();
    const handLayer = new THREE.Group();
    const ringsLayer = new THREE.Group();
    const nodesGroup = new THREE.Group();

    baseDialLayerRef.current = baseDialLayer;
    markersLayerRef.current = markersLayer;
    intermissionsLayerRef.current = intermissionsLayer;
    handLayerRef.current = handLayer;
    ringsLayerRef.current = ringsLayer;
    nodesGroupRef.current = nodesGroup;

    masterClockGroup.add(baseDialLayer);
    masterClockGroup.add(markersLayer);
    masterClockGroup.add(intermissionsLayer);
    masterClockGroup.add(handLayer);
    masterClockGroup.add(ringsLayer);
    masterClockGroup.add(nodesGroup);

    // 1. BASE DIAL PLATTER
    const baseGeometry = new THREE.CylinderGeometry(6.4, 6.6, 0.4, 64);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: themeColors.basePlate,
      roughness: 0.35,
      metalness: 0.7,
    });
    const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
    baseMesh.receiveShadow = true;
    baseDialLayer.add(baseMesh);

    // Outer Golden / Metallic Bezel Ring
    const bezelGeometry = new THREE.TorusGeometry(6.5, 0.18, 16, 100);
    const bezelMaterial = new THREE.MeshStandardMaterial({
      color: themeColors.rim,
      roughness: 0.2,
      metalness: 0.9,
    });
    const bezelMesh = new THREE.Mesh(bezelGeometry, bezelMaterial);
    bezelMesh.rotation.x = Math.PI / 2;
    bezelMesh.position.y = 0.2;
    baseDialLayer.add(bezelMesh);

    // Inner Chrono Groove Ring
    const innerRingGeo = new THREE.RingGeometry(3.6, 3.68, 64);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: themeColors.rim,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRingMesh.rotation.x = -Math.PI / 2;
    innerRingMesh.position.y = 0.21;
    baseDialLayer.add(innerRingMesh);

    // 2. 26 RADIAL 54-MINUTE HOUR TICK PILLARS
    for (let i = 0; i < 26; i++) {
      const hourNum = i + 1;
      const startMin = hourNum <= 13 ? (hourNum - 1) * 54 : 720 + (hourNum - 14) * 54;
      const angle = (startMin / 1440) * Math.PI * 2;

      const isMajor = hourNum === 1 || hourNum === 14;
      const tickHeight = isMajor ? 0.35 : 0.2;
      const tickLength = isMajor ? 0.9 : 0.6;
      const tickWidth = isMajor ? 0.18 : 0.1;

      const tickGeo = new THREE.BoxGeometry(tickWidth, tickHeight, tickLength);
      const tickMat = new THREE.MeshStandardMaterial({
        color: isMajor ? themeColors.accentGold : themeColors.ticks,
        roughness: 0.25,
        metalness: 0.85,
        emissive: isMajor ? themeColors.accentGold : 0x000000,
        emissiveIntensity: isMajor ? 0.3 : 0,
      });

      const tickMesh = new THREE.Mesh(tickGeo, tickMat);
      // Position on perimeter
      const radius = 5.7;
      tickMesh.position.x = Math.cos(angle - Math.PI / 2) * radius;
      tickMesh.position.z = Math.sin(angle - Math.PI / 2) * radius;
      tickMesh.position.y = 0.25;
      tickMesh.rotation.y = -angle + Math.PI / 2;
      markersLayer.add(tickMesh);
    }

    // 3. MIDDAY & MIDNIGHT 18-MINUTE RESTORATIVE INTERMISSION CURVED SECTORS
    // Midday Zenith: minute 702 to 720 (18 min) -> angle: (702/1440)*2PI to (720/1440)*2PI
    const middayStartAngle = (702 / 1440) * Math.PI * 2 - Math.PI / 2;
    const middayArcLength = (18 / 1440) * Math.PI * 2;
    const middayGeo = new THREE.RingGeometry(5.2, 6.2, 32, 1, middayStartAngle, middayArcLength);
    const middayMat = new THREE.MeshStandardMaterial({
      color: themeColors.middayZenith,
      emissive: themeColors.middayZenith,
      emissiveIntensity: 0.8,
      side: THREE.DoubleSide,
      roughness: 0.1,
    });
    const middayMesh = new THREE.Mesh(middayGeo, middayMat);
    middayMesh.rotation.x = -Math.PI / 2;
    middayMesh.position.y = 0.22;
    intermissionsLayer.add(middayMesh);

    // Midnight Reset: minute 1422 to 1440 (18 min)
    const midnightStartAngle = (1422 / 1440) * Math.PI * 2 - Math.PI / 2;
    const midnightArcLength = (18 / 1440) * Math.PI * 2;
    const midnightGeo = new THREE.RingGeometry(5.2, 6.2, 32, 1, midnightStartAngle, midnightArcLength);
    const midnightMat = new THREE.MeshStandardMaterial({
      color: themeColors.midnightReset,
      emissive: themeColors.midnightReset,
      emissiveIntensity: 0.9,
      side: THREE.DoubleSide,
      roughness: 0.1,
    });
    const midnightMesh = new THREE.Mesh(midnightGeo, midnightMat);
    midnightMesh.rotation.x = -Math.PI / 2;
    midnightMesh.position.y = 0.22;
    intermissionsLayer.add(midnightMesh);

    // 4. 36 PLANETARY NODE SATELLITE BEACONS
    nodeMeshesRef.current = [];
    DEPLOYMENT_NODES.forEach((node) => {
      // Map node geodetic phase angle to radius 4.4 on the dial
      const phaseRad = (node.phaseAngleDeg * Math.PI) / 180 - Math.PI / 2;
      const radius = 4.4;

      const isZenithMaster = !!node.isZenithMaster;
      const nodeGeo = new THREE.SphereGeometry(isZenithMaster ? 0.18 : 0.11, 16, 16);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: isZenithMaster ? 0xf59e0b : 0x34d399,
        emissive: isZenithMaster ? 0xf59e0b : 0x10b981,
        emissiveIntensity: isZenithMaster ? 0.9 : 0.5,
        roughness: 0.2,
        metalness: 0.8,
      });

      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMesh.position.x = Math.cos(phaseRad) * radius;
      nodeMesh.position.z = Math.sin(phaseRad) * radius;
      nodeMesh.position.y = 0.32;
      nodesGroup.add(nodeMesh);

      nodeMeshesRef.current.push({
        id: node.id,
        mesh: nodeMesh,
        node,
      });
    });

    // 5. THE 3D DRAGON CHRONO HAND / POINTER
    const handGroup = new THREE.Group();
    handGroupRef.current = handGroup;
    handLayer.add(handGroup);

    // Center Core Hub
    const hubGeo = new THREE.CylinderGeometry(0.7, 0.8, 0.6, 32);
    const hubMat = new THREE.MeshStandardMaterial({
      color: themeColors.core,
      roughness: 0.2,
      metalness: 0.9,
      emissive: themeColors.accentGold,
      emissiveIntensity: 0.3,
    });
    const hubMesh = new THREE.Mesh(hubGeo, hubMat);
    hubMesh.position.y = 0.35;
    handGroup.add(hubMesh);

    // Stylized Tapered Chrono Needle
    const needleShape = new THREE.Shape();
    needleShape.moveTo(-0.16, 0);
    needleShape.lineTo(0.16, 0);
    needleShape.lineTo(0.04, 5.3);
    needleShape.lineTo(0, 5.6);
    needleShape.lineTo(-0.04, 5.3);
    needleShape.closePath();

    const extrudeSettings = {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    };
    const needleGeo = new THREE.ExtrudeGeometry(needleShape, extrudeSettings);
    const needleMat = new THREE.MeshStandardMaterial({
      color: themeColors.hand,
      emissive: themeColors.accentGold,
      emissiveIntensity: 0.6,
      roughness: 0.15,
      metalness: 0.95,
    });
    const needleMesh = new THREE.Mesh(needleGeo, needleMat);
    needleMesh.rotation.x = Math.PI / 2;
    needleMesh.position.y = 0.45;
    needleMesh.castShadow = true;
    handGroup.add(needleMesh);

    // Dynamic Point Light at Hand Tip
    const handPointLight = new THREE.PointLight(themeColors.lightColor, 2.2, 8);
    handPointLight.position.set(0, 0.8, 4.8);
    handGroup.add(handPointLight);
    handPointLightRef.current = handPointLight;

    // 6. DYNAMIC GIMBAL ASTROLABE RINGS (ARMILLARY TOROID)
    const ring1Geo = new THREE.TorusGeometry(7.2, 0.06, 16, 100);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: themeColors.rim,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.75,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ringsLayer.add(ring1Mesh);
    gimbalRing1Ref.current = ring1Mesh;

    const ring2Geo = new THREE.TorusGeometry(7.6, 0.05, 16, 100);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: themeColors.accentGold,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.6,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ringsLayer.add(ring2Mesh);
    gimbalRing2Ref.current = ring2Mesh;

    // 7. PARTICLES CELESTIAL AMBIENCE
    const particlesCount = 240;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i += 3) {
      const radius = 2 + Math.random() * 9;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 6;
      posArray[i] = Math.cos(angle) * radius;
      posArray[i + 1] = height;
      posArray[i + 2] = Math.sin(angle) * radius;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.07,
      color: themeColors.particle,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);
    particlesRef.current = particlesMesh;

    // Animation Render Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const renderLoop = () => {
      animationFrameId = requestAnimationFrame(renderLoop);
      const elapsedTime = clock.getElapsedTime();

      // Smooth Gimbal Oscillation
      if (gimbalRing1Ref.current) {
        gimbalRing1Ref.current.rotation.x = Math.sin(elapsedTime * 0.4) * 0.25;
        gimbalRing1Ref.current.rotation.y = elapsedTime * 0.2;
      }
      if (gimbalRing2Ref.current) {
        gimbalRing2Ref.current.rotation.x = Math.cos(elapsedTime * 0.3) * 0.35;
        gimbalRing2Ref.current.rotation.z = -elapsedTime * 0.15;
      }

      // Slowly rotate particle field
      if (particlesRef.current) {
        particlesRef.current.rotation.y = elapsedTime * 0.04;
      }

      // Smooth camera interpolation
      if (cameraRef.current) {
        // Damping towards target zoom
        currentZoomRef.current += (targetZoomRef.current - currentZoomRef.current) * 0.08;
        const zoom = currentZoomRef.current;

        // Determine camera target position based on view mode & drag
        let targetX = 0;
        let targetY = 0;
        let targetZ = 0;

        if (cameraView === 'top') {
          targetX = 0;
          targetY = zoom;
          targetZ = 0.001;
        } else if (cameraView === 'front') {
          targetX = 0;
          targetY = 2;
          targetZ = zoom;
        } else {
          // 'iso' or 'free' with user pitch and yaw
          const pitch = rotationAnglesRef.current.pitch;
          let yaw = rotationAnglesRef.current.yaw;
          if (autoRotate && !isDraggingRef.current && cameraView === 'iso') {
            yaw += elapsedTime * 0.08;
          }

          targetX = Math.sin(yaw) * Math.cos(pitch) * zoom;
          targetY = Math.sin(pitch) * zoom;
          targetZ = Math.cos(yaw) * Math.cos(pitch) * zoom;
        }

        cameraRef.current.position.x += (targetX - cameraRef.current.position.x) * 0.08;
        cameraRef.current.position.y += (targetY - cameraRef.current.position.y) * 0.08;
        cameraRef.current.position.z += (targetZ - cameraRef.current.position.z) * 0.08;
        cameraRef.current.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);
    };

    renderLoop();

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          camera.aspect = newW / newH;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(container);

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      renderer.dispose();
      scene.clear();
    };
  }, [theme, themeColors]);

  // Update Hand Rotation based on effectiveTotalMinutes
  useEffect(() => {
    if (!handGroupRef.current) return;
    // 1440 total minutes = 360 degrees = 2 * PI radians.
    // 0 min starts at Top (-Z), rotating clockwise in 3D (-Y rotation)
    const angleRad = (effectiveTotalMinutes / 1440) * Math.PI * 2;
    handGroupRef.current.rotation.y = -angleRad;
  }, [effectiveTotalMinutes]);

  // Update Highlight for Selected Node in 3D
  useEffect(() => {
    nodeMeshesRef.current.forEach(({ mesh, node }) => {
      const isSelected = node.id === selectedNode.id;
      const isMaster = !!node.isZenithMaster;

      const scale = isSelected ? 1.8 : isMaster ? 1.3 : 1.0;
      mesh.scale.set(scale, scale, scale);

      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        if (isSelected) {
          mesh.material.color.setHex(0xfbbf24);
          mesh.material.emissive.setHex(0xf59e0b);
          mesh.material.emissiveIntensity = 1.6;
        } else if (isMaster) {
          mesh.material.color.setHex(0xf59e0b);
          mesh.material.emissive.setHex(0xf59e0b);
          mesh.material.emissiveIntensity = 0.8;
        } else {
          mesh.material.color.setHex(0x34d399);
          mesh.material.emissive.setHex(0x10b981);
          mesh.material.emissiveIntensity = 0.5;
        }
      }
    });
  }, [selectedNode]);

  // Handle Exploded Layers Elevation Animation
  useEffect(() => {
    const targetZ = isExploded ? 1.0 : 0.0;
    const interval = setInterval(() => {
      setExplodedElevation((prev) => {
        const diff = targetZ - prev;
        if (Math.abs(diff) < 0.02) return targetZ;
        return prev + diff * 0.15;
      });
    }, 16);

    return () => clearInterval(interval);
  }, [isExploded]);

  useEffect(() => {
    if (markersLayerRef.current) markersLayerRef.current.position.y = explodedElevation * 0.6;
    if (intermissionsLayerRef.current) intermissionsLayerRef.current.position.y = explodedElevation * 1.2;
    if (nodesGroupRef.current) nodesGroupRef.current.position.y = explodedElevation * 1.8;
    if (handLayerRef.current) handLayerRef.current.position.y = explodedElevation * 2.5;
    if (ringsLayerRef.current) ringsLayerRef.current.position.y = explodedElevation * 3.2;
  }, [explodedElevation]);

  // Mouse Orbit Drag Controls
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    setAutoRotate(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) {
      // Raycasting node hover
      if (canvasRef.current && cameraRef.current && sceneRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);

        const meshes = nodeMeshesRef.current.map((n) => n.mesh);
        const intersects = raycaster.intersectObjects(meshes);

        if (intersects.length > 0) {
          const hitMesh = intersects[0].object as THREE.Mesh;
          const found = nodeMeshesRef.current.find((n) => n.mesh === hitMesh);
          if (found) {
            const d9 = calculateDragon9Time(new Date(), found.node.nzOffsetDelta);
            setHoveredNodeInfo(`${found.node.name} (${found.node.code}) • ${d9.displayString}`);
          }
        } else {
          setHoveredNodeInfo(null);
        }
      }
      return;
    }

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    rotationAnglesRef.current.yaw -= deltaX * 0.008;
    rotationAnglesRef.current.pitch = Math.max(
      0.1,
      Math.min(Math.PI / 2 - 0.05, rotationAnglesRef.current.pitch + deltaY * 0.008)
    );

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    targetZoomRef.current = Math.max(8, Math.min(30, targetZoomRef.current + e.deltaY * 0.015));
  };

  // Touch Support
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

    rotationAnglesRef.current.yaw -= deltaX * 0.01;
    rotationAnglesRef.current.pitch = Math.max(
      0.1,
      Math.min(Math.PI / 2 - 0.05, rotationAnglesRef.current.pitch + deltaY * 0.01)
    );

    previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
  };

  // Calculate current simulated time readout
  const simulatedDisplay = useMemo(() => {
    const mins = Math.floor(effectiveTotalMinutes);
    const secs = Math.floor((effectiveTotalMinutes - mins) * 60);

    // Check intermissions
    if (mins >= 702 && mins < 720) {
      return {
        label: 'MIDDAY ZENITH REST',
        time: `${mins - 702}m / 18m Rest`,
        isIntermission: true,
      };
    }
    if (mins >= 1422 && mins < 1440) {
      return {
        label: 'MIDNIGHT HARMONIC RESET',
        time: `${mins - 1422}m / 18m Reset`,
        isIntermission: true,
      };
    }

    let h = 1;
    let m = mins;
    if (mins < 702) {
      h = Math.floor(mins / 54) + 1;
      m = mins % 54;
    } else {
      const adjusted = mins - 18;
      h = Math.floor(adjusted / 54) + 1;
      m = adjusted % 54;
    }

    return {
      label: `HOUR ${String(h).padStart(2, '0')} / 26`,
      time: `H${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      isIntermission: false,
    };
  }, [effectiveTotalMinutes]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[480px] sm:h-[560px] md:h-[620px] bg-gradient-to-b from-neutral-950 via-neutral-900/90 to-neutral-950 rounded-2xl border border-amber-500/30 overflow-hidden select-none shadow-2xl flex flex-col justify-between ${className}`}
      onMouseEnter={() => setIsHoveringCanvas(true)}
      onMouseLeave={() => setIsHoveringCanvas(false)}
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

      {/* Top HUD Floating Controls Bar */}
      <div className="relative z-10 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 pointer-events-auto bg-gradient-to-b from-neutral-950/80 to-transparent">
        {/* Title & Badge */}
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
            <Compass className="w-4 h-4 animate-spin" style={{ animationDuration: '18s' }} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                Interactive 3D WebGL Chrono-Astrolabe
              </span>
            </div>
            <h3 className="text-sm font-black text-white font-['Syne']">
              Dragon 9 Celestial Timepiece
            </h3>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 font-mono text-xs">
          {/* Camera Angles Selector */}
          <div className="flex items-center bg-neutral-900/90 border border-neutral-800 rounded-xl p-0.5">
            <button
              onClick={() => {
                setCameraView('iso');
                setAutoRotate(false);
              }}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                cameraView === 'iso' ? 'bg-amber-500 text-neutral-950' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Perspective 45°
            </button>
            <button
              onClick={() => {
                setCameraView('top');
                setAutoRotate(false);
              }}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                cameraView === 'top' ? 'bg-amber-500 text-neutral-950' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Top Dial
            </button>
            <button
              onClick={() => {
                setCameraView('front');
                setAutoRotate(false);
              }}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                cameraView === 'front' ? 'bg-amber-500 text-neutral-950' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Horizon
            </button>
          </div>

          {/* Theme Selector */}
          <div className="flex items-center bg-neutral-900/90 border border-neutral-800 rounded-xl p-0.5">
            <button
              onClick={() => setTheme('gold')}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                theme === 'gold' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-neutral-400 hover:text-white'
              }`}
              title="Titanium Gold Theme"
            >
              Gold
            </button>
            <button
              onClick={() => setTheme('cyber')}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                theme === 'cyber' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-neutral-400 hover:text-white'
              }`}
              title="Cyber Neon Cyan Theme"
            >
              Cyber
            </button>
            <button
              onClick={() => setTheme('obsidian')}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                theme === 'obsidian' ? 'bg-neutral-800 text-white border border-neutral-700' : 'text-neutral-400 hover:text-white'
              }`}
              title="Obsidian Stealth Theme"
            >
              Obsidian
            </button>
          </div>

          {/* Exploded Architecture Toggle */}
          <button
            onClick={() => setIsExploded(!isExploded)}
            className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
              isExploded
                ? 'bg-amber-500 text-neutral-950 border-amber-400 shadow-md shadow-amber-500/20'
                : 'bg-neutral-900/90 text-neutral-300 hover:text-white border-neutral-800'
            }`}
            title="Separate 3D dial layers into exploded view"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isExploded ? 'Collapse 3D' : 'Explode 3D Layers'}</span>
          </button>

          {/* Auto Rotate */}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-1.5 rounded-xl border text-[10px] font-bold transition-all ${
              autoRotate
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : 'bg-neutral-900/90 text-neutral-400 border-neutral-800'
            }`}
            title={autoRotate ? 'Pause Orbit' : 'Auto Orbit'}
          >
            <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '12s' }} />
          </button>
        </div>
      </div>

      {/* Floating Center / Hovered Node Tooltip */}
      {hoveredNodeInfo && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-xl bg-neutral-950/90 border border-amber-500/40 text-amber-300 font-mono text-xs shadow-xl backdrop-blur-md animate-fadeIn flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-emerald-400" />
          <span>{hoveredNodeInfo}</span>
        </div>
      )}

      {/* Floating Real-Time Temporal Telemetry HUD (Left Side) */}
      <div className="relative z-10 p-3 sm:p-4 pointer-events-none flex flex-col sm:flex-row items-end sm:items-center justify-between gap-3 bg-gradient-to-t from-neutral-950/90 to-transparent">
        <div className="bg-neutral-950/90 backdrop-blur-md border border-neutral-800 p-3 sm:p-4 rounded-xl font-mono text-xs max-w-xs shadow-xl pointer-events-auto">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider">
              {simulatedDisplay.label}
            </span>
            {simulatedMinutes !== null && (
              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold">
                SIMULATION {playbackSpeed}X
              </span>
            )}
          </div>
          <div className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
            {simulatedDisplay.time}
          </div>
          <div className="text-[10px] text-neutral-400 mt-1 flex items-center justify-between">
            <span>Observer: <strong className="text-amber-300">{selectedNode.name}</strong></span>
            <span>Angle: <strong className="text-emerald-400">{((effectiveTotalMinutes / 1440) * 360).toFixed(1)}°</strong></span>
          </div>
        </div>

        {/* Playback Simulation / Scrubber Controls (Right Side) */}
        <div className="bg-neutral-950/90 backdrop-blur-md border border-neutral-800 p-2.5 sm:p-3 rounded-xl font-mono text-xs shadow-xl pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-neutral-400 uppercase">Temporal Engine:</span>
            {simulatedMinutes !== null && (
              <button
                onClick={handleResetToLive}
                className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] font-bold hover:bg-emerald-500/30 transition-colors"
              >
                Return to Live Sync
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Play/Pause */}
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`p-1.5 rounded-lg border text-xs ${
                isPaused ? 'bg-amber-500 text-neutral-950 font-bold' : 'bg-neutral-900 border-neutral-800 text-neutral-300'
              }`}
              title={isPaused ? 'Resume' : 'Pause'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            {/* Speeds */}
            {[
              { label: '1x (Live)', speed: 1 },
              { label: '60x', speed: 60 },
              { label: '360x', speed: 360 },
              { label: '1440x', speed: 1440 },
            ].map(({ label, speed }) => (
              <button
                key={speed}
                onClick={() => {
                  setPlaybackSpeed(speed);
                  setIsPaused(false);
                  if (speed !== 1 && simulatedMinutes === null) {
                    setSimulatedMinutes(d9Time.totalMinutes + d9Time.second / 60);
                  }
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                  playbackSpeed === speed && !isPaused
                    ? 'bg-amber-500 text-neutral-950 border-amber-400 shadow-sm'
                    : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Interactive Scrub Slider for Full 1,440 Minute Day */}
          <div className="flex items-center gap-2 pt-1 border-t border-neutral-800/80">
            <span className="text-[9px] text-neutral-500">0m</span>
            <input
              type="range"
              min="0"
              max="1440"
              step="1"
              value={effectiveTotalMinutes}
              onChange={(e) => {
                setSimulatedMinutes(parseFloat(e.target.value));
                setIsPaused(true);
              }}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-[9px] text-neutral-500">1440m</span>
          </div>
        </div>
      </div>
    </div>
  );
};
