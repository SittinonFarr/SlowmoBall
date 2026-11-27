import * as THREE from 'three'
import { makeBlankScene } from './scene'

const renderer = new THREE.WebGLRenderer({ antialias: true })
// Cap pixel ratio (GDD performance rules)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200)
camera.position.set(0, 3, 6)
camera.lookAt(0, 0.5, 0)

const scene = makeBlankScene()

function render(): void {
  renderer.render(scene, camera)
  requestAnimationFrame(render)
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

render()