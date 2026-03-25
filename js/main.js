import { Renderer } from './engine/Renderer.js';
import { GameScene } from './engine/Scene.js';
import { Camera } from './engine/Camera.js';
import { GameLoop } from './engine/GameLoop.js';
import { World } from './world/World.js';
import { TextureAtlas } from './world/TextureAtlas.js';
import { Player } from './player/Player.js';
import { PlayerController } from './player/PlayerController.js';
import { InputManager } from './player/InputManager.js';
import { BlockPlacer } from './interaction/BlockPlacer.js';
import { HUD } from './ui/HUD.js';
import { Inventory } from './ui/Inventory.js';
import { ChestUI } from './ui/ChestUI.js';
import { EntityManager } from './entities/EntityManager.js';
import { TorchManager } from './world/TorchManager.js';
import { SoundManager } from './engine/SoundManager.js';

// Initialize engine
const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const gameScene = new GameScene();
const camera = new Camera(renderer);

// Initialize texture atlas and world
const atlas = new TextureAtlas();
const world = new World(gameScene, 8, atlas);

// Initialize player
const player = new Player();
const inputManager = new InputManager();
const playerController = new PlayerController(player, camera, inputManager, world);

// Find a land spawn point (avoid ocean)
let spawnX = 0, spawnZ = 0;
for (let attempt = 0; attempt < 20; attempt++) {
    world.updateChunksAroundPlayer(spawnX, spawnZ);
    const biome = world.terrainGen.getBiome(spawnX, spawnZ);
    if (biome !== 'Ocean' && biome !== 'Beach') break;
    spawnX += 16;
    spawnZ += 16;
}
world.updateChunksAroundPlayer(spawnX, spawnZ);
const spawnHeight = world.getHeightAt(spawnX, spawnZ);
player.position.set(spawnX, spawnHeight + 2, spawnZ);

// Initialize sound
const soundManager = new SoundManager();

// Initialize torch manager
const torchManager = new TorchManager(gameScene, world);
world.torchManager = torchManager;

// Initialize interaction
const blockPlacer = new BlockPlacer(world, player, camera, gameScene);

// Initialize entities (animals)
const entityManager = new EntityManager(gameScene, world);

// Initialize UI
const hud = new HUD(player, world);
const inventory = new Inventory(player, camera);

// Initialize chest UI
const chestUI = new ChestUI(player, camera, inventory);

// Connect systems
blockPlacer.inventory = inventory;
blockPlacer.entityManager = entityManager;
blockPlacer.gameScene = gameScene;
blockPlacer.chestUI = chestUI;
blockPlacer.soundManager = soundManager;
playerController.soundManager = soundManager;

// Game loop
function update(dt) {
    gameScene.update(dt, camera.camera.position);

    // Don't process game input while inventory/chest is open or sleeping
    const uiOpen = inventory.isOpen || chestUI.isOpen;
    if (!uiOpen && !blockPlacer.isSleeping) {
        playerController.update(dt);
    }
    if (!uiOpen) {
        blockPlacer.update(dt, inputManager);
    }

    world.updateChunksAroundPlayer(player.position.x, player.position.z);
    torchManager.update(dt, player.position);
    const mobDamage = entityManager.update(dt, player.position, gameScene);
    player.updateTimers(dt);

    // Apply mob damage to player (survival only)
    if (mobDamage > 0 && !player.isCreative) {
        player.takeDamage(mobDamage);
    }

    // Respawn if dead (survival only)
    if (player.isDead) {
        const ry = world.getHeightAt(0, 0);
        player.respawn(0, ry + 2, 0);
    }

    // Underwater overlay
    const uwOverlay = document.getElementById('underwater-overlay');
    if (uwOverlay) {
        if (playerController.headUnderwater) {
            uwOverlay.classList.add('active');
        } else {
            uwOverlay.classList.remove('active');
        }
    }

    // Apply mob damage sound
    if (mobDamage > 0 && !player.isCreative && soundManager) {
        soundManager.playHurt();
    }

    hud.update(dt, world, renderer.info, gameScene, entityManager);
    inputManager.resetFrame();
}

function render() {
    renderer.render(gameScene.scene, camera.camera);
}

const gameLoop = new GameLoop(update, render);
gameLoop.start();

// Start ambient sound on first user interaction
document.addEventListener('click', () => soundManager.startAmbient(), { once: true });
