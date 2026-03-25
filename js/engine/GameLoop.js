export class GameLoop {
    constructor(updateFn, renderFn) {
        this.updateFn = updateFn;
        this.renderFn = renderFn;
        this.lastTime = 0;
        this.running = false;
        this._frame = this._frame.bind(this);
    }

    start() {
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this._frame);
    }

    stop() {
        this.running = false;
    }

    _frame(now) {
        if (!this.running) return;
        requestAnimationFrame(this._frame);

        let dt = (now - this.lastTime) / 1000;
        this.lastTime = now;

        // Clamp to avoid physics explosions after tab switch
        if (dt > 0.1) dt = 0.1;

        this.updateFn(dt);
        this.renderFn();
    }
}
