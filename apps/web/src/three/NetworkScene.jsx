import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { palette } from '@portfolio/ui/tokens';
import { GRAPH } from './graph.js';

// Interactive hero network: ~110 nodes + edges + travelling "data packets".
// Two instanced meshes and one line geometry, so it's 3 draw calls regardless of node count.
// Lazy-loaded by HeroSection; pauses when off-screen; resolution drops if the GPU struggles.

const PACKET_COUNT = 42;
const BLUE = new THREE.Color(palette.blue);
const CYAN = new THREE.Color(palette.cyan);
const HOT = new THREE.Color('#ffffff');

// Packets walk the graph edge by edge. Module-level state: there is one scene per page.
const packets = Array.from({ length: PACKET_COUNT }, (_, i) => {
  const [a, b] = GRAPH.edges[(i * 7) % GRAPH.edges.length];
  return { a, b, t: (i * 0.37) % 1, speed: 0.22 + ((i * 13) % 10) / 28 };
});

function nextNode(from, avoid) {
  const options = GRAPH.adj[from].filter((n) => n !== avoid);
  const pool = options.length ? options : GRAPH.adj[from];
  return pool[Math.floor(Math.random() * pool.length)];
}

function Network({ progress }) {
  const group = useRef(null);
  const nodesMesh = useRef(null);
  const packetsMesh = useRef(null);
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const motion = useRef({ x: 0, y: 0, spin: 0 });
  const gl = useThree((s) => s.gl);

  const lineGeometry = useMemo(() => {
    const positions = new Float32Array(GRAPH.edges.length * 6);
    GRAPH.edges.forEach(([a, b], i) => {
      positions.set(GRAPH.nodes[a], i * 6);
      positions.set(GRAPH.nodes[b], i * 6 + 3);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  const scratch = useMemo(() => ({ v: new THREE.Vector3(), o: new THREE.Object3D(), c: new THREE.Color() }), []);

  // Seed instance colours before first render so the material compiles with them.
  useLayoutEffect(() => {
    GRAPH.nodes.forEach((_, i) => nodesMesh.current.setColorAt(i, GRAPH.hub[i] ? CYAN : BLUE));
  }, []);

  // Track the pointer over the whole window (text sits above the canvas), in canvas NDC.
  useEffect(() => {
    const onMove = (e) => {
      const r = gl.domElement.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = -((e.clientY - r.top) / r.height) * 2 + 1;
      pointer.current = { x, y, inside: Math.abs(x) <= 1.05 && Math.abs(y) <= 1.05 };
    };
    const onLeave = () => (pointer.current = { ...pointer.current, inside: false });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { v, o, c } = scratch;
    const p = pointer.current;
    const m = motion.current;
    const scroll = progress.current;

    // Ease toward the pointer (parallax) on top of a slow idle spin; scrolling pulls the camera back.
    m.x += (THREE.MathUtils.clamp(p.x, -1, 1) - m.x) * Math.min(1, dt * 2.5);
    m.y += (THREE.MathUtils.clamp(p.y, -1, 1) - m.y) * Math.min(1, dt * 2.5);
    m.spin += dt * 0.035;
    const g = group.current;
    g.rotation.y = m.spin + m.x * 0.35 + scroll * 0.9;
    g.rotation.x = -m.y * 0.18 + scroll * 0.3;
    state.camera.position.z = 13 + scroll * 6;
    g.updateMatrixWorld();

    // Nodes near the cursor swell and brighten.
    const aspect = state.size.width / state.size.height;
    const mesh = nodesMesh.current;
    GRAPH.nodes.forEach((node, i) => {
      let heat = 0;
      if (p.inside) {
        v.fromArray(node).applyMatrix4(g.matrixWorld).project(state.camera);
        const d = Math.hypot((v.x - p.x) * aspect, v.y - p.y);
        heat = Math.max(0, 1 - d / 0.32);
      }
      o.position.fromArray(node);
      o.scale.setScalar((GRAPH.hub[i] ? 1.6 : 1) * (1 + heat * 1.5));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      c.copy(GRAPH.hub[i] ? CYAN : BLUE).lerp(HOT, heat * 0.75);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;

    // Packets travel along edges, then hop to a neighbouring edge.
    packets.forEach((pk, i) => {
      pk.t += dt * pk.speed;
      if (pk.t >= 1) {
        pk.t -= 1;
        const prev = pk.a;
        pk.a = pk.b;
        pk.b = nextNode(pk.a, prev);
      }
      o.position.fromArray(GRAPH.nodes[pk.a]).lerp(v.fromArray(GRAPH.nodes[pk.b]), pk.t);
      o.scale.setScalar(1);
      o.updateMatrix();
      packetsMesh.current.setMatrixAt(i, o.matrix);
    });
    packetsMesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color={palette.blue} transparent opacity={0.3} />
      </lineSegments>
      <instancedMesh ref={nodesMesh} args={[undefined, undefined, GRAPH.nodes.length]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial />
      </instancedMesh>
      <instancedMesh ref={packetsMesh} args={[undefined, undefined, PACKET_COUNT]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial color="#b8f1f8" />
      </instancedMesh>
    </group>
  );
}

export default function NetworkScene({ progress }) {
  const wrapper = useRef(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [dpr, setDpr] = useState(1.75);

  // Stop rendering entirely while the hero is scrolled out of view.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(wrapper.current);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrapper}
      className={`h-full w-full transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <Canvas
        dpr={dpr}
        frameloop={visible ? 'always' : 'never'}
        camera={{ position: [0, 0, 13], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => setReady(true)}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <fog attach="fog" args={[palette.ink, 9, 24]} />
        <Network progress={progress} />
      </Canvas>
    </div>
  );
}
