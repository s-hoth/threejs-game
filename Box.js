import * as THREE from 'three'

export class Box extends THREE.Mesh {
    constructor({
        width,
        height,
        depth,
        color = '#00ff00',
        velocity = { x: 0, y: 0, z: 0 },
        position = { x: 0, y: 0, z: 0 },
        zAcceleration = false
    }) {
        super(
            new THREE.BoxGeometry(width, height, depth),
            new THREE.MeshStandardMaterial({ color })
        )

        this.width = width
        this.height = height
        this.depth = depth
        this.position.set(position.x, position.y, position.z)

        this.velocity = velocity
        this.gravity = -0.01
        this.zAcceleration = zAcceleration
        this.updateSide()
        this.jump = true
    }

    updateSide() {
        this.top = this.position.y + this.height / 2
        this.bottom = this.position.y - this.height / 2
        this.right = this.position.x + this.width / 2
        this.left = this.position.x - this.width / 2
        this.front = this.position.z + this.depth / 2
        this.back = this.position.z - this.depth / 2
    }

    update(ground) {
        this.updateSide()

        if (this.zAcceleration) this.velocity.z += 0.0003
        this.position.x += this.velocity.x
        this.position.z += this.velocity.z

        this.applyGravity(ground)
    }

    applyGravity(ground) {
        this.velocity.y += this.gravity
        if (this.boxCollision(ground)) {
            const friction = 0.5
            this.velocity.y *= friction
            this.velocity.y = -this.velocity.y
            if (!this.jump)
                this.jump = true
        } else {
            this.position.y += this.velocity.y
        }
    }

    boxCollision(other) {
        const xCollision = this.right >= other.left && this.left <= other.right
        const yCollision = this.top >= other.bottom && this.bottom + this.velocity.y <= other.top
        const zCollision = this.front >= other.back && this.back <= other.front
        return xCollision && zCollision && yCollision
    }
}

