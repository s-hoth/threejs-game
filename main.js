import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Box } from './Box.js'

// --- scene setup ---
const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
)
camera.position.set(4.61, 2.74, 8)

const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
})
renderer.shadowMap.enabled = true
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)

// --- game objects ---
const player = new Box({
    width: 1,
    height: 1,
    depth: 1,
    velocity: { x: 0, y: -0.01, z: 0 }
})
player.castShadow = true
scene.add(player)

const ground = new Box({
    width: 10,
    height: 0.5,
    depth: 50,
    color: '#0369a1',
    position: { x: 0, y: -2, z: 0 }
})
ground.receiveShadow = true
scene.add(ground)

// --- lighting ---
const light = new THREE.DirectionalLight(0xffffff, 1)
light.position.set(0, 3, 1)
light.castShadow = true
scene.add(light)
scene.add(new THREE.AmbientLight(0xffffff, 0.5))

// --- input handling ---
const keys = {
    a: { pressed: false },
    d: { pressed: false },
    w: { pressed: false },
    s: { pressed: false }
}

window.addEventListener('keydown', (event) => {
    switch (event.code) {
        case 'KeyA':
            keys.a.pressed = true
            break
        case 'KeyD':
            keys.d.pressed = true
            break
        case 'KeyW':
            keys.w.pressed = true
            break
        case 'KeyS':
            keys.s.pressed = true
            break
        case 'Space':
            if (player.jump) {
                player.velocity.y = 0.2
                player.jump = false
            }
            break
    }
})

window.addEventListener('keyup', (event) => {
    switch (event.code) {
        case 'KeyA':
            keys.a.pressed = false
            break
        case 'KeyD':
            keys.d.pressed = false
            break
        case 'KeyW':
            keys.w.pressed = false
            break
        case 'KeyS':
            keys.s.pressed = false
            break
    }
})

// --- game loop setup ---
const enemies = []
let frames = 0
let spawnRate = 200

const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

//gets elapsed time since page loaded in ms
let msPrev = window.performance.now()

//limit fps to 60
const fps = 60
const msPerFrame = 1000 / fps

// --- game loop ---
function animate() {
    const animationId = requestAnimationFrame(animate)
    renderer.render(scene, camera)

    //framerate standardization
    const msNow = window.performance.now()
    const msPassed = msNow - msPrev

    if (msPassed < msPerFrame) return

    const excessTime = msPassed % msPerFrame
    msPrev = msNow - excessTime

    // reset player velocity
    player.velocity.x = 0
    player.velocity.z = 0

    // player movement
    if (keys.a.pressed) player.velocity.x = -0.05
    else if (keys.d.pressed) player.velocity.x = 0.05

    if (keys.w.pressed) player.velocity.z = -0.05
    else if (keys.s.pressed) player.velocity.z = 0.05

    // update player physics
    player.update(ground)

    // game over logic
    enemies.forEach((enemy) => {
        if (!enemy) return // guard against undefined
        enemy.update(ground)   // updates position and side
        enemy.updateSide()     // make sure bounding sides are current
        if (player.boxCollision(enemy)) {
            cancelAnimationFrame(animationId)
            console.log('💀 Game Over')
        }
    })

    // spawn enemies
    if (frames % spawnRate === 0) {
        if (spawnRate > 20) spawnRate -= 20

        const enemy = new Box({
            width: 1,
            height: 1,
            depth: 1,
            position: { x: (Math.random() - 0.5) * 10, y: Math.random() * 10, z: -20 },
            velocity: { x: 0, y: 0, z: 0.005 },
            color: 'red',
            zAcceleration: true
        })
        enemy.castShadow = true
        scene.add(enemy)
        enemies.push(enemy)
    }
    frames++

}

// --- resize handler ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
})

// --- start game loop ---
animate()
