// Cube class with Blinn-Phong shading
class Cube {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;

        // Cube size
        this.size = 100;

        // Rotation angles (in degrees)
        this.rotationX = 30;
        this.rotationY = 45;
        this.rotationZ = 0;

        // Light source properties
        this.lightColor = { r: 255, g: 200, b: 150 };
        this.lightPos = { x: 150, y: 100, z: 200 };

        // Blinn-Phong lighting parameters
        this.ambientStrength = 0.15;
        this.diffuseStrength = 0.6;
        this.specularStrength = 0.8;
        this.shininess = 64;

        // Viewer position (for specular calculation)
        this.viewPos = { x: 0, y: 0, z: -500 };

        // Auto rotate
        this.autoRotate = true;

        // Define cube vertices (centered at origin, unit cube)
        this.vertices = [
            { x: -1, y: -1, z: -1 }, // 0
            { x: 1, y: -1, z: -1 },  // 1
            { x: 1, y: 1, z: -1 },   // 2
            { x: -1, y: 1, z: -1 },  // 3
            { x: -1, y: -1, z: 1 },  // 4
            { x: 1, y: -1, z: 1 },   // 5
            { x: 1, y: 1, z: 1 },    // 6
            { x: -1, y: 1, z: 1 }    // 7
        ];

        // Define faces with their normals
        this.faces = [
            { vertices: [0, 1, 2, 3], normal: { x: 0, y: 0, z: -1 } },  // Front
            { vertices: [5, 4, 7, 6], normal: { x: 0, y: 0, z: 1 } },   // Back
            { vertices: [4, 0, 3, 7], normal: { x: -1, y: 0, z: 0 } },  // Left
            { vertices: [1, 5, 6, 2], normal: { x: 1, y: 0, z: 0 } },   // Right
            { vertices: [3, 2, 6, 7], normal: { x: 0, y: 1, z: 0 } },   // Top
            { vertices: [4, 5, 1, 0], normal: { x: 0, y: -1, z: 0 } }   // Bottom
        ];

