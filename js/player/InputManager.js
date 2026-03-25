export class InputManager {
    constructor() {
        this.keys = new Set();
        this.mouseButtons = new Set();
        this.mouseClicked = { left: false, right: false };

        document.addEventListener('keydown', (e) => {
            this.keys.add(e.code);
            if (e.code === 'F3') e.preventDefault();
        });

        document.addEventListener('keyup', (e) => {
            this.keys.delete(e.code);
        });

        document.addEventListener('mousedown', (e) => {
            this.mouseButtons.add(e.button);
            if (e.button === 0) this.mouseClicked.left = true;
            if (e.button === 2) this.mouseClicked.right = true;
        });

        document.addEventListener('mouseup', (e) => {
            this.mouseButtons.delete(e.button);
        });

        document.addEventListener('contextmenu', (e) => e.preventDefault());

        this.scrollDelta = 0;
        document.addEventListener('wheel', (e) => {
            this.scrollDelta += Math.sign(e.deltaY);
        });
    }

    isKeyDown(code) {
        return this.keys.has(code);
    }

    isMouseDown(button) {
        return this.mouseButtons.has(button);
    }

    consumeClick(button) {
        if (button === 'left' && this.mouseClicked.left) {
            this.mouseClicked.left = false;
            return true;
        }
        if (button === 'right' && this.mouseClicked.right) {
            this.mouseClicked.right = false;
            return true;
        }
        return false;
    }

    consumeScroll() {
        const d = this.scrollDelta;
        this.scrollDelta = 0;
        return d;
    }

    resetFrame() {
        this.mouseClicked.left = false;
        this.mouseClicked.right = false;
    }
}
