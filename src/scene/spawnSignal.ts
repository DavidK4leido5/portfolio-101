/**
 * The spawn value the audio engine watches, mirrored out of the uniforms.
 *
 * Soundscape needs "is the swarm assembled?" but importing `scene/shared` for
 * it would pull three.js into the entry bundle. This module has no dependencies;
 * the scene writes to it every frame.
 */
export const spawnSignal = { value: 0 }
