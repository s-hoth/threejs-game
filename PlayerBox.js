import { Box } from './Box.js'

export class PlayerBox extends Box {
    constructor(options) {
        super(options)
        this.jumpReady = true 
    }

    handleInput(keys) {
        // reset player velocity
        this.velocity.x = 0
        this.velocity.z = 0

        // player movement
        if (keys.a.pressed) this.velocity.x = -0.05
        else if (keys.d.pressed) this.velocity.x = 0.05

        if (keys.w.pressed) this.velocity.z = -0.05
        else if (keys.s.pressed) this.velocity.z = 0.05
    }

    tryJump() {
        if (this.jumpReady) {
            this.velocity.y = 0.2
            this.jumpReady = false
        }
    }

    applyGravity(ground) {
        this.velocity.y += this.gravity
        if (this.boxCollision(ground)) {
            const friction = 0.5
            this.velocity.y *= friction
            this.velocity.y = -this.velocity.y
            this.jumpReady = true
        } else {
            this.position.y += this.velocity.y
        }
    }
}
