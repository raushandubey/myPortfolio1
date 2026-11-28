import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

export interface CityGlbPack {
  xbot: GLTF;
  soldier: GLTF;
  human: GLTF;
  ferrari: GLTF;
  humanWalkClip: THREE.AnimationClip | null;
  humanIdleClip: THREE.AnimationClip | null;
}

let cachedPromise: Promise<CityGlbPack> | null = null;

/**
 * Strips Mixamo namespace prefix & root position displacement so Walk/Idle clips retarget cleanly onto ReadyPlayerMe humans.
 */
function buildRetargetedHumanClip(
  sourceClips: THREE.AnimationClip[],
  humanRoot: THREE.Object3D,
  matchName: string,
  outName: string
): THREE.AnimationClip | null {
  const src = sourceClips.find((c) => c.name.toLowerCase() === matchName.toLowerCase());
  if (!src) return null;
  const tracks: THREE.KeyframeTrack[] = [];
  for (const track of src.tracks) {
    // Only keep .quaternion tracks that map to an existing bone on ReadyPlayerMe (0 PropertyBinding warnings!)
    if (!track.name.endsWith(".quaternion")) continue;
    const stripped = track.name.replace(/^mixamorig:?/, "");
    const boneName = stripped.slice(0, stripped.lastIndexOf("."));
    if (!humanRoot.getObjectByName(boneName)) continue;
    const cloned = track.clone();
    cloned.name = stripped;
    tracks.push(cloned);
  }
  return new THREE.AnimationClip(outName, src.duration, tracks);
}

/**
 * Loads all locally staged MIT GLB character & vehicle models once per session.
 */
export function loadCityGlbPack(): Promise<CityGlbPack> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath("/draco/gltf/");
    loader.setDRACOLoader(draco);

    try {
      const [xbot, soldier, human, ferrari] = await Promise.all([
        loader.loadAsync("/assets/models/Xbot.glb"),
        loader.loadAsync("/assets/models/Soldier.glb"),
        loader.loadAsync("/assets/models/readyplayer.me.glb"),
        loader.loadAsync("/assets/models/ferrari.glb"),
      ]);

      const humanWalkClip = buildRetargetedHumanClip(xbot.animations, human.scene, "walk", "HumanWalk");
      const humanIdleClip = buildRetargetedHumanClip(xbot.animations, human.scene, "idle", "HumanIdle");

      return { xbot, soldier, human, ferrari, humanWalkClip, humanIdleClip };
    } finally {
      draco.dispose();
    }
  })();

  return cachedPromise;
}
