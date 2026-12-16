import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface PenFightStageCanvasProps {
  imageSrc: string;
  imageAlt: string;
}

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

function createProceduralPen(
  barrelColor: number,
  accentColor: number
): THREE.Group {
  const pen = new THREE.Group();

  const barrelMat = new THREE.MeshStandardMaterial({
    color: barrelColor,
    metalness: 0.72,
    roughness: 0.28,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    metalness: 0.92,
    roughness: 0.18,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xf1f0e9,
    metalness: 0.88,
    roughness: 0.22,
  });

  // 1. Main barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 2.2, 16),
    barrelMat
  );
  pen.add(barrel);

  // 2. Grip band
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.092, 0.55, 16),
    metalMat
  );
  grip.position.y = -0.55;
  pen.add(grip);

  // 3. Tapered nib cone
  const nib = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.36, 16),
    tipMat
  );
  nib.rotation.x = Math.PI;
  nib.position.y = -1.28;
  pen.add(nib);

  // 4. Tail clicker cap
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.085, 0.26, 16),
    metalMat
  );
  cap.position.y = 1.23;
  pen.add(cap);

  // 5. Pocket clip
  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.68, 0.045),
    metalMat
  );
  clip.position.set(0.1, 0.75, 0);
  pen.add(clip);

  return pen;
}

export const PenFightStageCanvas: React.FC<PenFightStageCanvasProps> = ({
  imageSrc,
  imageAlt,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, hover: 0 });
  const prefersReduced = useReducedMotionPreference();
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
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

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x090909, 1);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0, 5.2);

    const key = new THREE.DirectionalLight(0xf1f0e9, 2.0);
    key.position.set(3, 4, 5);
    scene.add(key);

    const limeLight = new THREE.PointLight(0xd5ff3f, 8, 16);
    limeLight.position.set(-3, 2, 3);
    scene.add(limeLight);

    const cobaltLight = new THREE.PointLight(0x444bff, 10, 16);
    cobaltLight.position.set(3, -2, 3);
    scene.add(cobaltLight);

    // Load classroom image into ShaderMaterial plane with mouse-reactive displacement
    const textureLoader = new THREE.TextureLoader();
    const deskTexture = textureLoader.load(imageSrc);
    deskTexture.colorSpace = THREE.SRGBColorSpace;

    const planeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: deskTexture },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        uniform vec2 uMouse;
        uniform float uHover;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float d = distance(uv, uMouse);
          pos.z += exp(-d * 4.5) * 0.22 * uHover;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec2 uMouse;
        uniform float uHover;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          vec2 dir = vUv - uMouse;
          float dist = length(dir);
          float ripple = sin(dist * 18.0 - uTime * 3.5) * exp(-dist * 4.2) * 0.014 * uHover;
          vec2 uv = vUv + normalize(dir + 0.0001) * ripple;

          float shift = 0.0045 * uHover * exp(-dist * 2.4);
          float r = texture2D(uTex, uv + vec2(shift, 0.0)).r;
          float g = texture2D(uTex, uv).g;
          float b = texture2D(uTex, uv - vec2(shift, 0.0)).b;

          vec3 col = vec3(r, g, b);
          // Subtle moody contrast vignette
          float vig = smoothstep(0.95, 0.25, distance(vUv, vec2(0.5)));
          col *= mix(0.62, 1.0, vig);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const planeGeo = new THREE.PlaneGeometry(8.2, 4.6, 28, 18);
    const backdropPlane = new THREE.Mesh(planeGeo, planeMat);
    backdropPlane.position.z = -1.2;
    scene.add(backdropPlane);

    // Floating 3D classroom pens orbiting above the displaced desk surface
    const penOne = createProceduralPen(0x18181b, 0xd5ff3f);
    penOne.position.set(-1.35, 0.2, 1.05);
    penOne.rotation.set(0.3, 0.4, -0.78);
    scene.add(penOne);

    const penTwo = createProceduralPen(0x23253a, 0x444bff);
    penTwo.position.set(1.45, -0.15, 1.15);
    penTwo.rotation.set(-0.25, -0.5, 0.92);
    scene.add(penTwo);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = THREE.MathUtils.clamp(
        (e.clientX - rect.left) / rect.width,
        0,
        1
      );
      pointerRef.current.y = THREE.MathUtils.clamp(
        1 - (e.clientY - rect.top) / rect.height,
        0,
        1
      );
      pointerRef.current.hover = 1;
    };
    const onPointerLeave = () => {
      pointerRef.current.hover = 0;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 960;
      const nh = container.clientHeight || 540;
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

      planeMat.uniforms.uTime.value = elapsed;
      planeMat.uniforms.uMouse.value.x = THREE.MathUtils.damp(
        planeMat.uniforms.uMouse.value.x,
        pointerRef.current.x,
        6,
        delta
      );
      planeMat.uniforms.uMouse.value.y = THREE.MathUtils.damp(
        planeMat.uniforms.uMouse.value.y,
        pointerRef.current.y,
        6,
        delta
      );
      planeMat.uniforms.uHover.value = THREE.MathUtils.damp(
        planeMat.uniforms.uHover.value,
        pointerRef.current.hover,
        5,
        delta
      );

      const px = (pointerRef.current.x - 0.5) * 2;
      const py = (pointerRef.current.y - 0.5) * 2;

      backdropPlane.rotation.y = THREE.MathUtils.damp(
        backdropPlane.rotation.y,
        px * 0.08,
        4,
        delta
      );
      backdropPlane.rotation.x = THREE.MathUtils.damp(
        backdropPlane.rotation.x,
        -py * 0.06,
        4,
        delta
      );

      if (!prefersReduced) {
        penOne.position.y = 0.22 + Math.sin(elapsed * 1.1) * 0.14;
        penOne.rotation.z = -0.78 + Math.sin(elapsed * 0.8) * 0.14 + px * 0.25;
        penOne.rotation.y = 0.4 + elapsed * 0.35;

        penTwo.position.y = -0.15 + Math.cos(elapsed * 1.05) * 0.14;
        penTwo.rotation.z = 0.92 + Math.cos(elapsed * 0.75) * 0.14 - px * 0.25;
        penTwo.rotation.y = -0.5 - elapsed * 0.3;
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
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      deskTexture.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      env.dispose();
      scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
          else m.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [imageSrc, prefersReduced]);

  if (fallback) {
    return (
      <img
        src={imageSrc}
        alt={imageAlt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label={imageAlt}
      className="relative w-full h-full min-h-[360px] sm:min-h-[520px] overflow-hidden"
    />
  );
};