        // Base colors for each face
        this.faceColors = [
            { r: 100, g: 150, b: 255 },  // Front - Blue
            { r: 255, g: 100, b: 100 },  // Back - Red
            { r: 100, g: 255, b: 100 },  // Left - Green
            { r: 255, g: 255, b: 100 },  // Right - Yellow
            { r: 255, g: 100, b: 255 },  // Top - Magenta
            { r: 100, g: 255, b: 255 }   // Bottom - Cyan
        ];
    }

    // Convert degrees to radians
    toRadians(degrees) {
        return degrees * Math.PI / 180;
    }

    // Rotate a point around the X axis
    rotateX(point, angle) {
        const rad = this.toRadians(angle);
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return {
            x: point.x,
            y: point.y * cos - point.z * sin,
            z: point.y * sin + point.z * cos
        };
    }

    // Rotate a point around the Y axis
    rotateY(point, angle) {
        const rad = this.toRadians(angle);
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return {
            x: point.x * cos + point.z * sin,
            y: point.y,
            z: -point.x * sin + point.z * cos
        };
    }

    // Rotate a point around the Z axis
    rotateZ(point, angle) {
        const rad = this.toRadians(angle);
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return {
            x: point.x * cos - point.y * sin,
            y: point.x * sin + point.y * cos,
            z: point.z
        };
    }

    // Apply all rotations to a point
    rotate(point) {
        let rotated = { ...point };
        rotated = this.rotateX(rotated, this.rotationX);
        rotated = this.rotateY(rotated, this.rotationY);
        rotated = this.rotateZ(rotated, this.rotationZ);
        return rotated;
    }

    // Normalize a vector
    normalize(v) {
        const length = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
        if (length === 0) return { x: 0, y: 0, z: 0 };
        return { x: v.x / length, y: v.y / length, z: v.z / length };
    }

    // Dot product of two vectors
    dot(v1, v2) {
        return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
    }

    // Project 3D point to 2D screen coordinates
    project(point) {
        const scale = 300 / (300 + point.z * this.size);
        return {
            x: this.centerX + point.x * this.size * scale,
            y: this.centerY + point.y * this.size * scale,
            z: point.z,
            scale: scale
        };
    }

    // Calculate face center in world space
    getFaceCenter(face, transformedVertices) {
        const center = { x: 0, y: 0, z: 0 };
        face.vertices.forEach(vi => {
            center.x += transformedVertices[vi].x;
            center.y += transformedVertices[vi].y;
            center.z += transformedVertices[vi].z;
        });
        return {
            x: center.x / face.vertices.length,
            y: center.y / face.vertices.length,
            z: center.z / face.vertices.length
        };
    }

    // Blinn-Phong shading calculation
    calculateBlinnPhong(normal, faceCenter) {
        // Rotate the normal to match cube orientation
        let rotatedNormal = { ...normal };
        rotatedNormal = this.rotateX(rotatedNormal, this.rotationX);
        rotatedNormal = this.rotateY(rotatedNormal, this.rotationY);
        rotatedNormal = this.rotateZ(rotatedNormal, this.rotationZ);
        rotatedNormal = this.normalize(rotatedNormal);

        // Light direction (from surface point to light)
        const lightDir = this.normalize({
            x: this.lightPos.x - faceCenter.x,
            y: this.lightPos.y - faceCenter.y,
            z: this.lightPos.z - faceCenter.z
        });

        // View direction (from surface point to viewer)
        const viewDir = this.normalize({
            x: this.viewPos.x - faceCenter.x,
            y: this.viewPos.y - faceCenter.y,
            z: this.viewPos.z - faceCenter.z
        });

        // Halfway vector (between light and view direction)
        const halfwayDir = this.normalize({
            x: lightDir.x + viewDir.x,
            y: lightDir.y + viewDir.y,
            z: lightDir.z + viewDir.z
        });

        // Ambient component
        const ambient = this.ambientStrength;

        // Diffuse component (Lambertian)
        const diff = Math.max(0, this.dot(rotatedNormal, lightDir));
        const diffuse = this.diffuseStrength * diff;

        // Specular component (Blinn-Phong)
        const spec = Math.max(0, this.dot(rotatedNormal, halfwayDir));
        const specular = this.specularStrength * Math.pow(spec, this.shininess);

        return {
            ambient,
            diffuse,
            specular,
            diffAngle: diff
        };
    }

    // Apply Blinn-Phong lighting to a color
    applyLighting(color, lightColor, lighting) {
        const r = color.r * (lighting.ambient + lighting.diffuse) + lightColor.r * lighting.specular;
        const g = color.g * (lighting.ambient + lighting.diffuse) + lightColor.g * lighting.specular;
        const b = color.b * (lighting.ambient + lighting.diffuse) + lightColor.b * lighting.specular;

        return {
            r: Math.min(255, Math.floor(r)),
            g: Math.min(255, Math.floor(g)),
            b: Math.min(255, Math.floor(b))
        };
    }

    // Draw the light source indicator
    drawLightSource() {
        const lightProjected = this.project({
            x: this.lightPos.x / this.size,
            y: this.lightPos.y / this.size,
            z: this.lightPos.z / this.size
        });

        // Draw light glow
        const gradient = this.ctx.createRadialGradient(
            lightProjected.x, lightProjected.y, 0,
            lightProjected.x, lightProjected.y, 40
        );
        gradient.addColorStop(0, `rgba(${this.lightColor.r}, ${this.lightColor.g}, ${this.lightColor.b}, 1)`);
        gradient.addColorStop(0.3, `rgba(${this.lightColor.r}, ${this.lightColor.g}, ${this.lightColor.b}, 0.5)`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        this.ctx.beginPath();
        this.ctx.arc(lightProjected.x, lightProjected.y, 40, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        // Draw light center
        this.ctx.beginPath();
        this.ctx.arc(lightProjected.x, lightProjected.y, 10, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgb(${this.lightColor.r}, ${this.lightColor.g}, ${this.lightColor.b})`;
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        // Draw light rays
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const rayStart = 15;
            const rayEnd = 35;
            this.ctx.beginPath();
            this.ctx.moveTo(
                lightProjected.x + Math.cos(angle) * rayStart,
                lightProjected.y + Math.sin(angle) * rayStart
            );
            this.ctx.lineTo(
                lightProjected.x + Math.cos(angle) * rayEnd,
                lightProjected.y + Math.sin(angle) * rayEnd
            );
            this.ctx.strokeStyle = `rgba(${this.lightColor.r}, ${this.lightColor.g}, ${this.lightColor.b}, 0.5)`;
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
    }

    // Draw the cube with Blinn-Phong shading
    draw() {
        // Clear canvas with dark background
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Draw grid
        this.drawGrid();

        // Draw light source
        this.drawLightSource();

        // Transform all vertices
        const transformedVertices = this.vertices.map(v => {
            const scaled = { x: v.x * this.size, y: v.y * this.size, z: v.z * this.size };
            return this.rotate(scaled);
        });

        // Project vertices to 2D
        const projectedVertices = transformedVertices.map(v => this.project({
            x: v.x / this.size,
            y: v.y / this.size,
            z: v.z / this.size
        }));

        // Sort faces by depth (painter's algorithm)
        const sortedFaces = this.faces.map((face, index) => {
            const avgZ = face.vertices.reduce((sum, vi) => sum + transformedVertices[vi].z, 0) / 4;
            return { face, index, avgZ };
        }).sort((a, b) => b.avgZ - a.avgZ);

        // Draw each face
        sortedFaces.forEach(({ face, index }) => {
            const points = face.vertices.map(vi => projectedVertices[vi]);
            const faceCenter = this.getFaceCenter(face, transformedVertices);

            // Calculate Blinn-Phong lighting
            const lighting = this.calculateBlinnPhong(face.normal, faceCenter);

            // Back-face culling based on normal
            if (lighting.diffAngle < 0) {
                // Face is pointing away, still draw but darker
            }

            // Apply Blinn-Phong lighting
            const litColor = this.applyLighting(this.faceColors[index], this.lightColor, lighting);

            // Draw face
            this.ctx.beginPath();
            this.ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) {
                this.ctx.lineTo(points[i].x, points[i].y);
            }
            this.ctx.closePath();

            // Fill with Blinn-Phong lit color
            this.ctx.fillStyle = `rgb(${litColor.r}, ${litColor.g}, ${litColor.b})`;
            this.ctx.fill();

            // Draw edges with highlight
            this.ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + lighting.specular * 0.5})`;
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // Add specular highlight overlay
            if (lighting.specular > 0.01) {
                const avgX = points.reduce((sum, p) => sum + p.x, 0) / 4;
                const avgY = points.reduce((sum, p) => sum + p.y, 0) / 4;

                const specGradient = this.ctx.createRadialGradient(
                    avgX, avgY, 0,
                    avgX, avgY, 60
                );
                specGradient.addColorStop(0, `rgba(255, 255, 255, ${lighting.specular * 0.4})`);
                specGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

                this.ctx.beginPath();
                this.ctx.moveTo(points[0].x, points[0].y);
                for (let i = 1; i < points.length; i++) {
                    this.ctx.lineTo(points[i].x, points[i].y);
                }
                this.ctx.closePath();
                this.ctx.fillStyle = specGradient;
                this.ctx.fill();
            }
        });

        // Draw vertices
        projectedVertices.forEach((p, i) => {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
            this.ctx.fillStyle = '#fff';
            this.ctx.fill();
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });

        // Draw lighting info
        this.drawLightingInfo();
    }

    // Draw lighting components visualization
    drawLightingInfo() {
        const infoX = 15;
        const infoY = this.height - 140;

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(infoX - 10, infoY - 10, 200, 130);
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.strokeRect(infoX - 10, infoY - 10, 200, 130);

        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillStyle = '#fff';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('Blinn-Phong Components', infoX, infoY + 5);

        this.ctx.font = '12px Arial';
        this.ctx.fillStyle = '#aaa';
        this.ctx.fillText(`Ambient: ${(this.ambientStrength * 100).toFixed(0)}%`, infoX + 5, infoY + 30);
        this.ctx.fillText(`Diffuse: ${(this.diffuseStrength * 100).toFixed(0)}%`, infoX + 5, infoY + 50);
        this.ctx.fillText(`Specular: ${(this.specularStrength * 100).toFixed(0)}%`, infoX + 5, infoY + 70);
        this.ctx.fillText(`Shininess: ${this.shininess}`, infoX + 5, infoY + 90);

        // Color legend
        const colors = [
            { label: 'Ambient', color: '#4a4a4a' },
            { label: 'Diffuse', color: '#4a8aff' },
            { label: 'Specular', color: '#ffffff' }
        ];

        let legendY = infoY + 115;
        this.ctx.font = '11px Arial';
        colors.forEach((item, i) => {
            const x = infoX + 5 + (i * 60);
            this.ctx.fillStyle = item.color;
            this.ctx.fillRect(x, legendY - 8, 12, 12);
            this.ctx.strokeStyle = '#333';
            this.ctx.strokeRect(x, legendY - 8, 12, 12);
            this.ctx.fillStyle = '#888';
            this.ctx.fillText(item.label, x + 15, legendY + 2);
        });
    }

    // Draw a reference grid
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(100, 100, 150, 0.3)';
        this.ctx.lineWidth = 1;

        const gridSize = 250;
        const gridStep = 25;

        // Horizontal lines
        for (let x = -gridSize; x <= gridSize; x += gridStep) {
            const start = this.project({ x: x / this.size, y: 2, z: -2 });
            const end = this.project({ x: x / this.size, y: 2, z: 2 });
            this.ctx.beginPath();
            this.ctx.moveTo(start.x, start.y);
            this.ctx.lineTo(end.x, end.y);
            this.ctx.stroke();
        }

        // Vertical lines
        for (let z = -gridSize; z <= gridSize; z += gridStep) {
            const start = this.project({ x: -2 / this.size, y: 2, z: z / this.size });
            const end = this.project({ x: 2 / this.size, y: 2, z: z / this.size });
            this.ctx.beginPath();
            this.ctx.moveTo(start.x, start.y);
            this.ctx.lineTo(end.x, end.y);
            this.ctx.stroke();
        }
    }

    // Update rotation and redraw
    update() {
        if (this.autoRotate) {
            this.rotationY = (this.rotationY + 0.5) % 360;
        }
        this.draw();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('cubeCanvas');
    const cube = new Cube(canvas);

    // Slider elements
    const rotateXSlider = document.getElementById('rotateX');
    const rotateYSlider = document.getElementById('rotateY');
    const rotateZSlider = document.getElementById('rotateZ');
    const rotateXValue = document.getElementById('rotateXValue');
    const rotateYValue = document.getElementById('rotateYValue');
    const rotateZValue = document.getElementById('rotateZValue');

    // Light controls
    const lightColorPicker = document.getElementById('lightColor');
    const lightXSlider = document.getElementById('lightX');
    const lightYSlider = document.getElementById('lightY');
    const lightZSlider = document.getElementById('lightZ');
    const lightXValue = document.getElementById('lightXValue');
    const lightYValue = document.getElementById('lightYValue');
    const lightZValue = document.getElementById('lightZValue');
    const autoRotateCheckbox = document.getElementById('autoRotate');
    const resetBtn = document.getElementById('resetBtn');

    // Blinn-Phong parameters
    const ambientStrengthSlider = document.getElementById('ambientStrength');
    const diffuseStrengthSlider = document.getElementById('diffuseStrength');
    const specularStrengthSlider = document.getElementById('specularStrength');
    const shininessSlider = document.getElementById('shininess');
    const ambientStrengthValue = document.getElementById('ambientStrengthValue');
    const diffuseStrengthValue = document.getElementById('diffuseStrengthValue');
    const specularStrengthValue = document.getElementById('specularStrengthValue');
    const shininessValue = document.getElementById('shininessValue');

    // Rotation slider event listeners
    rotateXSlider.addEventListener('input', (e) => {
        cube.rotationX = parseInt(e.target.value);
        rotateXValue.textContent = `${cube.rotationX}°`;
    });

    rotateYSlider.addEventListener('input', (e) => {
        cube.rotationY = parseInt(e.target.value);
        rotateYValue.textContent = `${cube.rotationY}°`;
    });

    rotateZSlider.addEventListener('input', (e) => {
        cube.rotationZ = parseInt(e.target.value);
        rotateZValue.textContent = `${cube.rotationZ}°`;
    });

    // Light color event listener
    lightColorPicker.addEventListener('input', (e) => {
        const hex = e.target.value;
        cube.lightColor = {
            r: parseInt(hex.slice(1, 3), 16),
            g: parseInt(hex.slice(3, 5), 16),
            b: parseInt(hex.slice(5, 7), 16)
        };
    });

    // Light position event listeners
    lightXSlider.addEventListener('input', (e) => {
        cube.lightPos.x = parseInt(e.target.value);
        lightXValue.textContent = cube.lightPos.x;
    });

    lightYSlider.addEventListener('input', (e) => {
        cube.lightPos.y = parseInt(e.target.value);
        lightYValue.textContent = cube.lightPos.y;
    });

    lightZSlider.addEventListener('input', (e) => {
        cube.lightPos.z = parseInt(e.target.value);
        lightZValue.textContent = cube.lightPos.z;
    });

    // Auto rotate toggle
    autoRotateCheckbox.addEventListener('change', (e) => {
        cube.autoRotate = e.target.checked;
    });

    // Blinn-Phong parameter sliders
    ambientStrengthSlider.addEventListener('input', (e) => {
        cube.ambientStrength = parseInt(e.target.value) / 100;
        ambientStrengthValue.textContent = cube.ambientStrength.toFixed(2);
    });

    diffuseStrengthSlider.addEventListener('input', (e) => {
        cube.diffuseStrength = parseInt(e.target.value) / 100;
        diffuseStrengthValue.textContent = cube.diffuseStrength.toFixed(2);
    });

    specularStrengthSlider.addEventListener('input', (e) => {
        cube.specularStrength = parseInt(e.target.value) / 100;
        specularStrengthValue.textContent = cube.specularStrength.toFixed(2);
    });

    shininessSlider.addEventListener('input', (e) => {
        cube.shininess = parseInt(e.target.value);
        shininessValue.textContent = cube.shininess;
    });

    // Reset button
    resetBtn.addEventListener('click', () => {
        cube.rotationX = 30;
        cube.rotationY = 45;
        cube.rotationZ = 0;
        cube.lightPos = { x: 150, y: 100, z: 200 };
        cube.lightColor = { r: 255, g: 200, b: 150 };
        cube.autoRotate = true;

        // Update sliders
        rotateXSlider.value = 30;
        rotateYSlider.value = 45;
        rotateZSlider.value = 0;
        rotateXValue.textContent = '30°';
        rotateYValue.textContent = '45°';
        rotateZValue.textContent = '0°';

        lightXSlider.value = 150;
        lightYSlider.value = 100;
        lightZSlider.value = 200;
        lightXValue.textContent = '150';
        lightYValue.textContent = '100';
        lightZValue.textContent = '200';

        lightColorPicker.value = '#ffc896';

        // Reset Blinn-Phong parameters
        cube.ambientStrength = 0.15;
        cube.diffuseStrength = 0.6;
        cube.specularStrength = 0.8;
        cube.shininess = 64;

        ambientStrengthSlider.value = 15;
        diffuseStrengthSlider.value = 60;
        specularStrengthSlider.value = 80;
        shininessSlider.value = 64;

        ambientStrengthValue.textContent = '0.15';
        diffuseStrengthValue.textContent = '0.60';
        specularStrengthValue.textContent = '0.80';
        shininessValue.textContent = '64';

        autoRotateCheckbox.checked = true;
    });

    // Animation loop
    function animate() {
        cube.update();
        requestAnimationFrame(animate);
    }

    // Start animation
    animate();
});
