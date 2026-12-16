import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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

export const BeyondFrame3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const prefersReduced = useReducedMotionPreference();
  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (window.innerWidth < 768) {
      setDisabled(true);
      return;
    }

    let isSoftwareGl = false;
    let renderer: THREE.WebGLRenderer;

    try {
      isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setDisabled(true);
      return;
    }

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x080808, 0);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setDisabled(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const key = new THREE.DirectionalLight(0xf3dfb8, 2.2);
    key.position.set(4, 5, 5);
    scene.add(key);

    const hemi = new THREE.HemisphereLight(0x7d8ea8, 0x16120c, 0.7);
    scene.add(hemi);

    const rim = new THREE.DirectionalLight(0xc6a66a, 1.8);
    rim.position.set(-5, -3, -4);
    scene.add(rim);

    // Composite abstract monolith cluster (7 sculptural parts)
    const cluster = new THREE.Group();
    scene.add(cluster);

    const limeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd5ff3f,
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 0.8,
      emissive: 0xd5ff3f,
      emissiveIntensity: 0.16,
    });

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x16161a,
      metalness: 0.85,
      roughness: 0.32,
    });

    const cobaltGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x444bff,
      metalness: 0.15,
      roughness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 1,
      ior: 1.55,
      thickness: 0.8,
    });

    const monolithSpecs = [
      { pos: [-1.35, 0.25, -0.3], size: [0.55, 2.1, 0.4], rot: [0.15, 0.4, 0.18], mat: limeMat },
      { pos: [0.15, -0.1, 0.45], size: [0.9, 1.5, 0.35], rot: [-0.2, -0.35, 0.08], mat: titaniumMat },
      { pos: [1.3, 0.45, -0.4], size: [0.45, 1.9, 0.45], rot: [0.22, 0.55, -0.2], mat: cobaltGlassMat },
      { pos: [-0.45, 0.95, -0.6], size: [1.3, 0.22, 0.22], rot: [0.1, 0.2, 0.45], mat: cobaltGlassMat },
      { pos: [0.55, -0.95, -0.2], size: [1.1, 0.24, 0.24], rot: [-0.15, -0.25, -0.35], mat: limeMat },
    ];

    const parts: THREE.Mesh[] = [];
    monolithSpecs.forEach((spec) => {
      const geo = new THREE.BoxGeometry(spec.size[0], spec.size[1], spec.size[2]);
      const mesh = new THREE.Mesh(geo, spec.mat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      cluster.add(mesh);
      parts.push(mesh);
    });

    // Outer orbital cobalt ring
    const ringGeo = new THREE.TorusGeometry(2.15, 0.018, 12, 64);
    const ringMesh = new THREE.Mesh(ringGeo, cobaltGlassMat);
    ringMesh.rotation.set(Math.PI / 2.6, 0.35, 0);
    cluster.add(ringMesh);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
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

      const targetY = prefersReduced ? 0.2 : pointerRef.current.x * 0.45 + elapsed * 0.14;
      const targetX = prefersReduced ? 0.1 : -pointerRef.current.y * 0.25;

      cluster.rotation.y = THREE.MathUtils.damp(cluster.rotation.y, targetY, 3.5, delta);
      cluster.rotation.x = THREE.MathUtils.damp(cluster.rotation.x, targetX, 3.5, delta);

      parts.forEach((p, idx) => {
        if (!prefersReduced) {
          p.position.y += Math.sin(elapsed * 0.9 + idx * 1.1) * 0.0012;
        }
      });

      renderer.render(scene, camera);

      if (prefersReduced) return;
      if (isSoftwareGl) afterDraw(animate);
      else frameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
          else m.material?.dispose();
        }
      });
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReduced]);

  if (disabled) return null;

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-auto"
      aria-label="Interactive 3D abstract architectural monoliths"
    />
  );
};
