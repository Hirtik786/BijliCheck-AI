import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface HeroEnergyCanvasProps {
  onInteract?: () => void;
}

export const HeroEnergyCanvas: React.FC<HeroEnergyCanvasProps> = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Check reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;

    // Check WebGL availability
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGL(false);
        return;
      }
    } catch {
      setHasWebGL(false);
      return;
    }

    const container = containerRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 520;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0.4, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Group for meter and floating elements
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // --- 1. 3D Smart Electricity Meter (Precision Silver / Light Chassis) ---
    const meterGroup = new THREE.Group();
    meterGroup.position.set(-0.6, 0, 0);
    mainGroup.add(meterGroup);

    // Meter Housing (Precision Engineered Light Brushed Aluminum Casing)
    const housingGeo = new THREE.BoxGeometry(2.4, 3.2, 0.9);
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0xeef2f6,
      roughness: 0.28,
      metalness: 0.75,
    });
    const housingMesh = new THREE.Mesh(housingGeo, housingMat);
    meterGroup.add(housingMesh);

    // Bevel Edge Lines (Electric Sky Blue)
    const edgeGeo = new THREE.EdgesGeometry(housingGeo);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.5 });
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    meterGroup.add(edgeLines);

    // Glass Screen Plate
    const screenGeo = new THREE.BoxGeometry(1.9, 1.3, 0.08);
    const screenMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f2744,
      roughness: 0.08,
      metalness: 0.3,
      transmission: 0.8,
      transparent: true,
      opacity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0.5, 0.48);
    meterGroup.add(screenMesh);

    // LCD Digital Display Face (Canvas Texture - High Contrast Backlit Panel)
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 512;
    lcdCanvas.height = 256;
    const lcdCtx = lcdCanvas.getContext('2d')!;

    const drawLcd = (time: number) => {
      // High-tech Deep Cobalt Digital Display
      lcdCtx.fillStyle = '#0a1a30';
      lcdCtx.fillRect(0, 0, 512, 256);

      // Subtle cyan grid lines
      lcdCtx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      lcdCtx.lineWidth = 1.5;
      for (let x = 0; x < 512; x += 32) {
        lcdCtx.beginPath();
        lcdCtx.moveTo(x, 0);
        lcdCtx.lineTo(x, 256);
        lcdCtx.stroke();
      }

      // Meter Title
      lcdCtx.fillStyle = '#38bdf8';
      lcdCtx.font = 'bold 20px monospace';
      lcdCtx.fillText('BIJLICHECK AI SMART METER', 28, 42);

      // kWh Reading
      lcdCtx.fillStyle = '#38bdf8';
      lcdCtx.font = 'bold 62px monospace';
      const kwhValue = (218.0 + Math.sin(time * 1.5) * 0.2).toFixed(1);
      lcdCtx.fillText(`${kwhValue} kWh`, 28, 120);

      // Status Indicator with soft glow container
      const glowFactor = (Math.sin(time * 2.2) + 1) / 2;
      lcdCtx.save();
      lcdCtx.fillStyle = `rgba(34, 197, 94, ${0.12 + glowFactor * 0.12})`;
      lcdCtx.strokeStyle = `rgba(34, 197, 94, ${0.4 + glowFactor * 0.35})`;
      lcdCtx.lineWidth = 1.5;
      if (typeof lcdCtx.roundRect === 'function') {
        lcdCtx.beginPath();
        lcdCtx.roundRect(24, 142, 464, 38, 6);
        lcdCtx.fill();
        lcdCtx.stroke();
      } else {
        lcdCtx.fillRect(24, 142, 464, 38);
        lcdCtx.strokeRect(24, 142, 464, 38);
      }

      // Luminous verified reading text
      lcdCtx.shadowColor = 'rgba(34, 197, 94, 0.85)';
      lcdCtx.shadowBlur = 8 + glowFactor * 6;
      lcdCtx.fillStyle = '#22c55e';
      lcdCtx.font = 'bold 22px sans-serif';
      lcdCtx.fillText('● AUDIT VERIFIED [NEPRA A1-R]', 36, 168);
      lcdCtx.restore();

      // Voltage & Frequency ticker
      lcdCtx.fillStyle = '#f59e0b';
      lcdCtx.font = 'bold 18px monospace';
      lcdCtx.fillText('228.4 V  |  50.02 Hz  |  PF 0.98', 28, 212);
    };

    drawLcd(0);
    const lcdTexture = new THREE.CanvasTexture(lcdCanvas);
    const lcdMat = new THREE.MeshBasicMaterial({ map: lcdTexture });
    const lcdMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), lcdMat);
    lcdMesh.position.set(0, 0.5, 0.53);
    meterGroup.add(lcdMesh);

    // Glowing Pulse LED (High frequency pulse indicator)
    const ledGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.set(0.75, 1.2, 0.48);
    meterGroup.add(ledMesh);

    // Second Status LED (Green)
    const ledGreenGeo = new THREE.SphereGeometry(0.06, 16, 16);
    const ledGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const ledGreenMesh = new THREE.Mesh(ledGreenGeo, ledGreenMat);
    ledGreenMesh.position.set(0.55, 1.2, 0.48);
    meterGroup.add(ledGreenMesh);

    // Soft Verified Reading Glow Light
    const verifiedLight = new THREE.PointLight(0x22c55e, 0.8, 3.0);
    verifiedLight.position.set(0, 0.5, 0.8);
    meterGroup.add(verifiedLight);

    // Metallic Spinning Disc Simulation (Lower Chamber)
    const discGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.05, 32);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0xcfd8dc,
      metalness: 0.92,
      roughness: 0.18,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.rotation.x = Math.PI / 2;
    discMesh.position.set(0, -0.65, 0.48);
    meterGroup.add(discMesh);

    // Red calibration notch on disc
    const notchGeo = new THREE.BoxGeometry(0.08, 0.25, 0.07);
    const notchMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const notchMesh = new THREE.Mesh(notchGeo, notchMat);
    notchMesh.position.set(0.4, 0, 0);
    discMesh.add(notchMesh);

    // --- 2. Floating Electricity Bill Plane (Crisp Light Authentic Document) ---
    const billGroup = new THREE.Group();
    billGroup.position.set(1.5, 0.3, 0.7);
    billGroup.rotation.y = -0.32;
    mainGroup.add(billGroup);

    // Hologram Sheet Canvas (Clean White Document with crisp borders and colors)
    const billCanvas = document.createElement('canvas');
    billCanvas.width = 512;
    billCanvas.height = 720;
    const bCtx = billCanvas.getContext('2d')!;

    const drawBillHolo = () => {
      // Crisp white bill background with subtle drop shadow border
      bCtx.fillStyle = '#ffffff';
      bCtx.fillRect(0, 0, 512, 720);

      // Outer sky blue border
      bCtx.strokeStyle = '#0284c7';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(8, 8, 496, 704);

      // K-Electric Header Banner (Golden Amber & Deep Slate)
      bCtx.fillStyle = '#f8fafc';
      bCtx.fillRect(10, 10, 492, 110);

      bCtx.fillStyle = '#d97706';
      bCtx.font = 'bold 28px sans-serif';
      bCtx.fillText('⚡ K-ELECTRIC BILL AUDIT', 32, 52);

      bCtx.fillStyle = '#475569';
      bCtx.font = '16px monospace';
      bCtx.fillText('ACCOUNT: 0400000457537', 32, 82);
      bCtx.fillText('CONSUMER: AJAZ RASOOL | SEP-2026', 32, 104);

      // Divider line
      bCtx.strokeStyle = '#e2e8f0';
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.moveTo(28, 128);
      bCtx.lineTo(484, 128);
      bCtx.stroke();

      // Calculation Breakdown (Crisp typography)
      bCtx.fillStyle = '#0f172a';
      bCtx.font = 'bold 22px monospace';
      bCtx.fillText('UNITS BILLED: 218 kWh', 32, 175);
      bCtx.font = '18px monospace';
      bCtx.fillStyle = '#334155';
      bCtx.fillText('BASE COST:     PKR 7,215.80', 32, 215);
      bCtx.fillText('FIXED (2 kW):  PKR   700.00', 32, 245);
      bCtx.fillText('TAXES & DUTY:  PKR 1,794.44', 32, 275);
      bCtx.fillText('TOTAL DUE:     PKR 10,732.00', 32, 305);

      // Verified Banner Box
      bCtx.fillStyle = '#ecfdf5';
      bCtx.fillRect(28, 335, 456, 125);
      bCtx.strokeStyle = '#10b981';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(28, 335, 456, 125);

      bCtx.fillStyle = '#059669';
      bCtx.font = 'bold 22px sans-serif';
      bCtx.fillText('✓ 100% MATHEMATICALLY VERIFIED', 48, 375);
      bCtx.fillStyle = '#047857';
      bCtx.font = 'bold 18px monospace';
      bCtx.fillText('OVERCHARGE DETECTED: PKR 0.00', 48, 410);
      bCtx.fillText('STATUS: VERIFIED (NO ERROR)', 48, 438);

      // Barcode
      bCtx.fillStyle = '#0f172a';
      for (let i = 0; i < 36; i++) {
        const x = 40 + i * 12;
        const w = (i % 3 === 0) ? 6 : 3;
        bCtx.fillRect(x, 500, w, 55);
      }
      bCtx.fillStyle = '#64748b';
      bCtx.font = '14px monospace';
      bCtx.fillText('0400000457537-SEP2026-NEPRA-A1R', 40, 580);

      // Footer branding
      bCtx.fillStyle = '#0284c7';
      bCtx.font = 'bold 16px sans-serif';
      bCtx.fillText('BijliCheck AI Deterministic Audit Engine', 40, 640);
    };

    drawBillHolo();
    const billTexture = new THREE.CanvasTexture(billCanvas);
    const billPlaneGeo = new THREE.PlaneGeometry(1.8, 2.5);
    const billPlaneMat = new THREE.MeshBasicMaterial({
      map: billTexture,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
    });
    const billMesh = new THREE.Mesh(billPlaneGeo, billPlaneMat);
    billGroup.add(billMesh);

    // Glowing Neon Energy Rings (Electric Sky & Amber)
    const ringGeo = new THREE.TorusGeometry(2.3, 0.022, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.55 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 3;
    mainGroup.add(ringMesh);

    const ring2Geo = new THREE.TorusGeometry(2.6, 0.018, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.5 });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.y = Math.PI / 4;
    mainGroup.add(ring2Mesh);

    // --- 3. Dynamic Electric Spark Particle Cloud ---
    const particleCount = 350;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorChoices = [
      new THREE.Color(0x0284c7), // Sky Blue
      new THREE.Color(0x0ea5e9), // Light Sky
      new THREE.Color(0xf59e0b), // Amber Spark
      new THREE.Color(0x10b981), // Emerald
    ];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

      const c = colorChoices[Math.floor(Math.random() * colorChoices.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.07,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 1.2);
    fillLight.position.set(-4, 3, 3);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x0284c7, 2.5, 10);
    rimLight.position.set(-3, -2, 2);
    scene.add(rimLight);

    // Mouse Tracking for Interactive Parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    window.addEventListener('mousemove', onMouseMove);

    // Resize Handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();
    let frameCount = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse lerp
      targetX += (mouseX * 0.45 - targetX) * 0.05;
      targetY += (mouseY * 0.35 - targetY) * 0.05;

      // Group overall parallax and subtle float
      mainGroup.rotation.y = targetX * 0.75;
      mainGroup.rotation.x = -targetY * 0.45;
      mainGroup.position.y = Math.sin(elapsedTime * 1.0) * 0.08;

      // 1. Subtle, continuous rotation for the 3D electricity meter
      meterGroup.rotation.y = Math.sin(elapsedTime * 0.45) * 0.12 + Math.cos(elapsedTime * 0.22) * 0.04;
      meterGroup.rotation.x = Math.sin(elapsedTime * 0.35) * 0.035;
      meterGroup.rotation.z = Math.cos(elapsedTime * 0.4) * 0.015;

      // 2. Gentle floating motion for the audit report beside the meter
      billGroup.position.y = 0.3 + Math.sin(elapsedTime * 0.85) * 0.08;
      billGroup.position.x = 1.5 + Math.sin(elapsedTime * 0.5) * 0.03;
      billGroup.rotation.y = -0.32 + Math.sin(elapsedTime * 0.65) * 0.04;
      billGroup.rotation.z = Math.sin(elapsedTime * 0.55 + 0.5) * 0.025;
      billGroup.rotation.x = Math.cos(elapsedTime * 0.7) * 0.02;

      // Spinning calibration disc
      discMesh.rotation.z += 0.035;

      // Blinking Pulse LED (Every 1.2 seconds)
      const ledIntensity = (Math.sin(elapsedTime * 5.0) > 0.7) ? 1.0 : 0.15;
      (ledMesh.material as THREE.MeshBasicMaterial).color.setHex(ledIntensity > 0.5 ? 0xff0055 : 0x4a0418);

      // 3. Soft glow effect when the meter displays verified reading
      const glowPulse = 0.5 + Math.sin(elapsedTime * 2.2) * 0.35;
      verifiedLight.intensity = Math.max(0.2, glowPulse);
      const greenScale = 1.0 + Math.sin(elapsedTime * 2.2) * 0.12;
      ledGreenMesh.scale.set(greenScale, greenScale, greenScale);

      // 4. Slow, smooth movement for blue and yellow energy paths
      ringMesh.rotation.z = elapsedTime * 0.14;
      ringMesh.rotation.x = (Math.PI / 3) + Math.sin(elapsedTime * 0.4) * 0.05;
      ringMesh.rotation.y = Math.cos(elapsedTime * 0.35) * 0.04;

      ring2Mesh.rotation.z = -elapsedTime * 0.11;
      ring2Mesh.rotation.y = (Math.PI / 4) + Math.sin(elapsedTime * 0.38 + 1.2) * 0.05;
      ring2Mesh.rotation.x = Math.cos(elapsedTime * 0.42) * 0.035;

      // Particles slow drift
      particleSystem.rotation.y = elapsedTime * 0.04;
      particleSystem.rotation.x = elapsedTime * 0.02;

      // Smooth LCD display refresh for glowing verified indicator (every 3 frames ~ 20fps)
      if (frameCount % 3 === 0) {
        drawLcd(elapsedTime);
        lcdTexture.needsUpdate = true;
      }
      frameCount++;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [prefersReducedMotion]);

  // Fallback if WebGL unavailable or reduced motion enabled
  if (!hasWebGL || prefersReducedMotion) {
    return (
      <div className="relative w-full h-[460px] flex items-center justify-center">
        <div className="relative p-8 rounded-3xl bg-white/95 border border-sky-200 shadow-xl backdrop-blur-xl text-center space-y-4 max-w-md">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-500/10 border border-amber-400 flex items-center justify-center text-amber-500 text-3xl font-mono shadow-inner">
            ⚡
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-wide">AI Smart Electricity Audit Meter</h3>
          <p className="text-xs text-slate-600">
            Real-time NEPRA SRO tariff verification & multi-tier late payment surcharge engine.
          </p>
          <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-sm font-semibold">
            218 kWh &bull; Verified: PKR 10,732 &bull; Overcharge: PKR 0.00
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-[480px] sm:h-[540px] cursor-grab active:cursor-grabbing select-none"
      title="Interactive 3D Electricity Meter & Holographic Bill — Move mouse to explore"
    >
      {/* Interactive Badge Hint */}
      <div className="absolute top-4 right-4 z-10 pointer-events-none px-3 py-1 rounded-full bg-white/90 border border-sky-200 text-[11px] font-mono text-sky-800 backdrop-blur-md flex items-center gap-1.5 shadow-md">
        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
        Interactive 3D Meter &bull; Move mouse
      </div>
    </div>
  );
};
