import type * as THREE from 'three';

/** Lights and emissive materials that scene modes drive. */
export interface VillaRefs {
  interiorMats: THREE.MeshStandardMaterial[];
  interiorLights: THREE.PointLight[];
  bedroomMats: THREE.MeshStandardMaterial[];
  bedroomLights: THREE.PointLight[];
  soffitMats: THREE.MeshStandardMaterial[];
  soffitLights: THREE.SpotLight[];
  washLights: THREE.SpotLight[];
  gardenMats: THREE.MeshStandardMaterial[];
  gardenLights: THREE.SpotLight[];
  poolMats: THREE.MeshStandardMaterial[];
  poolLights: THREE.PointLight[];
  ledMats: THREE.MeshStandardMaterial[];
  securityMats: THREE.MeshStandardMaterial[];
  securityLights: THREE.PointLight[];
  doorMats: THREE.MeshStandardMaterial[];
}

export const emptyVillaRefs = (): VillaRefs => ({
  interiorMats: [],
  interiorLights: [],
  bedroomMats: [],
  bedroomLights: [],
  soffitMats: [],
  soffitLights: [],
  washLights: [],
  gardenMats: [],
  gardenLights: [],
  poolMats: [],
  poolLights: [],
  ledMats: [],
  securityMats: [],
  securityLights: [],
  doorMats: [],
});
