import * as THREE from "three";

export interface WebAnchor {
  x: number;
  y: number;
  z: number;
}

export interface BuildingBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface SwingState {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  pitch: number;
  roll: number;
  attached: boolean;
  anchor: THREE.Vector3;
  ropeLen: number;
  glideDeployed: boolean;
  strikeDashTimer: number;
  strikeTarget: THREE.Vector3;
}

// Pre-allocated scratch vectors for zero-GC 60fps simulation
const _dir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _radial = new THREE.Vector3();
const _tangent = new THREE.Vector3();

/**
 * Selects an elevated building corner anchor ahead and above the hero for web-swing attachment.
 */
export function selectBestAnchor(
  pos: THREE.Vector3,
  yaw: number,
  anchors: WebAnchor[],
  outAnchor: THREE.Vector3
): boolean {
  _forward.set(-Math.sin(yaw), 0.22, -Math.cos(yaw)).normalize();
  let bestScore = -Infinity;
  let found = false;

  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    if (a.y < Math.max(pos.y + 4, 22)) continue;
    const dx = a.x - pos.x;
    const dy = a.y - pos.y;
    const dz = a.z - pos.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    if (distSq < 196 || distSq > 11025) continue; // 14m..105m range

    const dist = Math.sqrt(distSq);
    _dir.set(dx / dist, dy / dist, dz / dist);
    const alignment = _dir.dot(_forward);
    if (alignment < 0.08) continue;

    // Favor forward alignment, elevated skyline anchors, and moderate lateral offset
    const lateralBias = Math.min(Math.abs(dx) * 0.04, 0.8);
    const heightScore = Math.min(dy * 0.03, 0.9);
    const distScore = 1 - Math.abs(dist - 44) / 80;
    const score = alignment * 2.2 + heightScore + lateralBias + distScore;

    if (score > bestScore) {
      bestScore = score;
      outAnchor.set(a.x, a.y, a.z);
      found = true;
    }
  }

  // Fallback skyhook crane height above avenue if in wide bayfront gap
  if (!found) {
    outAnchor.set(
      pos.x + (pos.x >= 0 ? -18 : 18) - Math.sin(yaw) * 26,
      Math.max(pos.y + 26, 48),
      pos.z - Math.cos(yaw) * 28
    );
  }
  return true;
}

/**
 * Integrates hero kinematics for either pendulum web-swing, web-wing glide, or dash strike.
 */
