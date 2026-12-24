'use client';

/** You: the robot, its movement, and the camera that follows it. */

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

import { useReducedMotion } from '@/hooks';

import { EXHIBITS, HEIGHT, onWall, ROOMS } from './plan';
import { type Pose, Robot } from './Robot';
import { input, useGalleryStore } from './store';
import { clearDistance, nearestExhibit, roomAt, step } from './walk';
import { EYE_LINE } from './Works';

const WALK = 3.2;
const RUN = 5.4;
const LOOK_HEIGHT = 1.55;
const PANEL_WIDTH = 496;
const SHEET = 0.62;
const FOV = 48;

const damp = THREE.MathUtils.damp;

/** Turns the shortest way round. */
function dampAngle(from: number, to: number, speed: number, dt: number) {
  const diff = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + diff * (1 - Math.exp(-speed * dt));
}

export function Visitor() {
  const body = useRef<THREE.Group>(null);
  const [pose, setPose] = useState<Pose>('Robot_Idle');
  const { gl, camera, size } = useThree();
  const reducedMotion = useReducedMotion();
  const aim = useRef(new THREE.Vector3(0, LOOK_HEIGHT, 0));

  const me = useRef({
    x: ROOMS.lobby.spawn.x,
    z: ROOMS.lobby.spawn.z,
    facing: Math.PI,
    speed: 0,
    /** Camera direction; 0 looks north. */
    yaw: 0,
    pitch: 0.12,
    zoom: 4.2,
    distance: 4.2,
    started: false,
  });

  // Drag to look around, scroll to zoom.
  useEffect(() => {
    const el = gl.domElement;
    let active: number | null = null;
    let last = { x: 0, y: 0 };
    const down = (e: PointerEvent) => {
      if (active !== null) return;
      active = e.pointerId;
      last = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== active) return;
      const m = me.current;
      m.yaw += (e.clientX - last.x) * 0.0045;
      m.pitch = THREE.MathUtils.clamp(
        m.pitch + (e.clientY - last.y) * 0.003,
        -0.35,
        0.7,
      );
      last = { x: e.clientX, y: e.clientY };
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId === active) active = null;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      me.current.zoom = THREE.MathUtils.clamp(
        me.current.zoom + e.deltaY * 0.003,
        1.8,
        5.5,
      );
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
    };
  }, [gl]);

  // Jumps from the map: the screen fades out, you move, it fades back in.
  const jumpTo = useGalleryStore((s) => s.jumpTo);
  useEffect(() => {
    if (!jumpTo) return;
    const timer = setTimeout(() => {
      const { x, z, yaw } = ROOMS[jumpTo].spawn;
      Object.assign(me.current, {
        x,
        z,
        yaw,
        facing: yaw + Math.PI,
        pitch: 0.12,
        started: false,
      });
      useGalleryStore.setState({ jumpTo: null });
    }, 280);
    return () => clearTimeout(timer);
  }, [jumpTo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const m = me.current;
    const store = useGalleryStore.getState();
    const reading = store.panel !== null;

    // Movement, relative to where the camera looks.
    const amount = reading ? 0 : Math.min(1, Math.hypot(input.x, input.y));
    m.speed = damp(m.speed, amount * (input.run ? RUN : WALK), 12, dt);
    if (amount > 0.05) {
      const heading = m.yaw + Math.atan2(-input.x, input.y);
      m.facing = dampAngle(m.facing, heading + Math.PI, 12, dt);
      const next = step(
        m,
        -Math.sin(heading) * m.speed * dt,
        -Math.cos(heading) * m.speed * dt,
      );
      m.x = next.x;
      m.z = next.z;
      if (!store.hasMoved) useGalleryStore.setState({ hasMoved: true });
    }
    const nextPose: Pose =
      m.speed < 0.3
        ? 'Robot_Idle'
        : m.speed > 4
          ? 'Robot_Running'
          : 'Robot_Walking';
    if (nextPose !== pose) setPose(nextPose);

    if (body.current) {
      body.current.position.set(m.x, 0, m.z);
      body.current.rotation.y = m.facing;
    }

    const room = roomAt(m.x, m.z);
    if (room && room !== store.room) useGalleryStore.setState({ room });
    const near = nearestExhibit(m.x, m.z)?.id ?? null;
    if (near !== store.near) useGalleryStore.setState({ near });

    // Camera: in front of the open work, or behind the robot.
    const goal = new THREE.Vector3();
    const look = new THREE.Vector3();
    const work = EXHIBITS.find((e) => e.id === store.panel);
    let smooth = 14;
    if (work) {
      const p = onWall(work.room, work.wall, work.along);
      const wide = size.width >= 1024;
      const freeW = wide ? size.width - PANEL_WIDTH : size.width;
      const freeH = wide ? size.height : size.height * (1 - SHEET);
      const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const fit = (work.width * 1.3 * 1.2) / Math.min(freeH, freeW * 1.1);
      // Stay inside the room, even if a phone then crops the frame a little.
      const distance = Math.min(wide ? 4.6 : 6, (fit * size.height) / 2 / tan);
      const perPixel = (2 * distance * tan) / size.height;
      const side = ((size.width - freeW) / 2) * perPixel;
      const down = ((size.height - freeH) / 2) * perPixel;
      const y = Math.max(0.15, EYE_LINE + 0.1 - down);
      // Sideways along the wall, so the work sits in the free part.
      look.set(p.x + p.nz * side, y, p.z - p.nx * side);
      goal.set(look.x + p.nx * distance, y, look.z + p.nz * distance);
      smooth = 5;
    } else {
      const dirX = Math.sin(m.yaw) * Math.cos(m.pitch);
      const dirZ = Math.cos(m.yaw) * Math.cos(m.pitch);
      if (store.firstPerson) {
        goal.set(m.x, 1.5, m.z);
        look.set(m.x - dirX, 1.5 - Math.sin(m.pitch - 0.1), m.z - dirZ);
      } else {
        const free = clearDistance(m.x, m.z, dirX, dirZ, m.zoom);
        // Pull in at once at walls, ease back out afterwards.
        m.distance = free < m.distance ? free : damp(m.distance, free, 4, dt);
        look.set(m.x, LOOK_HEIGHT, m.z);
        goal.set(
          m.x + dirX * m.distance,
          THREE.MathUtils.clamp(
            LOOK_HEIGHT + Math.sin(m.pitch) * m.distance + 0.2,
            0.3,
            HEIGHT - 0.3,
          ),
          m.z + dirZ * m.distance,
        );
      }
    }
    if (!m.started || reducedMotion) {
      m.started = true;
      camera.position.copy(goal);
      aim.current.copy(look);
    } else {
      camera.position.lerp(goal, 1 - Math.exp(-smooth * dt));
      aim.current.lerp(look, 1 - Math.exp(-smooth * dt));
    }
    camera.lookAt(aim.current);

    // Step out of the picture when the camera is too close or reading.
    if (body.current) {
      const gap = Math.hypot(camera.position.x - m.x, camera.position.z - m.z);
      body.current.visible = !store.firstPerson && !work && gap > 0.8;
    }
  });

  return (
    <group ref={body}>
      <Robot pose={pose} pace={pose === 'Robot_Walking' ? 1.5 : 1.2} />
    </group>
  );
}
