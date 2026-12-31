import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type {
  CameraPreset,
  RimStyle,
  StageFinish,
  StageLighting,
  StageMode,
} from '../data/wickleinData';
import { buildPrecisionAssembly } from '../three/buildPrecisionAssembly';
import { createProceduralTextureSet } from '../three/proceduralTextures';

interface PrecisionStage3DProps {
  mode: StageMode;
  exploded: number; // 0..1
  finish: StageFinish;
  rimStyle: RimStyle;
  lighting: StageLighting;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  autoRotate: boolean;
}

// Pre-allocated math helpers at module scope (zero GC in render loop)
const _camDesiredPos = new THREE.Vector3();
const _camDesiredLook = new THREE.Vector3();

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  // Crisp front 3/4 view elevated cleanly above the bottom dock
  atelier: { pos: [4.65, 2.72, 8.15], target: [-1.18, 1.66, 0.08] },
  bremse: { pos: [3.3, 2.48, 4.45], target: [0.22, 2.08, 0.2] },
  achse: { pos: [0.65, 2.32, 8.2], target: [-0.95, 1.72, 0.18] },
  getriebe: { pos: [-4.65, 2.85, -4.55], target: [0.0, 2.08, -0.52] },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function PrecisionStage3D({
  mode,
  exploded,
  finish,
  rimStyle,
  lighting,
  cameraPreset,
  cameraTrigger,
  autoRotate,
}: PrecisionStage3DProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    mode,
    exploded,
    finish,
    rimStyle,
    lighting,
    cameraPreset,
    autoRotate,
    cameraTransitionActive: false,
    reducedMotion: false,
    pointerX: 0,
    pointerY: 0,
    isDragging: false,
  });

  stateRef.current.mode = mode;
  stateRef.current.exploded = exploded;
  stateRef.current.finish = finish;
  stateRef.current.rimStyle = rimStyle;
  stateRef.current.lighting = lighting;
  stateRef.current.autoRotate = autoRotate;

  const finishCallbackRef = useRef<((f: StageFinish) => void) | null>(null);
  const rimStyleCallbackRef = useRef<((r: RimStyle) => void) | null>(null);

  useEffect(() => {
    finishCallbackRef.current?.(finish);
  }, [finish]);

  useEffect(() => {
    rimStyleCallbackRef.current?.(rimStyle);
  }, [rimStyle]);

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.cameraTransitionActive = true;
  }, [cameraPreset, cameraTrigger]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stateRef.current.reducedMotion = prefersReduced;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x090b0e, 1);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // Scene & deep atmospheric perspective fog matching horizon
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090b0e);
    scene.fog = new THREE.FogExp2(0x090b0e, 0.04);

    // Mandatory studio environment map via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    pmremGenerator.dispose();

    // Camera with automotive CGI telephoto framing
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 90);
    const initialPreset = CAMERA_PRESETS[stateRef.current.cameraPreset];
    camera.position.set(...initialPreset.pos);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 3.6;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.22;
    controls.update();

    const onControlStart = () => {
      stateRef.current.cameraTransitionActive = false;
      stateRef.current.isDragging = true;
    };
    const onControlEnd = () => {
      stateRef.current.isDragging = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Pointer parallax listener for subtle 3D spatial depth feel
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      stateRef.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      stateRef.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      stateRef.current.pointerX = 0;
      stateRef.current.pointerY = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    // =========================================================================
    // PHOTOREALISTIC STUDIO LIGHTING RIG (Balanced contrast, zero whiteout!)
    // =========================================================================
    const hemiLight = new THREE.HemisphereLight(0xa6bdd6, 0x110e0c, 0.42);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffeed6, 1.65);
    keyLight.position.set(6.8, 9.6, 5.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 24;
      const d = 5.4;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.018;
      keyLight.shadow.radius = 3.5;
    }
    scene.add(keyLight);

    // Sculptural cool rim light carving crisp silhouettes against dark concrete
    const rimLight = new THREE.DirectionalLight(0x7caad6, 0.95);
    rimLight.position.set(-6.4, 5.2, -6.2);
    scene.add(rimLight);

    // Subtle warm copper bounce light accenting caliper bevels & machined vanes
    const copperFillLight = new THREE.PointLight(0xe06d2b, 3.2, 12, 2);
    copperFillLight.position.set(3.2, 1.5, 2.8);
    scene.add(copperFillLight);

    // Subtle studio overhead softbox fill (kept strictly below specular blowout)
    let softboxLeft: THREE.RectAreaLight | null = null;
    let softboxRight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLeft = new THREE.RectAreaLight(0xfff3e2, 1.35, 4.2, 1.0);
      softboxLeft.position.set(-2.6, 6.2, 1.4);
      softboxLeft.lookAt(0, 2.1, 0);
      scene.add(softboxLeft);

      softboxRight = new THREE.RectAreaLight(0xd4e6fa, 1.05, 4.2, 1.0);
      softboxRight.position.set(2.6, 6.2, 1.4);
      softboxRight.lookAt(0, 2.1, 0);
      scene.add(softboxRight);
    }

    // Build Procedural PBR Texture Suite & Photorealistic Precision Assembly
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextureSet(maxAniso);

    // Reflective Micro-Textured Epoxy Workshop Floor (normal + roughness + clearcoat)
    const floorGeo = new THREE.CircleGeometry(32, 72);
    const floorMat = new THREE.MeshPhysicalMaterial({
      map: textures.floorColorMap,
      normalMap: textures.floorNormalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: textures.floorRoughnessMap,
      metalness: 0.18,
      roughness: 0.68,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const assembly = buildPrecisionAssembly(textures);
    assembly.applyFinish(stateRef.current.finish);
    assembly.applyRimStyle(stateRef.current.rimStyle);
    finishCallbackRef.current = assembly.applyFinish;
    rimStyleCallbackRef.current = assembly.applyRimStyle;
    scene.add(assembly.root);

    // Pre-compile shaders for instant first-frame crispness with native hardware MSAA
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // WebGL context loss safety
    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // ResizeObserver for crisp viewport sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 1);
        const h = Math.max(Math.floor(entry.contentRect.height), 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // Smooth kinematic & lighting state
    let currentExplode = stateRef.current.exploded;
    let currentLaserOpacity = 0;
    let currentSpinSpeed = 0.22;
    let currentParallaxX = 0;
    let currentParallaxY = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!contextLost) {
        const st = stateRef.current;
        const motionFactor = st.reducedMotion ? 0 : 1;
        elapsed += dt * motionFactor;

        // Smooth lighting mood transition ('atelier' moody contrast vs 'halle' bright workshop)
        const isHalle = st.lighting === 'halle';
        hemiLight.intensity = THREE.MathUtils.damp(
          hemiLight.intensity,
          isHalle ? 0.78 : 0.42,
          4.2,
          dt,
        );
        keyLight.intensity = THREE.MathUtils.damp(
          keyLight.intensity,
          isHalle ? 2.15 : 1.65,
          4.2,
          dt,
        );
        scene.environmentIntensity = THREE.MathUtils.damp(
          scene.environmentIntensity,
          isHalle ? 1.0 : 0.72,
          4.2,
          dt,
        );
        if (softboxLeft && softboxRight) {
          softboxLeft.intensity = THREE.MathUtils.damp(
            softboxLeft.intensity,
            isHalle ? 2.0 : 1.35,
            4.2,
            dt,
          );
          softboxRight.intensity = THREE.MathUtils.damp(
            softboxRight.intensity,
            isHalle ? 1.6 : 1.05,
            4.2,
            dt,
          );
        }

        // Mode-driven target kinematics
        const targetExplode =
          st.mode === 'explosion' ? Math.max(st.exploded, 0.78) : st.exploded;
        const targetLaser =
          st.mode === 'achsvermessung' ? 0.92 : st.mode === 'explosion' ? 0.24 : 0.0;
        const targetSpin =
          st.mode === 'antrieb' ? 1.85 : st.mode === 'achsvermessung' ? 0.45 : 0.22;

        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 5.2, dt);
        currentLaserOpacity = THREE.MathUtils.damp(currentLaserOpacity, targetLaser, 5.5, dt);
        currentSpinSpeed = THREE.MathUtils.damp(currentSpinSpeed, targetSpin, 4.0, dt);

        // Apply exploded-view separation along calibrated mechanical axes (flush seated at 0%)
        assembly.rimGroup.position.z = 0.34 + currentExplode * 1.72;
        assembly.rotorGroup.position.z = 0.0 + currentExplode * 0.14;
        assembly.caliperGroup.position.x = 0.06 + currentExplode * 0.72;
        assembly.caliperGroup.position.y = 2.18 + 0.04 + currentExplode * 0.22;
        assembly.caliperGroup.position.z = 0.04 + currentExplode * 0.36;
        assembly.gearboxGroup.position.z = -0.52 - currentExplode * 1.02;
        assembly.suspensionGroup.position.x = -0.54 - currentExplode * 0.48;
        assembly.suspensionGroup.position.y = 2.18 + 0.9 + currentExplode * 0.4;

        // Coordinated mechanical motion
        if (motionFactor > 0) {
          const rotDelta = dt * currentSpinSpeed;
          assembly.rotorGroup.rotation.z -= rotDelta;
          assembly.rimGroup.rotation.z -= rotDelta;

          // Exact coupled gear ratios: Sun (16T) -> Planet (12T) -> Ring (36T)
          const sunDelta = dt * (st.mode === 'antrieb' ? 2.6 : 0.55);
          assembly.sunGear.rotation.z += sunDelta;
          const planetDelta = -sunDelta * (16 / 12);
          for (let i = 0; i < assembly.planetGears.length; i++) {
            assembly.planetGears[i].rotation.z += planetDelta;
          }
          assembly.ringGear.rotation.z -= sunDelta * (16 / 36);

          // Harmonic coilover damper articulation
          const springWave =
            st.mode === 'antrieb'
              ? Math.sin(elapsed * 3.4) * 0.055
              : Math.sin(elapsed * 1.1) * 0.012;
          assembly.suspensionSpringMesh.scale.y = 1 + springWave;

          // Front 3/4 showcase sweep (keeps forged rim & caliper facing the viewer!)
          if (st.autoRotate && !isSoftwareGl) {
            const targetTurntableYaw =
              st.mode === 'antrieb'
                ? elapsed * 0.25
                : -0.22 + Math.sin(elapsed * 0.38) * 0.34;
            assembly.turntableGroup.rotation.y = THREE.MathUtils.damp(
              assembly.turntableGroup.rotation.y,
              targetTurntableYaw,
              2.6,
              dt,
            );
            assembly.laserRigGroup.rotation.y = assembly.turntableGroup.rotation.y;
          }

          // Subtle cursor-driven 3D spatial parallax when not orbiting
          const targetPx = st.isDragging ? 0 : st.pointerX * 0.11;
          const targetPy = st.isDragging ? 0 : st.pointerY * 0.05;
          currentParallaxX = THREE.MathUtils.damp(currentParallaxX, targetPx, 3.2, dt);
          currentParallaxY = THREE.MathUtils.damp(currentParallaxY, targetPy, 3.2, dt);
          assembly.root.rotation.y = currentParallaxX;
          assembly.root.rotation.x = currentParallaxY * 0.3;
        }

        // Laser alignment sweep & optical emitter intensity
        const laserMat = assembly.laserScanRing.material as THREE.MeshBasicMaterial;
        laserMat.opacity = currentLaserOpacity;
        assembly.laserRigGroup.visible = currentLaserOpacity > 0.01;
        if (assembly.laserRigGroup.visible) {
          assembly.laserScanRing.position.z =
            0.54 + currentExplode * 1.72 + Math.sin(elapsed * 2.2) * 0.14;
          assembly.laserScanRing.rotation.z = elapsed * 0.38;
        }

        // Scripted camera preset transition with clean arrival cancellation
        if (st.cameraTransitionActive) {
          const preset = CAMERA_PRESETS[st.cameraPreset];
          _camDesiredPos.set(...preset.pos);
          _camDesiredLook.set(...preset.target);

          const smoothLambda = 4.6;
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            _camDesiredPos.x,
            smoothLambda,
            dt,
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            _camDesiredPos.y,
            smoothLambda,
            dt,
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            _camDesiredPos.z,
            smoothLambda,
            dt,
          );

          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            _camDesiredLook.x,
            smoothLambda,
            dt,
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            _camDesiredLook.y,
            smoothLambda,
            dt,
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            _camDesiredLook.z,
            smoothLambda,
            dt,
          );

          if (
            camera.position.distanceToSquared(_camDesiredPos) < 0.002 &&
            controls.target.distanceToSquared(_camDesiredLook) < 0.002
          ) {
            st.cameraTransitionActive = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      finishCallbackRef.current = null;
      rimStyleCallbackRef.current = null;
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      assembly.dispose();
      textures.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0B0D0F] text-[#9CA3AF] p-8 text-center">
        <div className="max-w-md space-y-2">
          <p className="font-display text-xl text-[#F2EFE9]">3D-Ansicht im Browser pausiert</p>
          <p className="text-sm leading-relaxed">
            Ihr Gerät unterstützt aktuell kein WebGL. Alle Leistungen, Öffnungszeiten und
            Kontaktdaten von Kfz-Service Wicklein stehen Ihnen direkt darunter zur Verfügung.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={canvasMountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Fotorealistisches 3D-Ateliermodell einer Brems-, Fahrwerks- und Antriebsbaugruppe von Kfz-Service Wicklein"
      role="img"
    />
  );
}