export function stepHeroPhysics(
  state: SwingState,
  buildings: BuildingBox[],
  inputForward: number,
  inputTurn: number,
  inputClimb: number,
  boost: boolean,
  wantSwing: boolean,
  anchors: WebAnchor[],
  dt: number
): void {
  const gravity = 28.0;

  // Turn yaw smoothly
  const turnRate = state.attached ? 1.35 : 1.75;
  state.yaw += inputTurn * turnRate * dt;
  const targetRoll = -inputTurn * (state.attached ? 0.52 : 0.44);
  state.roll += (targetRoll - state.roll) * Math.min(1, dt * 8);

  _forward.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw)).normalize();

  // Zip-Strike dash overrides gravity while homing on villain
  if (state.strikeDashTimer > 0) {
    state.strikeDashTimer = Math.max(0, state.strikeDashTimer - dt);
    state.glideDeployed = false;
    _dir.copy(state.strikeTarget).sub(state.pos);
    const d = _dir.length();
    if (d > 2.4) {
      _dir.divideScalar(d);
      state.vel.copy(_dir).multiplyScalar(96);
      state.pos.addScaledVector(state.vel, dt);
      state.pitch = Math.atan2(_dir.y, Math.hypot(_dir.x, _dir.z)) * 0.45;
    } else {
      state.pos.copy(state.strikeTarget);
      state.vel.set(0, 0, 0);
      state.pitch = 0;
      state.glideDeployed = false;
      state.strikeDashTimer = 0;
    }
    resolveCollisions(state, buildings);
    return;
  }

  // Manage pendulum attach / release transitions
  if (wantSwing && !state.attached) {
    selectBestAnchor(state.pos, state.yaw, anchors, state.anchor);
    const d = state.pos.distanceTo(state.anchor);
    state.ropeLen = THREE.MathUtils.clamp(d * 0.94, 16, 68);
    state.attached = true;
    state.glideDeployed = false;
    // Slight upward zip boost on attach so low-altitude saves feel awesome
    if (state.pos.y < 14) {
      state.vel.y = Math.max(state.vel.y, 12);
    }
  } else if (!wantSwing && state.attached) {
    state.attached = false;
    state.glideDeployed = true;
    // Peak arc release upward launch burst
    state.vel.addScaledVector(_forward, boost ? 16 : 9);
    state.vel.y = Math.max(state.vel.y + 6.5, 9.5);
  }

  if (state.attached) {
    // True Pendulum Physics: gravity + forward pump + radial constraint projection
    state.vel.y -= gravity * dt;
    const pump = (inputForward !== 0 ? inputForward : 0.7) * (boost ? 34 : 23);
    state.vel.addScaledVector(_forward, pump * dt);

    // Light reel-in when holding Space / Climb so bottom of arc doesn't scrape asphalt
    if (inputClimb > 0 && state.ropeLen > 14) {
      state.ropeLen = Math.max(14, state.ropeLen - 14 * dt);
    } else if (state.pos.y < 11 && state.ropeLen > 12) {
      state.ropeLen = Math.max(12, state.ropeLen - 18 * dt);
    }

    state.pos.addScaledVector(state.vel, dt);

    _radial.copy(state.pos).sub(state.anchor);
    const currentDist = _radial.length();
    if (currentDist > state.ropeLen && currentDist > 0.001) {
      _radial.divideScalar(currentDist);
      state.pos.copy(state.anchor).addScaledVector(_radial, state.ropeLen);
      const radialSpeed = state.vel.dot(_radial);
      if (radialSpeed > 0) {
        state.vel.addScaledVector(_radial, -radialSpeed);
      }
      // Subtle aerodynamic damping keeps top speed blistering yet controllable
      state.vel.multiplyScalar(0.996);
    }

    // Visual pitch tilts along velocity arc
    const horizSpd = Math.hypot(state.vel.x, state.vel.z);
    state.pitch = THREE.MathUtils.clamp(Math.atan2(state.vel.y, Math.max(horizSpd, 4)) * 0.75, -0.8, 0.72);
  } else {
    // Free Air / Web-Wing Glide / Altitude-Aware Surface Grounding
    let surfaceHeight = 1.52;
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (
        state.pos.x > b.minX - 1.6 &&
        state.pos.x < b.maxX + 1.6 &&
        state.pos.z > b.minZ - 1.6 &&
        state.pos.z < b.maxZ + 1.6 &&
        state.pos.y >= b.height - 1.6
      ) {
        surfaceHeight = Math.max(surfaceHeight, b.height);
      }
    }
    const altitude = state.pos.y - surfaceHeight;
    const nearGround = altitude <= 0.85;
    if (nearGround && inputForward === 0 && inputClimb <= 0) {
      state.vel.x *= 0.85;
      state.vel.z *= 0.85;
      state.vel.y = Math.max(0, state.vel.y);
      state.glideDeployed = false;
    } else if (nearGround && inputClimb <= 0) {
      // High-speed rooftop/street sprint
      const sprintSpd = boost ? 38 : 24;
      _tangent.copy(_forward).multiplyScalar(inputForward * sprintSpd);
      state.vel.x += (_tangent.x - state.vel.x) * Math.min(1, dt * 9);
      state.vel.z += (_tangent.z - state.vel.z) * Math.min(1, dt * 9);
      state.vel.y = 0;
      state.glideDeployed = false;
    } else {
      // Airborne Web-Wing Glide only when genuinely 5m+ above current roof/bridge/street
      state.glideDeployed = altitude > 5.0;
      const glideGravity = state.glideDeployed ? 6.2 : gravity;
      state.vel.y -= glideGravity * dt;
      state.vel.y += inputClimb * 26 * dt;

      const airAccel = boost ? 46 : 28;
      if (Math.abs(inputForward) > 0) {
        state.vel.addScaledVector(_forward, inputForward * airAccel * dt);
      } else {
        state.vel.x *= 0.992;
        state.vel.z *= 0.992;
      }

      // Clamp terminal speeds cleanly
      const maxHoriz = boost ? 58 : 42;
      const hSpd = Math.hypot(state.vel.x, state.vel.z);
      if (hSpd > maxHoriz) {
        const s = maxHoriz / hSpd;
        state.vel.x *= s;
        state.vel.z *= s;
      }
      state.vel.y = THREE.MathUtils.clamp(state.vel.y, -26, 26);
    }

    const horiz = Math.hypot(state.vel.x, state.vel.z);
    state.pitch = nearGround
      ? 0
      : THREE.MathUtils.clamp(Math.atan2(state.vel.y, Math.max(horiz, 6)) * 0.65, -0.7, 0.55);
    state.pos.addScaledVector(state.vel, dt);
  }

  resolveCollisions(state, buildings);
}

function resolveCollisions(state: SwingState, buildings: BuildingBox[]): void {
  // Street / Deck floor clamp matched to wet asphalt top (y = 1.48)
  if (state.pos.y < 1.52) {
    state.pos.y = 1.52;
    if (state.vel.y < 0) state.vel.y = 0;
  }
  state.pos.x = THREE.MathUtils.clamp(state.pos.x, -215, 215);
  state.pos.y = THREE.MathUtils.clamp(state.pos.y, 1.52, 118);
  state.pos.z = THREE.MathUtils.clamp(state.pos.z, -335, 115);

  // Smooth AABB Building Side Deflection & Rooftop/Bridge Perch Landing
  const margin = 1.6;
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    if (
      state.pos.x > b.minX - margin &&
      state.pos.x < b.maxX + margin &&
      state.pos.z > b.minZ - margin &&
      state.pos.z < b.maxZ + margin
    ) {
      // Standing or landing on skyscraper roof or suspension bridge deck!
      if (state.pos.y >= b.height - 3.2) {
        state.pos.y = Math.max(state.pos.y, b.height + 0.02);
        if (state.vel.y < 0) state.vel.y = 0;
        continue;
      }
      // Push smoothly out of nearest wall face and convert inward velocity to wall-slide upward boost
      const dLeft = Math.abs(state.pos.x - (b.minX - margin));
      const dRight = Math.abs(b.maxX + margin - state.pos.x);
      const dFront = Math.abs(b.maxZ + margin - state.pos.z);
      const dBack = Math.abs(state.pos.z - (b.minZ - margin));
      const minOverlap = Math.min(dLeft, dRight, dFront, dBack);

      if (minOverlap === dLeft) {
        state.pos.x = b.minX - margin;
        if (state.vel.x > 0) state.vel.x = 0;
      } else if (minOverlap === dRight) {
        state.pos.x = b.maxX + margin;
        if (state.vel.x < 0) state.vel.x = 0;
      } else if (minOverlap === dFront) {
        state.pos.z = b.maxZ + margin;
        if (state.vel.z < 0) state.vel.z = 0;
      } else {
        state.pos.z = b.minZ - margin;
        if (state.vel.z > 0) state.vel.z = 0;
      }
      // Wall-run assist!
      state.vel.y = Math.max(state.vel.y, 8);
    }
  }
}
