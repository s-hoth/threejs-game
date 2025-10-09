import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Box } from './Box.js'
import { PlayerBox } from './PlayerBox.js'

// --- scene setup ---
const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
)
camera.position.set(0, 10, 15)

const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
})
renderer.shadowMap.enabled = true
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)

// --- game objects ---
const player = new PlayerBox({
    width: 1,
    height: 1,
    depth: 1,
    velocity: { x: 0, y: -0.01, z: 0 }
})
player.castShadow = true
scene.add(player)

const ground = new Box({
    width: 20,
    height: 0.5,
    depth: 20,
    color: 'purple',
    position: { x: 0, y: -2, z: 0 }
})
ground.receiveShadow = true
scene.add(ground)

// --- lighting ---
const light = new THREE.DirectionalLight(0xffffff, 1)
light.position.set(1, 5, 1)

// --- shadow config ---
light.castShadow = true
light.shadow.mapSize.width = 2048
light.shadow.mapSize.height = 2048

light.shadow.camera.near = 0.5
light.shadow.camera.far = 20

const shadowSize = 15
light.shadow.camera.left = -shadowSize
light.shadow.camera.right = shadowSize
light.shadow.camera.top = shadowSize
light.shadow.camera.bottom = -shadowSize

// --- lighting helper ---
// const helper = new THREE.CameraHelper(light.shadow.camera)
// scene.add(helper)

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
            player.tryJump()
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

    player.handleInput(keys)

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

        let enemyX, enemyZ
        let velocityX = 0
        let velocityZ = 0
        let xAcceleration = 0
        let zAcceleration = 0

        switch (Math.floor(Math.random() * 4) + 1) {
            case 1:
               enemyX = (Math.random() - 0.5) * 20
               enemyZ = -10
               velocityZ = 0.005
               zAcceleration = 0.0003
               break
            case 2:
               enemyX = (Math.random() - 0.5) * 20
               enemyZ = 10
               velocityZ = - 0.005
               zAcceleration = -0.0003
               break
            case 3:
               enemyX = 10
               enemyZ = (Math.random() - 0.5) * 20
               velocityX = -0.005
               xAcceleration = -0.0003
               break
            case 4:
               enemyX = -10
               enemyZ = (Math.random() - 0.5) * 20
               velocityX = 0.005
               xAcceleration = 0.0003
               break
        }


        const enemy = new Box({
            width: 1,
            height: 1,
            depth: 1,
            position: { x: enemyX, y: Math.random() * 10, z: enemyZ},
            velocity: { x: velocityX, y: 0, z: velocityZ },
            color: 'red',
            zAcceleration: zAcceleration,
            xAcceleration: xAcceleration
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
