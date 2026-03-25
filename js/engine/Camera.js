import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

export class Camera {
    constructor(renderer) {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        this.controls = new PointerLockControls(this.camera, renderer.renderer.domElement);

        this.lockScreen = document.getElementById('lock-screen');

        this.lockScreen.addEventListener('click', () => {
            this.controls.lock();
        });

        this.controls.addEventListener('lock', () => {
            this.lockScreen.style.display = 'none';
        });

        this.controls.addEventListener('unlock', () => {
            this.lockScreen.style.display = 'flex';
        });

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
        });
    }

    get isLocked() {
        return this.controls.isLocked;
    }
}
