import * as THREE from 'three';

// Day/night cycle configuration
const DAY_CYCLE_DURATION = 300; // seconds for a full day cycle (5 minutes)
const SKY_COLORS = {
    dawn:     new THREE.Color(0xffaa55),
    day:      new THREE.Color(0x87CEEB),
    dusk:     new THREE.Color(0xff6633),
    night:    new THREE.Color(0x0a0a2e),
};
const SUN_COLORS = {
    dawn:  new THREE.Color(0xffcc88),
    day:   new THREE.Color(0xffffff),
    dusk:  new THREE.Color(0xff8844),
    night: new THREE.Color(0x222266),
};

// Weather configuration
const WEATHER_TYPES = {
    CLEAR: 'Clear',
    RAIN: 'Rain',
    THUNDERSTORM: 'Thunderstorm',
};
const WEATHER_MIN_DURATION = 180; // 3 minutes for rain/storm
const WEATHER_MAX_DURATION = 180; // 3 minutes for rain/storm
const CLEAR_MIN_DURATION = 300;   // 5 minutes minimum for clear weather
const CLEAR_MAX_DURATION = 480;   // 8 minutes maximum for clear weather
const RAIN_PARTICLE_COUNT = 8000;
const RAIN_AREA = 80;             // rain box size around player
const RAIN_HEIGHT = 60;           // how high rain spawns above player
const LIGHTNING_MIN_INTERVAL = 15;
const LIGHTNING_MAX_INTERVAL = 45;

