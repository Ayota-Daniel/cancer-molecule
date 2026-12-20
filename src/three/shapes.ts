import * as THREE from 'three';

/* Small helpers shared by the 3D builders, from the prototype's core.js. */

export function plasticMaterial(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05, transparent: true });
}

/* A cylinder from one point to another, used for bonds and helix rungs. */
export function cylinderBetween(
  from: THREE.Vector3,
  to: THREE.Vector3,
  radius: number,
  color: THREE.ColorRepresentation,
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(to, from);
  const geometry = new THREE.CylinderGeometry(radius, radius, direction.length(), 12);
  const mesh = new THREE.Mesh(geometry, plasticMaterial(color));
  mesh.position.copy(from).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}
