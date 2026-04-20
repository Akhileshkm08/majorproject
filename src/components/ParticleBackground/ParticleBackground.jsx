import { useEffect, useRef } from 'react';
import './ParticleBackground.css';

const ParticleBackground = ({ isLoading = false }) => {
    const containerRef = useRef(null);
    const initializedRef = useRef(false);
    const sceneRef = useRef(null);
    const isLoadingRef = useRef(isLoading);

    // Update loading ref when prop changes
    useEffect(() => {
        isLoadingRef.current = isLoading;

        if (sceneRef.current && sceneRef.current.triggerLoadingAnimation) {
            sceneRef.current.triggerLoadingAnimation(isLoading);
        }
    }, [isLoading]);

    useEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;

        let scene, camera, renderer, particles;
        let animationId = null;
        let morphInterval = null;
        let morphTimeout1 = null;
        let morphTimeout2 = null;
        let currentState = 'sphere';
        let loadingAnimationActive = false;
        const count = 12000;
        let time = 0;

        const loadLibraries = async () => {
            try {
                if (!window.THREE) {
                    await new Promise((resolve, reject) => {
                        const threeScript = document.createElement('script');
                        threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
                        threeScript.onload = resolve;
                        threeScript.onerror = reject;
                        document.head.appendChild(threeScript);
                    });
                }

                if (!window.gsap) {
                    await new Promise((resolve, reject) => {
                        const gsapScript = document.createElement('script');
                        gsapScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.7.1/gsap.min.js';
                        gsapScript.onload = resolve;
                        gsapScript.onerror = reject;
                        document.head.appendChild(gsapScript);
                    });
                }

                initScene();
            } catch (error) {
                console.error('Failed to load libraries:', error);
            }
        };

        const morphToLoading = () => {
            if (!particles || !window.gsap || !window.THREE) return;

            const gsap = window.gsap;
            const THREE = window.THREE;
            loadingAnimationActive = true;
            currentState = 'loading';

            // Stop the normal morph cycle
            if (morphInterval) clearInterval(morphInterval);
            if (morphTimeout1) clearTimeout(morphTimeout1);
            if (morphTimeout2) clearTimeout(morphTimeout2);

            const positions = particles.geometry.attributes.position.array;
            const colors = particles.geometry.attributes.color.array;
            const targetPositions = new Float32Array(count * 3);
            const targetColors = new Float32Array(count * 3);

            // Reset rotation smoothly
            gsap.to(particles.rotation, {
                x: 0, y: 0, z: 0,
                duration: 0.5,
                ease: "power2.out"
            });

            // All particles for 3 spinner semi-rings (smaller, tighter)
            const ring1Count = Math.floor(count / 3);
            const ring2Count = Math.floor(count / 3);
            const ring3Count = count - ring1Count - ring2Count;
            
            // Smaller, professional ring configurations
            const rings = [
                { radius: 2.2, thickness: 0.25, centerY: 3 },   // Inner ring
                { radius: 3.0, thickness: 0.2, centerY: 3 },    // Middle ring
                { radius: 3.8, thickness: 0.15, centerY: 3 }    // Outer ring
            ];

            // Base color - consistent purple theme
            const baseColor = new THREE.Color();
            baseColor.setHSL(0.72, 0.85, 0.6);

            let particleIndex = 0;

            // Create 3 semi-rings
            for (let ringIdx = 0; ringIdx < 3; ringIdx++) {
                const ring = rings[ringIdx];
                const ringParticleCount = ringIdx === 0 ? ring1Count : ringIdx === 1 ? ring2Count : ring3Count;
                
                for (let i = 0; i < ringParticleCount; i++) {
                    const t = i / ringParticleCount;
                    // Semi-circle: PI radians (180 degrees)
                    const angle = t * Math.PI;
                    
                    // Tight ring with minimal variation for clean look
                    const radiusVariation = (Math.random() - 0.5) * ring.thickness;
                    const radius = ring.radius + radiusVariation;
                    const depth = (Math.random() - 0.5) * 0.15;

                    targetPositions[particleIndex * 3] = Math.cos(angle) * radius;
                    targetPositions[particleIndex * 3 + 1] = Math.sin(angle) * radius + ring.centerY;
                    targetPositions[particleIndex * 3 + 2] = depth;

                    // Uniform color
                    targetColors[particleIndex * 3] = baseColor.r;
                    targetColors[particleIndex * 3 + 1] = baseColor.g;
                    targetColors[particleIndex * 3 + 2] = baseColor.b;
                    
                    particleIndex++;
                }
            }

            // Fast, immediate morphing animation
            for (let i = 0; i < count; i++) {
                const idx = i * 3;
                const delay = (i / count) * 0.15; // Quick stagger

                gsap.to(particles.geometry.attributes.position.array, {
                    [idx]: targetPositions[idx],
                    [idx + 1]: targetPositions[idx + 1],
                    [idx + 2]: targetPositions[idx + 2],
                    duration: 0.6,
                    delay: delay,
                    ease: "power3.out",
                    onUpdate: () => {
                        particles.geometry.attributes.position.needsUpdate = true;
                    }
                });

                gsap.to(particles.geometry.attributes.color.array, {
                    [idx]: targetColors[idx],
                    [idx + 1]: targetColors[idx + 1],
                    [idx + 2]: targetColors[idx + 2],
                    duration: 0.6,
                    delay: delay,
                    ease: "power3.out",
                    onUpdate: () => {
                        particles.geometry.attributes.color.needsUpdate = true;
                    }
                });
            }
        };

        const createTextPoints = (text) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const fontSize = 100;
            const padding = 20;

            ctx.font = `bold ${fontSize}px Arial`;
            const textMetrics = ctx.measureText(text);

            canvas.width = textMetrics.width + padding * 2;
            canvas.height = fontSize + padding * 2;

            ctx.fillStyle = 'white';
            ctx.font = `bold ${fontSize}px Arial`;
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';
            ctx.fillText(text, canvas.width / 2, canvas.height / 2);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const pixels = imageData.data;
            const points = [];

            for (let i = 0; i < pixels.length; i += 4) {
                if (pixels[i] > 128) {
                    const x = (i / 4) % canvas.width;
                    const y = Math.floor((i / 4) / canvas.width);
                    if (Math.random() < 0.3) {
                        points.push({
                            x: (x - canvas.width / 2) / (fontSize / 10),
                            y: -(y - canvas.height / 2) / (fontSize / 10)
                        });
                    }
                }
            }
            return points;
        };

        const morphToText = (text) => {
            if (!particles || !window.gsap || loadingAnimationActive) return;

            const gsap = window.gsap;
            currentState = 'text';
            const textPoints = createTextPoints(text);
            const positions = particles.geometry.attributes.position.array;
            const targetPositions = new Float32Array(count * 3);

            gsap.to(particles.rotation, { x: 0, y: 0, z: 0, duration: 0.5 });

            for (let i = 0; i < count; i++) {
                if (i < textPoints.length) {
                    targetPositions[i * 3] = textPoints[i].x;
                    targetPositions[i * 3 + 1] = textPoints[i].y;
                    targetPositions[i * 3 + 2] = 0;
                } else {
                    const angle = Math.random() * Math.PI * 2;
                    const radius = Math.random() * 20 + 10;
                    targetPositions[i * 3] = Math.cos(angle) * radius;
                    targetPositions[i * 3 + 1] = Math.sin(angle) * radius;
                    targetPositions[i * 3 + 2] = (Math.random() - 0.5) * 10;
                }
            }

            for (let i = 0; i < positions.length; i += 3) {
                gsap.to(particles.geometry.attributes.position.array, {
                    [i]: targetPositions[i],
                    [i + 1]: targetPositions[i + 1],
                    [i + 2]: targetPositions[i + 2],
                    duration: 2,
                    ease: "power2.inOut",
                    onUpdate: () => {
                        particles.geometry.attributes.position.needsUpdate = true;
                    }
                });
            }
        };

        const morphToSphere = () => {
            if (!particles || !window.gsap || !window.THREE) return;

            const THREE = window.THREE;
            const gsap = window.gsap;
            loadingAnimationActive = false;
            currentState = 'sphere';

            const positions = particles.geometry.attributes.position.array;
            const targetPositions = new Float32Array(count * 3);
            const colors = particles.geometry.attributes.color.array;

            for (let i = 0; i < count; i++) {
                const phi = Math.acos(-1 + (2 * i) / count);
                const theta = Math.sqrt(count * Math.PI) * phi;

                const x = 8 * Math.cos(theta) * Math.sin(phi);
                const y = 8 * Math.sin(theta) * Math.sin(phi);
                const z = 8 * Math.cos(phi);

                targetPositions[i * 3] = x + (Math.random() - 0.5) * 0.5;
                targetPositions[i * 3 + 1] = y + (Math.random() - 0.5) * 0.5;
                targetPositions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.5;

                const depth = Math.sqrt(x * x + y * y + z * z) / 8;
                const color = new THREE.Color();
                color.setHSL(0.5 + depth * 0.2, 0.7, 0.4 + depth * 0.3);
                colors[i * 3] = color.r;
                colors[i * 3 + 1] = color.g;
                colors[i * 3 + 2] = color.b;
            }

            for (let i = 0; i < positions.length; i += 3) {
                gsap.to(particles.geometry.attributes.position.array, {
                    [i]: targetPositions[i],
                    [i + 1]: targetPositions[i + 1],
                    [i + 2]: targetPositions[i + 2],
                    duration: 2,
                    ease: "power2.inOut",
                    onUpdate: () => {
                        particles.geometry.attributes.position.needsUpdate = true;
                    }
                });
            }

            for (let i = 0; i < colors.length; i += 3) {
                gsap.to(particles.geometry.attributes.color.array, {
                    [i]: colors[i],
                    [i + 1]: colors[i + 1],
                    [i + 2]: colors[i + 2],
                    duration: 2,
                    ease: "power2.inOut",
                    onUpdate: () => {
                        particles.geometry.attributes.color.needsUpdate = true;
                    }
                });
            }

            startMorphCycle();
        };

        const startMorphCycle = () => {
            if (morphInterval) clearInterval(morphInterval);
            if (morphTimeout1) clearTimeout(morphTimeout1);
            if (morphTimeout2) clearTimeout(morphTimeout2);

            morphTimeout1 = setTimeout(() => {
                if (!loadingAnimationActive) {
                    morphToText('AutoPrompt');
                    morphTimeout2 = setTimeout(() => {
                        if (!loadingAnimationActive) morphToSphere();
                    }, 5000);
                }
            }, 6000);

            morphInterval = setInterval(() => {
                if (!loadingAnimationActive) {
                    morphToText('AutoPrompt');
                    setTimeout(() => {
                        if (!loadingAnimationActive) morphToSphere();
                    }, 5000);
                }
            }, 20000);
        };

        const initScene = () => {
            const THREE = window.THREE;
            if (!containerRef.current) return;

            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setClearColor(0x000000, 1);

            while (containerRef.current.firstChild) {
                containerRef.current.removeChild(containerRef.current.firstChild);
            }
            containerRef.current.appendChild(renderer.domElement);

            camera.position.z = 25;

            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);

            for (let i = 0; i < count; i++) {
                const phi = Math.acos(-1 + (2 * i) / count);
                const theta = Math.sqrt(count * Math.PI) * phi;

                const x = 8 * Math.cos(theta) * Math.sin(phi);
                const y = 8 * Math.sin(theta) * Math.sin(phi);
                const z = 8 * Math.cos(phi);

                positions[i * 3] = x + (Math.random() - 0.5) * 0.5;
                positions[i * 3 + 1] = y + (Math.random() - 0.5) * 0.5;
                positions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.5;

                const color = new THREE.Color();
                const depth = Math.sqrt(x * x + y * y + z * z) / 8;
                color.setHSL(0.5 + depth * 0.2, 0.7, 0.4 + depth * 0.3);
                colors[i * 3] = color.r;
                colors[i * 3 + 1] = color.g;
                colors[i * 3 + 2] = color.b;
            }

            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const material = new THREE.PointsMaterial({
                size: 0.08,
                vertexColors: true,
                blending: THREE.AdditiveBlending,
                transparent: true,
                opacity: 0.8,
                sizeAttenuation: true
            });

            particles = new THREE.Points(geometry, material);
            scene.add(particles);

            // Expose loading trigger
            sceneRef.current = {
                triggerLoadingAnimation: (loading) => {
                    if (loading) {
                        morphToLoading();
                    } else {
                        morphToSphere();
                    }
                }
            };

            // Check if already loading on init
            if (isLoadingRef.current) {
                setTimeout(() => morphToLoading(), 100);
            }

            const animate = () => {
                animationId = requestAnimationFrame(animate);
                time += 0.016;

                if (particles && currentState === 'sphere') {
                    particles.rotation.y += 0.002;
                    particles.rotation.x += 0.0005;
                }

                // Spinner rotation - immediate, smooth, continuous
                if (loadingAnimationActive && particles) {
                    const positions = particles.geometry.attributes.position.array;
                    const ring1Count = Math.floor(count / 3);
                    const ring2Count = Math.floor(count / 3);
                    const centerY = 3;

                    // Smooth rotation speeds - constant angular velocity
                    const speed1 = 0.025;   // Ring 1 - clockwise
                    const speed2 = -0.018;  // Ring 2 - counter-clockwise
                    const speed3 = 0.022;   // Ring 3 - clockwise

                    // Ring 1 - inner
                    const cos1 = Math.cos(speed1);
                    const sin1 = Math.sin(speed1);
                    for (let i = 0; i < ring1Count; i++) {
                        const idx = i * 3;
                        const x = positions[idx];
                        const y = positions[idx + 1] - centerY;
                        positions[idx] = x * cos1 - y * sin1;
                        positions[idx + 1] = x * sin1 + y * cos1 + centerY;
                    }

                    // Ring 2 - middle
                    const cos2 = Math.cos(speed2);
                    const sin2 = Math.sin(speed2);
                    for (let i = ring1Count; i < ring1Count + ring2Count; i++) {
                        const idx = i * 3;
                        const x = positions[idx];
                        const y = positions[idx + 1] - centerY;
                        positions[idx] = x * cos2 - y * sin2;
                        positions[idx + 1] = x * sin2 + y * cos2 + centerY;
                    }

                    // Ring 3 - outer
                    const cos3 = Math.cos(speed3);
                    const sin3 = Math.sin(speed3);
                    for (let i = ring1Count + ring2Count; i < count; i++) {
                        const idx = i * 3;
                        const x = positions[idx];
                        const y = positions[idx + 1] - centerY;
                        positions[idx] = x * cos3 - y * sin3;
                        positions[idx + 1] = x * sin3 + y * cos3 + centerY;
                    }

                    particles.geometry.attributes.position.needsUpdate = true;
                }

                if (renderer && scene && camera) {
                    renderer.render(scene, camera);
                }
            };

            animate();
            startMorphCycle();

            const handleResize = () => {
                if (camera && renderer) {
                    camera.aspect = window.innerWidth / window.innerHeight;
                    camera.updateProjectionMatrix();
                    renderer.setSize(window.innerWidth, window.innerHeight);
                }
            };

            window.addEventListener('resize', handleResize);
        };

        loadLibraries();

        return () => {
            if (animationId) cancelAnimationFrame(animationId);
            if (morphInterval) clearInterval(morphInterval);
            if (morphTimeout1) clearTimeout(morphTimeout1);
            if (morphTimeout2) clearTimeout(morphTimeout2);
            if (renderer) renderer.dispose();
            initializedRef.current = false;
        };
    }, []);

    // Split text into individual spans for animation
    const loadingText = "Refining Prompt";
    
    return (
        <>
            <div ref={containerRef} className="particle-background" />
            <div className={`loading-overlay ${isLoading ? 'active' : ''}`}>
                <div className="loading-text">
                    {loadingText.split('').map((char, index) => (
                        <span key={index}>{char === ' ' ? '\u00A0' : char}</span>
                    ))}
                </div>
            </div>
        </>
    );
};

export default ParticleBackground;