export class GameScene {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB);

        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(this.ambientLight);

        this.sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        this.sunLight.position.set(100, 200, 50);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 10;
        this.sunLight.shadow.camera.far = 400;
        this.sunLight.shadow.camera.left = -60;
        this.sunLight.shadow.camera.right = 60;
        this.sunLight.shadow.camera.top = 60;
        this.sunLight.shadow.camera.bottom = -60;
        this.sunLight.shadow.bias = -0.001;
        this.scene.add(this.sunLight);
        this.scene.add(this.sunLight.target);

        // Moon light (dim blue, opposite the sun)
        this.moonLight = new THREE.DirectionalLight(0x4466aa, 0);
        this.moonLight.position.set(-100, 200, -50);
        this.scene.add(this.moonLight);

        // Lightning flash light (intense white, positioned high)
        this.lightningLight = new THREE.PointLight(0xccccff, 0, 500);
        this.lightningLight.position.set(0, 200, 0);
        this.scene.add(this.lightningLight);

        // Sun mesh (bright yellow/orange disc)
        this.sunMesh = this._createSun();
        this.scene.add(this.sunMesh);

        // Moon mesh (pale white/blue disc with craters)
        this.moonMesh = this._createMoon();
        this.scene.add(this.moonMesh);

        // Stars (twinkling)
        this.stars = this._createStars();
        this.stars.visible = false;
        this.scene.add(this.stars);

        // Rain particles
        this.rain = this._createRain();
        this.rain.visible = false;
        this.scene.add(this.rain);
        this._rainVelocities = new Float32Array(RAIN_PARTICLE_COUNT);
        for (let i = 0; i < RAIN_PARTICLE_COUNT; i++) {
            this._rainVelocities[i] = 25 + Math.random() * 15; // fall speed
        }

        // Time of day: 0 = midnight, 0.25 = dawn, 0.5 = noon, 0.75 = dusk
        this.timeOfDay = 0.3; // start at morning
        this.cycleDuration = DAY_CYCLE_DURATION;

        // Weather state
        this.weather = WEATHER_TYPES.CLEAR;
        this.weatherTimer = 20; // start clear for 20s
        this.weatherTransition = 0; // 0 = fully previous, 1 = fully current
        this.weatherIntensity = 0;  // 0-1, smoothly transitions
        this._targetIntensity = 0;

        // Lightning state
        this._lightningTimer = 5;
        this._lightningFlash = 0;     // flash brightness (0-1), decays quickly
        this._lightningBoltTimer = 0; // for the visible bolt

        // Flash overlay element
        this._flashOverlay = document.getElementById('lightning-flash');

        this._skyColor = new THREE.Color();
        this._sunColor = new THREE.Color();
        this._stormSkyColor = new THREE.Color();
    }

    _createSun() {
        const group = new THREE.Group();

        // Main sun disc — bright glowing sphere (fog: false so it's always visible)
        const sunGeo = new THREE.SphereGeometry(12, 32, 32);
        const sunMat = new THREE.MeshBasicMaterial({ color: 0xffee44, fog: false });
        const sunDisc = new THREE.Mesh(sunGeo, sunMat);
        group.add(sunDisc);

        // Inner glow
        const glowGeo = new THREE.SphereGeometry(16, 32, 32);
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0xffcc00,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide,
            fog: false,
        });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        group.add(glow);

        // Outer corona
        const coronaGeo = new THREE.SphereGeometry(22, 32, 32);
        const coronaMat = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.12,
            side: THREE.BackSide,
            fog: false,
        });
        const corona = new THREE.Mesh(coronaGeo, coronaMat);
        group.add(corona);

        // Sun rays
        const rayMat = new THREE.MeshBasicMaterial({
            color: 0xffdd44,
            transparent: true,
            opacity: 0.15,
            side: THREE.DoubleSide,
            fog: false,
        });
        for (let i = 0; i < 8; i++) {
            const rayGeo = new THREE.PlaneGeometry(4, 30);
            const ray = new THREE.Mesh(rayGeo, rayMat);
            ray.rotation.z = (i / 8) * Math.PI * 2;
            ray.position.y = 0;
            group.add(ray);
        }

        group.userData = { disc: sunDisc, glow, corona };
        return group;
    }

    _createMoon() {
        const group = new THREE.Group();

        // Moon disc — pale white/blue sphere
        const moonGeo = new THREE.SphereGeometry(8, 32, 32);
        const moonCanvas = document.createElement('canvas');
        moonCanvas.width = 128;
        moonCanvas.height = 128;
        const ctx = moonCanvas.getContext('2d');

        // Base moon color
        ctx.fillStyle = '#dde4f0';
        ctx.fillRect(0, 0, 128, 128);

        // Draw craters
        const craters = [
            { x: 35, y: 40, r: 12 },
            { x: 75, y: 30, r: 8 },
            { x: 55, y: 70, r: 15 },
            { x: 90, y: 65, r: 10 },
            { x: 25, y: 80, r: 7 },
            { x: 60, y: 45, r: 6 },
            { x: 100, y: 90, r: 9 },
            { x: 40, y: 100, r: 11 },
        ];
        for (const c of craters) {
            // Crater shadow
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(160, 170, 190, 0.6)';
            ctx.fill();
            // Inner lighter area
            ctx.beginPath();
            ctx.arc(c.x - c.r * 0.2, c.y - c.r * 0.2, c.r * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(200, 210, 225, 0.4)';
            ctx.fill();
        }

        // Add subtle surface noise
        const imgData = ctx.getImageData(0, 0, 128, 128);
        for (let i = 0; i < imgData.data.length; i += 4) {
            const noise = (Math.random() - 0.5) * 10;
            imgData.data[i] += noise;
            imgData.data[i + 1] += noise;
            imgData.data[i + 2] += noise;
        }
        ctx.putImageData(imgData, 0, 0);

        const moonTex = new THREE.CanvasTexture(moonCanvas);
        const moonMat = new THREE.MeshBasicMaterial({ map: moonTex, fog: false });
        const moonDisc = new THREE.Mesh(moonGeo, moonMat);
        group.add(moonDisc);

        // Moon glow — soft blueish halo
        const glowGeo = new THREE.SphereGeometry(12, 32, 32);
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0x8899cc,
            transparent: true,
            opacity: 0.15,
            side: THREE.BackSide,
            fog: false,
        });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        group.add(glow);

        group.userData = { disc: moonDisc, glow };
        return group;
    }

    _createStars() {
        const count = 800;
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const twinklePhases = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 380 + Math.random() * 20;
            positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.abs(Math.cos(phi)); // only upper hemisphere
            positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
            sizes[i] = 0.8 + Math.random() * 2.0; // vary star sizes
            twinklePhases[i] = Math.random() * Math.PI * 2;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));

        // Use ShaderMaterial for per-vertex star sizes
        const material = new THREE.ShaderMaterial({
            uniforms: {
                uOpacity: { value: 1.0 },
            },
            vertexShader: `
                attribute float size;
                varying float vAlpha;
                void main() {
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size;
                    gl_Position = projectionMatrix * mvPosition;
                    vAlpha = 1.0;
                }
            `,
            fragmentShader: `
                uniform float uOpacity;
                varying float vAlpha;
                void main() {
                    // Circular soft star shape
                    float dist = length(gl_PointCoord - vec2(0.5));
                    if (dist > 0.5) discard;
                    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
                    gl_FragColor = vec4(1.0, 1.0, 0.95, alpha * uOpacity * vAlpha);
                }
            `,
            transparent: true,
            depthWrite: false,
            fog: false,
        });

        const stars = new THREE.Points(geometry, material);
        stars.userData.twinklePhases = twinklePhases;
        stars.userData.baseSizes = sizes.slice();
        return stars;
    }

    _createRain() {
        const positions = new Float32Array(RAIN_PARTICLE_COUNT * 3);
        for (let i = 0; i < RAIN_PARTICLE_COUNT; i++) {
            positions[i * 3]     = (Math.random() - 0.5) * RAIN_AREA;
            positions[i * 3 + 1] = Math.random() * RAIN_HEIGHT;
            positions[i * 3 + 2] = (Math.random() - 0.5) * RAIN_AREA;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0xaaaacc,
            size: 0.15,
            transparent: true,
            opacity: 0.6,
            sizeAttenuation: true,
            depthWrite: false,
        });

        return new THREE.Points(geometry, material);
    }

    update(dt, cameraPosition) {
        this._updateDayNight(dt);
        this._updateWeather(dt);
        this._updateRain(dt, cameraPosition);
        this._updateLightning(dt, cameraPosition);

        // Make shadow camera and sky objects follow player
        if (cameraPosition) {
            const sx = this._sunDirX || 100;
            const sy = this._sunDirY || 200;
            this.sunLight.position.set(
                cameraPosition.x + sx * 0.3,
                sy,
                cameraPosition.z + 50
            );
            this.sunLight.target.position.set(cameraPosition.x, 0, cameraPosition.z);
            this.sunLight.target.updateMatrixWorld();

            // Sky dome follows player — sun, moon, stars centered on camera
            this.stars.position.set(cameraPosition.x, 0, cameraPosition.z);

            const sdx = this._sunDirX || 100;
            const sdy = this._sunDirY || 200;
            this.sunMesh.position.set(
                cameraPosition.x + sdx * 1.5,
                sdy * 1.5,
                cameraPosition.z + 50
            );
            this.moonMesh.position.set(
                cameraPosition.x - sdx * 1.5,
                -sdy * 1.5,
                cameraPosition.z - 50
            );

            // Billboard — sun/moon always face the camera
            this.sunMesh.lookAt(cameraPosition.x, cameraPosition.y, cameraPosition.z);
            this.moonMesh.lookAt(cameraPosition.x, cameraPosition.y, cameraPosition.z);
        }
    }

    _updateDayNight(dt) {
        // Advance time
        this.timeOfDay += dt / this.cycleDuration;
        if (this.timeOfDay >= 1) this.timeOfDay -= 1;
        this._dayTime = (this._dayTime || 0) + dt;

        const t = this.timeOfDay;

        // Sun position (circular orbit)
        const sunAngle = t * Math.PI * 2 - Math.PI / 2;
        const sunY = Math.sin(sunAngle) * 200;
        const sunX = Math.cos(sunAngle) * 200;
        this._sunDirX = sunX;
        this._sunDirY = sunY;
        this.sunLight.position.set(sunX, sunY, 50);
        this.moonLight.position.set(-sunX, -sunY, -50);

        const dayFactor = Math.max(0, Math.sin(sunAngle));
        const dawnDuskFactor = Math.max(0, 1 - Math.abs(dayFactor - 0.3) * 5) * 0.8;

        // --- Sun/moon visibility and color (position set in update()) ---
        this.sunMesh.visible = sunY > -20;
        if (this.sunMesh.visible) {
            const disc = this.sunMesh.userData.disc;
            const glow = this.sunMesh.userData.glow;
            const corona = this.sunMesh.userData.corona;
            if (dawnDuskFactor > 0.1) {
                disc.material.color.setHex(0xff8833);
                glow.material.color.setHex(0xff6600);
                glow.material.opacity = 0.4;
                corona.material.color.setHex(0xff4400);
                corona.material.opacity = 0.2;
            } else {
                disc.material.color.setHex(0xffee44);
                glow.material.color.setHex(0xffcc00);
                glow.material.opacity = 0.3;
                corona.material.color.setHex(0xffaa00);
                corona.material.opacity = 0.12;
            }
            const horizonFade = Math.min(1, Math.max(0, sunY / 40));
            disc.material.opacity = horizonFade;
            disc.material.transparent = true;
        }

        this.moonMesh.visible = -sunY > -20;
        if (this.moonMesh.visible) {
            const moonDisc = this.moonMesh.userData.disc;
            const moonGlow = this.moonMesh.userData.glow;
            const moonHorizonFade = Math.min(1, Math.max(0, -sunY / 40));
            moonDisc.material.opacity = moonHorizonFade;
            moonDisc.material.transparent = true;
            moonGlow.material.opacity = 0.15 * moonHorizonFade;
        }

        // Base sky color (before weather)
        if (dayFactor > 0.1) {
            this._skyColor.copy(SKY_COLORS.day).lerp(SKY_COLORS.dawn, dawnDuskFactor);
        } else {
            const nightBlend = Math.max(0, Math.min(1, (0.1 - dayFactor) * 10));
            this._skyColor.copy(SKY_COLORS.dawn).lerp(SKY_COLORS.night, nightBlend);
        }

        // Darken sky during weather
        const wi = this.weatherIntensity;
        if (wi > 0) {
            const isThunder = this.weather === WEATHER_TYPES.THUNDERSTORM;
            this._stormSkyColor.set(isThunder ? 0x2a2a3a : 0x5a6a7a);
            if (dayFactor < 0.3) {
                this._stormSkyColor.lerp(new THREE.Color(0x0a0a15), 0.6);
            }
            this._skyColor.lerp(this._stormSkyColor, wi * 0.7);
        }

        this.scene.background.copy(this._skyColor);

        // Sun light
        const sunDim = 1 - wi * 0.6;
        this.sunLight.intensity = Math.max(0, dayFactor) * 0.9 * sunDim;
        this._sunColor.copy(SUN_COLORS.day).lerp(SUN_COLORS.dawn, dawnDuskFactor);
        this.sunLight.color.copy(this._sunColor);

        // Ambient light
        const ambientIntensity = (0.15 + dayFactor * 0.5) * (1 - wi * 0.3);
        this.ambientLight.intensity = ambientIntensity;
        if (dayFactor < 0.2) {
            this.ambientLight.color.setHex(0x4466aa);
        } else {
            this.ambientLight.color.setHex(0xffffff);
        }

        // Moon light
        this.moonLight.intensity = Math.max(0, (1 - dayFactor) - 0.3) * 0.3 * (1 - wi * 0.8);

        // Hide sun/moon during heavy weather
        if (wi > 0.6) {
            this.sunMesh.visible = false;
            this.moonMesh.visible = false;
        }

        // --- Stars: visible at night, twinkling ---
        this.stars.visible = dayFactor < 0.3 && wi < 0.5;
        if (this.stars.visible) {
            const starOpacity = Math.min(1, (0.3 - dayFactor) * 5) * (1 - wi * 2);
            this.stars.material.uniforms.uOpacity.value = starOpacity;

            // Twinkle: modulate individual star sizes
            const phases = this.stars.userData.twinklePhases;
            const baseSizes = this.stars.userData.baseSizes;
            const sizeAttr = this.stars.geometry.attributes.size;
            if (sizeAttr) {
                const time = this._dayTime;
                for (let i = 0; i < phases.length; i++) {
                    const twinkle = 0.6 + 0.4 * Math.sin(time * (2 + phases[i]) + phases[i] * 10);
                    sizeAttr.array[i] = baseSizes[i] * twinkle;
                }
                sizeAttr.needsUpdate = true;
            }

            // Slowly rotate star field for immersion
            this.stars.rotation.y += dt * 0.002;
        }
    }

    _updateWeather(dt) {
        // Smoothly transition intensity
        const transitionSpeed = 0.3; // takes ~3s to fully transition
        if (this._targetIntensity > this.weatherIntensity) {
            this.weatherIntensity = Math.min(this._targetIntensity, this.weatherIntensity + transitionSpeed * dt);
        } else {
            this.weatherIntensity = Math.max(this._targetIntensity, this.weatherIntensity - transitionSpeed * dt);
        }

        // Weather timer
        this.weatherTimer -= dt;
        if (this.weatherTimer <= 0) {
            this._nextWeather();
        }
    }

    _nextWeather() {
        const types = [WEATHER_TYPES.CLEAR, WEATHER_TYPES.RAIN, WEATHER_TYPES.THUNDERSTORM];
        // Weighted: clear is more common
        const weights = [0.5, 0.3, 0.2];
        let r = Math.random();
        let newWeather = WEATHER_TYPES.CLEAR;
        for (let i = 0; i < types.length; i++) {
            r -= weights[i];
            if (r <= 0) { newWeather = types[i]; break; }
        }
        // Don't repeat same weather
        if (newWeather === this.weather) {
            newWeather = newWeather === WEATHER_TYPES.CLEAR ? WEATHER_TYPES.RAIN : WEATHER_TYPES.CLEAR;
        }

        this.weather = newWeather;
        if (newWeather === WEATHER_TYPES.CLEAR) {
            this.weatherTimer = CLEAR_MIN_DURATION + Math.random() * (CLEAR_MAX_DURATION - CLEAR_MIN_DURATION);
        } else {
            this.weatherTimer = WEATHER_MIN_DURATION + Math.random() * (WEATHER_MAX_DURATION - WEATHER_MIN_DURATION);
        }

        switch (this.weather) {
            case WEATHER_TYPES.CLEAR:
                this._targetIntensity = 0;
                break;
            case WEATHER_TYPES.RAIN:
                this._targetIntensity = 0.6 + Math.random() * 0.3;
                break;
            case WEATHER_TYPES.THUNDERSTORM:
                this._targetIntensity = 0.85 + Math.random() * 0.15;
                this._lightningTimer = 2 + Math.random() * 3;
                break;
        }
    }

    _updateRain(dt, cameraPosition) {
        const isRaining = this.weather === WEATHER_TYPES.RAIN || this.weather === WEATHER_TYPES.THUNDERSTORM;
        this.rain.visible = isRaining && this.weatherIntensity > 0.05;

        if (!this.rain.visible) return;

        // Update rain opacity based on intensity
        this.rain.material.opacity = this.weatherIntensity * 0.7;

        // Heavier rain during thunderstorm
        const isThunder = this.weather === WEATHER_TYPES.THUNDERSTORM;
        this.rain.material.size = isThunder ? 0.2 : 0.15;

        const positions = this.rain.geometry.attributes.position.array;

        for (let i = 0; i < RAIN_PARTICLE_COUNT; i++) {
            const i3 = i * 3;

            // Move rain down
            positions[i3 + 1] -= this._rainVelocities[i] * dt;

            // Add slight wind during thunderstorm
            if (isThunder) {
                positions[i3] += 3 * dt;
                positions[i3 + 2] += 1.5 * dt;
            }

            // Reset raindrop if below ground or out of area
            if (positions[i3 + 1] < -2) {
                positions[i3]     = (Math.random() - 0.5) * RAIN_AREA;
                positions[i3 + 1] = RAIN_HEIGHT + Math.random() * 10;
                positions[i3 + 2] = (Math.random() - 0.5) * RAIN_AREA;
            }
        }

        this.rain.geometry.attributes.position.needsUpdate = true;

        // Center rain on camera
        if (cameraPosition) {
            this.rain.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
        }
    }

    _updateLightning(dt, cameraPosition) {
        // Decay flash
        if (this._lightningFlash > 0) {
            this._lightningFlash -= dt * 4; // flash fades in ~0.25s
            if (this._lightningFlash < 0) this._lightningFlash = 0;
        }

        // Apply flash to lightning light
        this.lightningLight.intensity = this._lightningFlash * 8;

        // Flash overlay
        if (this._flashOverlay) {
            if (this._lightningFlash > 0.01) {
                this._flashOverlay.style.display = 'block';
                this._flashOverlay.style.opacity = this._lightningFlash * 0.4;
            } else {
                this._flashOverlay.style.display = 'none';
            }
        }

        // Only strike during thunderstorms
        if (this.weather !== WEATHER_TYPES.THUNDERSTORM || this.weatherIntensity < 0.5) {
            this.lightningLight.intensity = 0;
            return;
        }

        this._lightningTimer -= dt;
        if (this._lightningTimer <= 0) {
            this._triggerLightning(cameraPosition);
            this._lightningTimer = LIGHTNING_MIN_INTERVAL + Math.random() * (LIGHTNING_MAX_INTERVAL - LIGHTNING_MIN_INTERVAL);
        }
    }

    _triggerLightning(cameraPosition) {
        // Flash intensity (sometimes double-flash)
        this._lightningFlash = 0.8 + Math.random() * 0.2;

        // Position lightning near player but offset randomly
        if (cameraPosition) {
            const offsetX = (Math.random() - 0.5) * 100;
            const offsetZ = (Math.random() - 0.5) * 100;
            this.lightningLight.position.set(
                cameraPosition.x + offsetX,
                200,
                cameraPosition.z + offsetZ
            );
        }

        // Occasionally do a double-flash
        if (Math.random() < 0.3) {
            setTimeout(() => {
                this._lightningFlash = 0.6 + Math.random() * 0.3;
            }, 150);
        }
    }

    get timeString() {
        const hours = (this.timeOfDay * 24 + 6) % 24;
        const h = Math.floor(hours);
        const m = Math.floor((hours - h) * 60);
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    }

    get weatherString() {
        return this.weather;
    }

    add(object) {
        this.scene.add(object);
    }

    remove(object) {
        this.scene.remove(object);
    }
}
