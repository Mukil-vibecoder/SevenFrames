import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const ChromaticDistortionShader = {
  uniforms: {
    tDiffuse: { value: null },
    uAmount: { value: 0.0022 },
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uAmount;
    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec2 dir = vUv - 0.5;
      float dist = length(dir);
      vec2 warpedUv = vUv + dir * (dist * dist * 0.035);
      float offset = uAmount * (0.6 + dist * 1.8);

      float r = texture2D(tDiffuse, warpedUv + vec2(offset, 0.0)).r;
      float g = texture2D(tDiffuse, warpedUv).g;
      float b = texture2D(tDiffuse, warpedUv - vec2(offset, 0.0)).b;
      float a = texture2D(tDiffuse, warpedUv).a;

      gl_FragColor = vec4(r, g, b, a);
    }
  `,
};

function createCompositeFrame(
  width: number,
  height: number,
  thickness: number,
  depth: number,
  bodyMat: THREE.Material,
  edgeMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  const topGeo = new THREE.BoxGeometry(width, thickness, depth);
  const sideGeo = new THREE.BoxGeometry(thickness, height - thickness * 2, depth);

  const top = new THREE.Mesh(topGeo, bodyMat);
  top.position.y = (height - thickness) / 2;

  const bottom = new THREE.Mesh(topGeo, bodyMat);
  bottom.position.y = -(height - thickness) / 2;

  const left = new THREE.Mesh(sideGeo, bodyMat);
  left.position.x = -(width - thickness) / 2;

  const right = new THREE.Mesh(sideGeo, bodyMat);
  right.position.x = (width - thickness) / 2;

  // Inner sharp edge filament for spatial contrast
  const trimW = width - thickness * 1.4;
  const trimH = height - thickness * 1.4;
  const trimT = thickness * 0.22;
  const trimD = depth * 1.08;

  const trimTopGeo = new THREE.BoxGeometry(trimW, trimT, trimD);
  const trimSideGeo = new THREE.BoxGeometry(trimT, trimH, trimD);

  const tTop = new THREE.Mesh(trimTopGeo, edgeMat);
  tTop.position.y = trimH / 2;
  const tBottom = new THREE.Mesh(trimTopGeo, edgeMat);
  tBottom.position.y = -trimH / 2;
  const tLeft = new THREE.Mesh(trimSideGeo, edgeMat);
  tLeft.position.x = -trimW / 2;
  const tRight = new THREE.Mesh(trimSideGeo, edgeMat);
  tRight.position.x = trimW / 2;

  group.add(top, bottom, left, right, tTop, tBottom, tLeft, tRight);
  return group;
}

export const HeroSculptureCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const scrollRef = useRef(0);
  const prefersReduced = useReducedMotionPreference();
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    let isSoftwareGl = false;
    let renderer: THREE.WebGLRenderer;

    try {
      isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x090909, 1);

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    const onContextRestored = () => setFallbackMode(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090909);
    scene.fog = new THREE.FogExp2(0x090909, 0.042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 80);
    camera.position.set(0, 0, 12.2);

    // Three-point experimental lighting rig
    const keyLight = new THREE.DirectionalLight(0xf1f0e9, 2.2);
    keyLight.position.set(5, 6, 8);
    scene.add(keyLight);

    const cobaltLight = new THREE.PointLight(0x444bff, 18, 28, 1.5);
    cobaltLight.position.set(-5.5, -2.5, 4.5);
    scene.add(cobaltLight);

    const limeLight = new THREE.PointLight(0xd5ff3f, 14, 24, 1.6);
    limeLight.position.set(5.5, 3.0, 4.0);
    scene.add(limeLight);

    const hemi = new THREE.HemisphereLight(0x444bff, 0x090909, 0.6);
    scene.add(hemi);

    // Materials: Metallic Titanium, Translucent Glass, Holographic Iridescent, Emissive Edges
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x19191d,
      metalness: 0.92,
      roughness: 0.24,
    });

    const holographicMat = new THREE.MeshPhysicalMaterial({
      color: 0x202235,
      metalness: 0.85,
      roughness: 0.16,
      iridescence: 1.0,
      iridescenceIOR: 1.45,
      iridescenceThicknessRange: [150, 520],
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    const translucentGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8ddff,
      metalness: 0.1,
      roughness: 0.08,
      transmission: isSoftwareGl || isMobile ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl || isMobile ? 0.42 : 1,
      ior: 1.52,
      thickness: 0.9,
      clearcoat: 1.0,
    });

    const limeEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xd5ff3f,
      emissive: 0xd5ff3f,
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.3,
    });

    const cobaltEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x444bff,
      emissive: 0x444bff,
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.3,
    });

    const ivoryEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f0e9,
      emissive: 0xf1f0e9,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.7,
    });

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Seven distinct frames with independent depths, scales, orientations & materials
    const frameSpecs = [
      { w: 6.2, h: 3.9, t: 0.11, d: 0.16, pos: [0.8, 0.1, -2.8], rot: [0.12, -0.25, 0.08], body: titaniumMat, edge: cobaltEdgeMat },
      { w: 5.1, h: 3.2, t: 0.09, d: 0.14, pos: [-0.9, -0.35, -1.5], rot: [-0.15, 0.3, -0.18], body: holographicMat, edge: limeEdgeMat },
      { w: 4.3, h: 4.6, t: 0.085, d: 0.15, pos: [1.9, 0.25, -0.4], rot: [0.22, -0.38, 0.24], body: translucentGlassMat, edge: ivoryEdgeMat },
      { w: 3.8, h: 2.5, t: 0.08, d: 0.13, pos: [-0.3, 0.4, 0.6], rot: [-0.08, 0.18, -0.09], body: titaniumMat, edge: limeEdgeMat },
      { w: 2.9, h: 3.6, t: 0.075, d: 0.12, pos: [1.35, -0.45, 1.3], rot: [0.18, 0.25, 0.32], body: holographicMat, edge: cobaltEdgeMat },
      { w: 2.4, h: 1.65, t: 0.07, d: 0.11, pos: [-1.45, 0.65, 1.9], rot: [-0.22, -0.2, 0.15], body: translucentGlassMat, edge: limeEdgeMat },
      { w: 1.75, h: 1.75, t: 0.065, d: 0.1, pos: [0.25, -0.15, 2.6], rot: [0.08, -0.12, -0.26], body: holographicMat, edge: ivoryEdgeMat },
    ];

    const frames: THREE.Group[] = [];
    frameSpecs.forEach((spec) => {
      const f = createCompositeFrame(spec.w, spec.h, spec.t, spec.d, spec.body, spec.edge);
      f.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      f.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      sculpture.add(f);
      frames.push(f);
    });

    // Instanced spatial coordinate nodes (> 20 identical objects)
    const nodeCount = isMobile ? 35 : 70;
    const nodeGeo = new THREE.BoxGeometry(0.035, 0.035, 0.035);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xf1f0e9 });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    const tempColor = new THREE.Color();
    const seeds: Array<{ x: number; y: number; z: number; s: number; phase: number }> = [];

    for (let i = 0; i < nodeCount; i++) {
      const s = {
        x: (Math.random() - 0.5) * 15,
        y: (Math.random() - 0.5) * 9,
        z: (Math.random() - 0.5) * 9,
        s: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
      };
      seeds.push(s);
      dummy.position.set(s.x, s.y, s.z);
      dummy.scale.setScalar(s.s);
      dummy.updateMatrix();
      nodes.setMatrixAt(i, dummy.matrix);

      if (i % 5 === 0) tempColor.setHex(0xd5ff3f);
      else if (i % 3 === 0) tempColor.setHex(0x444bff);
      else tempColor.setHex(0x555555);
      nodes.setColorAt(i, tempColor);
    }
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
    nodes.computeBoundingSphere();
    nodes.frustumCulled = false;
    scene.add(nodes);

    // Post-processing on GPU desktop browsers
    const useComposer = !isSoftwareGl && !isMobile;
    let composer: EffectComposer | null = null;
    let chromaPass: ShaderPass | null = null;

    if (useComposer) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.38,
        0.55,
        0.78
      );
      composer.addPass(bloomPass);

      chromaPass = new ShaderPass(ChromaticDistortionShader);
      composer.addPass(chromaPass);

      composer.addPass(new OutputPass());
    } else {
      if (!isSoftwareGl) renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerRef.current.vx = nx - pointerRef.current.x;
      pointerRef.current.vy = ny - pointerRef.current.y;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onScroll = () => {
      const maxHeroScroll = window.innerHeight * 1.3;
      scrollRef.current = THREE.MathUtils.clamp(window.scrollY / maxHeroScroll, 0, 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const animate = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const scrollProgress = scrollRef.current;

      const targetSculptY = prefersReduced
        ? -0.15
        : pointerRef.current.x * 0.35 + scrollProgress * 0.85;
      const targetSculptX = prefersReduced
        ? 0.08
        : -pointerRef.current.y * 0.22 - scrollProgress * 0.35;

      sculpture.rotation.y = THREE.MathUtils.damp(
        sculpture.rotation.y,
        targetSculptY,
        4.0,
        delta
      );
      sculpture.rotation.x = THREE.MathUtils.damp(
        sculpture.rotation.x,
        targetSculptX,
        4.0,
        delta
      );

      // Scroll-reactive camera plunge through the 7 frames
      const targetCamZ = 12.2 - scrollProgress * 4.8;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 5.0, delta);

      // Independent motion & dynamic intersection across the 7 frames
      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        const spec = frameSpecs[i];
        const depthFactor = (i + 1) * 0.075;
        const wave = prefersReduced ? 0 : Math.sin(elapsed * 0.65 + i * 0.9) * 0.16;

        // Rearrange radially on scroll
        const spreadAngle = (i / frames.length) * Math.PI * 2;
        const scrollSpreadX = Math.cos(spreadAngle) * scrollProgress * 1.9;
        const scrollSpreadY = Math.sin(spreadAngle) * scrollProgress * 1.4;

        f.position.x = THREE.MathUtils.damp(
          f.position.x,
          spec.pos[0] + pointerRef.current.x * depthFactor * 1.8 + scrollSpreadX,
          3.4,
          delta
        );
        f.position.y = THREE.MathUtils.damp(
          f.position.y,
          spec.pos[1] + pointerRef.current.y * depthFactor * 1.4 + wave + scrollSpreadY,
          3.4,
          delta
        );
        f.rotation.z = THREE.MathUtils.damp(
          f.rotation.z,
          spec.rot[2] + (prefersReduced ? 0 : Math.cos(elapsed * 0.4 + i) * 0.08) + scrollProgress * (i % 2 === 0 ? 0.45 : -0.45),
          3.2,
          delta
        );
        f.rotation.y = THREE.MathUtils.damp(
          f.rotation.y,
          spec.rot[1] + pointerRef.current.x * depthFactor * 1.2,
          3.2,
          delta
        );
      }

      if (!prefersReduced) {
        for (let i = 0; i < nodeCount; i++) {
          const s = seeds[i];
          dummy.position.set(
            s.x + Math.sin(elapsed * 0.35 + s.phase) * 0.25,
            s.y + Math.cos(elapsed * 0.28 + s.phase) * 0.22,
            s.z
          );
          dummy.rotation.set(elapsed * 0.3 + i, elapsed * 0.2, 0);
          dummy.scale.setScalar(s.s);
          dummy.updateMatrix();
          nodes.setMatrixAt(i, dummy.matrix);
        }
        nodes.instanceMatrix.needsUpdate = true;
      }

      if (chromaPass) {
        const speed = Math.min(
          Math.hypot(pointerRef.current.vx, pointerRef.current.vy),
          0.3
        );
        chromaPass.uniforms.uAmount.value = THREE.MathUtils.lerp(
          chromaPass.uniforms.uAmount.value,
          0.0018 + speed * 0.025 + scrollProgress * 0.002,
          0.12
        );
        chromaPass.uniforms.uTime.value = elapsed;
        pointerRef.current.vx *= 0.88;
        pointerRef.current.vy *= 0.88;
      }

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (prefersReduced) return;
      if (isSoftwareGl) afterDraw(animate);
      else frameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
          else m.material?.dispose();
        }
      });
      composer?.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReduced]);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#090909] flex items-center justify-center overflow-hidden pointer-events-none"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="absolute border"
            style={{
              width: `${76 - i * 8}vw`,
              height: `${56 - i * 6}vh`,
              borderColor:
                i % 3 === 0
                  ? 'rgba(213, 255, 63, 0.35)'
                  : i % 2 === 0
                  ? 'rgba(68, 75, 255, 0.4)'
                  : 'rgba(241, 240, 233, 0.16)',
              transform: `rotate(${(i - 3) * 4.5}deg)`,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
