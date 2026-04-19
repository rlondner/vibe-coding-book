// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Cube setup
const geometry = new THREE.BoxGeometry(2, 2, 2);
const material = new THREE.MeshStandardMaterial({ 
    color: 0xffffff,
    roughness: 0.5,
    metalness: 0.5 
});
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040); // Soft white light
scene.add(ambientLight);

// Red point light
const pointLight = new THREE.PointLight(0xff0000, 1, 100);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

camera.position.z = 5;

// UI Interaction
const sliders = {
    x: document.getElementById('rotX'),
    y: document.getElementById('rotY'),
    z: document.getElementById('rotZ')
};

function animate() {
    requestAnimationFrame(animate);

    // Update rotation from sliders
    cube.rotation.x = parseFloat(sliders.x.value);
    cube.rotation.y = parseFloat(sliders.y.value);
    cube.rotation.z = parseFloat(sliders.z.value);

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
