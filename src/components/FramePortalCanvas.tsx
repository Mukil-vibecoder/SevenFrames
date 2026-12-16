import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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

export const FramePortalCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const prefersReduced = useReducedMotionPreference();
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x090909, 1);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090909, 0.085);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 60);
    camera.position.set(0, 0, 5.2);

    const portalGroup = new THREE.Group();
    scene.add(portalGroup);

    const tunnelCount = 14;
    const tunnelFrames: THREE.LineSegments[] = [];
    for (let i = 0; i < tunnelCount; i++) {
      const boxGeo = new THREE.BoxGeometry(3.2 - i * 0.12, 2.2 - i * 0.08, 0.02);
      const edges = new THREE.EdgesGeometry(boxGeo);
      const color = i % 3 === 0 ? 0xd5ff3f : i % 2 === 0 ? 0x444bff : 0xf1f0e9;
      const mat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 1 - i * 0.055,
      });
      const wire = new THREE.LineSegments(edges, mat);
      wire.position.z = -i * 0.65;
      portalGroup.add(wire);
      tunnelFrames.push(wire);
      boxGeo.dispose();
    }

    const coreMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: 0xd5ff3f, wireframe: true })
    );
    coreMesh.position.z = -4.2;
    portalGroup.add(coreMesh);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = THREE.MathUtils.clamp(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1
      );
      pointerRef.current.y = THREE.MathUtils.clamp(
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
        -1,
        1
      );
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 600;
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

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        pointerRef.current.x * 1.1,
        4.5,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        pointerRef.current.y * 0.75,
        4.5,
        delta
      );
      camera.lookAt(0, 0, -4.5);

      for (let i = 0; i < tunnelFrames.length; i++) {
        const f = tunnelFrames[i];
        if (!prefersReduced) {
          f.rotation.z = Math.sin(elapsed * 0.7 + i * 0.25) * 0.12 + pointerRef.current.x * i * 0.025;
        }
      }

      if (!prefersReduced) {
        coreMesh.rotation.x = elapsed * 0.9;
        coreMesh.rotation.y = elapsed * 1.1;
      }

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
        const o = obj as THREE.Mesh | THREE.LineSegments;
        o.geometry?.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material?.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReduced]);

  if (fallback) {
    return (
      <div className="w-full h-full min-h-[320px] bg-[#090909] flex items-center justify-center">
        <div className="w-40 h-28 border border-[#D5FF3F] flex items-center justify-center">
          <div className="w-24 h-16 border border-[#444BFF]" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D frame portal"
      className="w-full h-full min-h-[320px] sm:min-h-[380px] cursor-crosshair overflow-hidden"
    />
  );
};
