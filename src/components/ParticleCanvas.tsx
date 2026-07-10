import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { AppSettings, Particle } from '../types';
import { COLOR_THEMES } from '../themes';

interface ParticleCanvasProps {
  settings: AppSettings;
}

export interface ParticleCanvasRef {
  explode: () => void;
  implode: () => void;
  recolor: () => void;
  shatter: () => void;
}

export const ParticleCanvas = forwardRef<ParticleCanvasRef, ParticleCanvasProps>(
  ({ settings }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    
    // Web Audio Synthesizer for Heartbeat & Magical Chimes
    const prevBeatCycleRef = useRef(0);
    const audioCtxRef = useRef<AudioContext | null>(null);

    const playBeatSound = (isLub: boolean) => {
      try {
        if (!settings.soundEnabled) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const now = ctx.currentTime;

        // Base heartbeat synthesizer: layered sine + triangle waves for a chest-thumping bass impact
        const oscSine = ctx.createOscillator();
        const oscTri = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gainNode = ctx.createGain();

        oscSine.connect(filter);
        oscTri.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        // Sinusoidal sub-bass layer
        oscSine.type = 'sine';
        oscSine.frequency.setValueAtTime(isLub ? 52 : 44, now);
        oscSine.frequency.exponentialRampToValueAtTime(5, now + (isLub ? 0.18 : 0.14));

        // Triangle punchy layer (contains odd harmonics to sound solid on mobile/laptop speakers)
        oscTri.type = 'triangle';
        oscTri.frequency.setValueAtTime(isLub ? 68 : 58, now);
        oscTri.frequency.exponentialRampToValueAtTime(10, now + (isLub ? 0.15 : 0.11));

        // Resonant lowpass filter to emulate chest wall damping and acoustic pressure
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(isLub ? 120 : 100, now);
        filter.frequency.exponentialRampToValueAtTime(30, now + (isLub ? 0.2 : 0.15));
        filter.Q.setValueAtTime(6, now); // Add resonance for punchy thuds

        // Master amplitude envelope
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(isLub ? 0.85 : 0.52, now + 0.012); // Slightly higher volume
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + (isLub ? 0.28 : 0.22));

        oscSine.start(now);
        oscSine.stop(now + (isLub ? 0.3 : 0.24));
        oscTri.start(now);
        oscTri.stop(now + (isLub ? 0.3 : 0.24));

        // Sweet crystal star chimes in Birthday Mode
        if (settings.isBirthdayMode) {
          const chimeOsc = ctx.createOscillator();
          const chimeGain = ctx.createGain();
          
          chimeOsc.connect(chimeGain);
          chimeGain.connect(ctx.destination);

          chimeOsc.type = 'sine';
          
          // Beautiful pentatonic sequence: G5, A5, C6, D6, E6
          const scale = isLub ? [783.99, 987.77, 1174.66] : [880.00, 1046.50, 1318.51];
          const noteIndex = Math.floor(now * 0.7) % scale.length;
          const freq = scale[noteIndex];

          chimeOsc.frequency.setValueAtTime(freq, now);
          chimeOsc.frequency.linearRampToValueAtTime(freq * 1.002, now + 0.35);

          chimeGain.gain.setValueAtTime(0, now);
          chimeGain.gain.linearRampToValueAtTime(0.06, now + 0.01);
          chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

          chimeOsc.start(now);
          chimeOsc.stop(now + 0.55);
        }
      } catch (err) {
        console.warn('Audio Context failed to trigger sound safely', err);
      }
    };
    
    // Mouse tracking
    const mouseRef = useRef({ x: -1000, y: -1000, active: false });
    const smoothMouseRef = useRef({ x: -1000, y: -1000 });
    
    // Canvas dimensions
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    
    // Active theme object
    const currentTheme = COLOR_THEMES.find((t) => t.id === settings.colorTheme) || COLOR_THEMES[0];

    // Expose control triggers to parent
    useImperativeHandle(ref, () => ({
      explode: () => {
        const cx = dimensions.width / 2;
        const cy = dimensions.height / 2;
        triggerForcePulse(cx, cy, 32);
      },
      implode: () => {
        // Draw all particles inward by reversing velocities
        particlesRef.current.forEach((p) => {
          p.vx = -p.vx * 1.5;
          p.vy = -p.vy * 1.5;
        });
      },
      recolor: () => {
        assignColorsToParticles();
      },
      shatter: () => {
        // Chaos mode
        particlesRef.current.forEach((p) => {
          p.vx = (Math.random() - 0.5) * 45;
          p.vy = (Math.random() - 0.5) * 45;
        });
      },
    }));

    // Helper to trigger a sudden shockwave from a point
    const triggerForcePulse = (cx: number, cy: number, maxForce = 20) => {
      particlesRef.current.forEach((p) => {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < 400) {
          const intensity = (400 - dist) / 400;
          const force = intensity * maxForce * (1 + Math.random() * 0.5);
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
          p.alpha = 1.0; // Flash particle
        }
      });
    };

    // Math formulas for Heart Shape
    // Parametric heart curve: returns normalized coordinates in range [-1, 1]
    const getHeartCurvePoint = (t: number) => {
      // Standard formulas
      // x = 16 * sin^3(t)
      // y = 13 * cos(t) - 5 * cos(2t) - 2 * cos(3t) - cos(4t)
      const x = 16 * Math.pow(Math.sin(t), 3);
      // Negated so heart points downwards in Canvas coordinate system
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      
      // Normalized: Max x is 16, Max y is approx 17. Division by 17 yields range [-1, 1]
      return {
        x: x / 17,
        y: y / 17,
      };
    };

    // Checks if a point lies inside the mathematical heart shape (implicit equation)
    const isInsideHeart = (x: number, y: number) => {
      // Implicit formula: (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
      // We scale slightly to align with the normalized range of our parametric curve
      const px = x * 1.2;
      const py = y * 1.2 + 0.1; // adjust offset slightly for perfect centroid centering
      const f = Math.pow(px * px + py * py - 1, 3) - px * px * py * py * py;
      return f <= 0;
    };

    // Initialize/Re-initialize particles
    const initParticles = (count: number) => {
      const newParticles: Particle[] = [];
      const palette = currentTheme.colors;

      // Group 1: Boundary curve particles (65%) -> creates the dense sparkling outline
      const boundaryCount = Math.floor(count * 0.65);
      for (let i = 0; i < boundaryCount; i++) {
        // Distribute uniformly along the perimeter
        const t = (i / boundaryCount) * Math.PI * 2;
        const pt = getHeartCurvePoint(t);
        
        // Add a small amount of fluff/noise so the line is soft and misty (like the reference picture)
        const fluffRadius = 0.03 + Math.random() * 0.05;
        const fluffAngle = Math.random() * Math.PI * 2;
        const hx = pt.x + Math.cos(fluffAngle) * fluffRadius;
        const hy = pt.y + Math.sin(fluffAngle) * fluffRadius;

        newParticles.push(createParticleObj(hx, hy, palette));
      }

      // Group 2: Internal/Volume particles (25%) -> fills the inside of the heart
      const internalCount = Math.floor(count * 0.25);
      let attempts = 0;
      let internalAdded = 0;
      
      while (internalAdded < internalCount && attempts < internalCount * 10) {
        attempts++;
        // Generate coordinates in bounding box
        const hx = (Math.random() - 0.5) * 2.2;
        const hy = (Math.random() - 0.6) * 2.2; // shifted slightly higher
        
        if (isInsideHeart(hx, hy)) {
          newParticles.push(createParticleObj(hx, hy, palette));
          internalAdded++;
        }
      }

      // Fallback if mathematical bounding rejection fails to populate
      if (internalAdded < internalCount) {
        for (let i = internalAdded; i < internalCount; i++) {
          const t = Math.random() * Math.PI * 2;
          const pt = getHeartCurvePoint(t);
          const r = Math.random(); // scaling factor inside
          newParticles.push(createParticleObj(pt.x * r, pt.y * r, palette));
        }
      }

      // Group 3: Free drifting sparks/Aura stardust (10%) -> loose particles outside the boundaries
      const auraCount = count - boundaryCount - internalAdded;
      for (let i = 0; i < auraCount; i++) {
        const t = Math.random() * Math.PI * 2;
        const pt = getHeartCurvePoint(t);
        // Scale outside the heart boundary
        const r = 1.05 + Math.random() * 0.35;
        newParticles.push(createParticleObj(pt.x * r, pt.y * r, palette));
      }

      particlesRef.current = newParticles;
    };

    // Helper to create a unified particle object
    const createParticleObj = (hx: number, hy: number, palette: string[]): Particle => {
      const baseAlpha = 0.15 + Math.random() * 0.7;
      const color = palette[Math.floor(Math.random() * palette.length)];
      
      // Spawn them in a beautiful random explosion from center, or randomized locations
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      const centerX = screenWidth / 2;
      const centerY = screenHeight / 2;
      
      // Slightly offset scatter around screen center for nice introductory assembly
      const spawnAngle = Math.random() * Math.PI * 2;
      const spawnDist = 100 + Math.random() * 300;
      const x = centerX + Math.cos(spawnAngle) * spawnDist;
      const y = centerY + Math.sin(spawnAngle) * spawnDist;

      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        hx,
        hy,
        speedOffset: 0.4 + Math.random() * 0.8,
        sizeOffset: Math.random(),
        alpha: baseAlpha,
        baseAlpha,
        color,
        glow: Math.random() > 0.4,
      };
    };

    // Recolor existing particles when theme changes
    const assignColorsToParticles = () => {
      const palette = currentTheme.colors;
      particlesRef.current.forEach((p) => {
        p.color = palette[Math.floor(Math.random() * palette.length)];
      });
    };

    // Handle initial resize and resize events
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const handleResize = () => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        setDimensions({ width, height });
        
        canvas.width = width;
        canvas.height = height;
      };

      // Set initial dimensions
      handleResize();

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Reinitialize when count changes
    useEffect(() => {
      initParticles(settings.particleCount);
    }, [settings.particleCount]);

    // Apply color changes dynamically
    useEffect(() => {
      assignColorsToParticles();
    }, [settings.colorTheme]);

    // Active animation loop
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let animationFrameId: number;

      // Tracking frames to control time
      let lastTime = performance.now();

      const render = (time: number) => {
        const delta = (time - lastTime) / 16.666; // Normalized timestep around 60fps
        lastTime = time;

        const { width, height } = dimensions;
        
        // Beautiful dark frame fade to create organic trails (motion blur effect)
        // Draw translucent dark background
        ctx.fillStyle = currentTheme.background;
        ctx.fillRect(0, 0, width, height);

        // Core Heart geometry parameters
        const centerX = width / 2;
        const centerY = height / 2 - (height * 0.03); // offset slightly upwards for look

        // Compute beating scale dynamically using biological thump-thump formula
        let beatScaleFactor = 1.0;
        if (settings.isBeating && settings.beatSpeed > 0) {
          const speedFactor = time * 0.0028 * settings.beatSpeed;
          const beatCycle = speedFactor % Math.PI;
          
          // Primary heavy pulse (lub)
          const pulse1 = Math.exp(-Math.pow(beatCycle - 0.4, 2) / 0.015) * 0.16;
          // Secondary rebound pulse (dub)
          const pulse2 = Math.exp(-Math.pow(beatCycle - 0.72, 2) / 0.01) * 0.075;
          
          beatScaleFactor = 1.0 + pulse1 + pulse2;

          // Sound crossing trigger
          const prevBeatCycle = prevBeatCycleRef.current;
          prevBeatCycleRef.current = beatCycle;

          if (settings.soundEnabled) {
            // Check threshold crossings for lub (0.4) and dub (0.72)
            const crossedLub = (prevBeatCycle < 0.4 && beatCycle >= 0.4) || (prevBeatCycle > beatCycle && (beatCycle >= 0.4 || prevBeatCycle < 0.4));
            const crossedDub = (prevBeatCycle < 0.72 && beatCycle >= 0.72) || (prevBeatCycle > beatCycle && prevBeatCycle < 0.72 && beatCycle >= 0.72);

            if (crossedLub) {
              playBeatSound(true);
            } else if (crossedDub) {
              playBeatSound(false);
            }
          }
        }

        // Base sizing based on screen bounds
        const computedBaseScale = Math.min(width, height) * 0.22 * settings.heartScale;
        const finalScale = computedBaseScale * beatScaleFactor;

        // Smooth mouse positioning interpolation to eliminate jitter
        const targetMouse = mouseRef.current;
        const smoothMouse = smoothMouseRef.current;
        
        if (targetMouse.active) {
          if (smoothMouse.x === -1000) {
            smoothMouse.x = targetMouse.x;
            smoothMouse.y = targetMouse.y;
          } else {
            smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.15;
            smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.15;
          }
        } else {
          // Slowly move smooth mouse out of range when inactive
          smoothMouse.x = -1000;
          smoothMouse.y = -1000;
        }

        // Set global composite operation to lighter for beautiful additive blending glow (hotspot highlights where dense)
        ctx.globalCompositeOperation = 'lighter';

        // Physics Updates & Drawing
        const particles = particlesRef.current;
        const count = particles.length;

        for (let i = 0; i < count; i++) {
          const p = particles[i];

          // Compute home anchor for this frame
          const targetX = centerX + p.hx * finalScale;
          const targetY = centerY + p.hy * finalScale;

          // Thermal noise / Brownian drift for ambient sparkle (makes heart feel alive and smoky)
          const thermalScale = 0.15;
          const tx = targetX + (Math.random() - 0.5) * thermalScale * finalScale;
          const ty = targetY + (Math.random() - 0.5) * thermalScale * finalScale;

          // 1. Spring force to target
          const dx = tx - p.x;
          const dy = ty - p.y;
          
          // Apply individualized speed variation to create organic, floating delays
          let springStrength = settings.springStiffness * p.speedOffset;
          
          // Special custom physics for He Mengqi Birthday Mode: stardust floats upwards
          if (settings.isBirthdayMode && i % 5 === 0) {
            springStrength *= 0.15; // weaken spring connection to form a smoky tail
            p.vy -= 0.14 * p.speedOffset; // lift up gently
            p.vx += Math.sin(time * 0.0025 + p.speedOffset * 12) * 0.12; // soft sway
            
            // Recirculate stardust back to the bottom once it floats off-screen
            if (p.y < -40) {
              p.y = height + Math.random() * 40;
              p.x = centerX + (Math.random() - 0.5) * finalScale * 1.6;
              p.vx = (Math.random() - 0.5) * 2;
              p.vy = -1 - Math.random() * 2;
            }
          }
          
          p.vx += dx * springStrength;
          p.vy += dy * springStrength;

          // 2. Mouse physical force
          if (targetMouse.active && smoothMouse.x !== -1000) {
            const mdx = p.x - smoothMouse.x;
            const mdy = p.y - smoothMouse.y;
            const mdistSq = mdx * mdx + mdy * mdy;
            const mdist = Math.sqrt(mdistSq) || 1;

            if (mdist < settings.interactionRadius) {
              const force = (settings.interactionRadius - mdist) / settings.interactionRadius;
              
              if (settings.interactionMode === 'repel') {
                // Radial push outwards
                const strength = force * 4.5 * p.speedOffset;
                p.vx += (mdx / mdist) * strength;
                p.vy += (mdy / mdist) * strength;
              } else if (settings.interactionMode === 'attract') {
                // Radial pull inwards
                const strength = force * 4.5 * p.speedOffset;
                p.vx -= (mdx / mdist) * strength;
                p.vy -= (mdy / mdist) * strength;
              } else if (settings.interactionMode === 'vortex') {
                // Rotational orbital swirl around cursor
                const strength = force * 5.0 * p.speedOffset;
                p.vx += (-mdy / mdist) * strength;
                p.vy += (mdx / mdist) * strength;
              } else if (settings.interactionMode === 'gravity_flow') {
                // Mouse acts like a massive downward draft pulling local items
                const strength = force * 6.0;
                p.vy += strength * 0.5;
                p.vx += (mdx / mdist) * strength * 0.2;
              }
            }
          }

          // 3. Apply physics equations (friction and gravity)
          p.vx *= settings.damping;
          p.vy *= settings.damping;
          
          // Apply gravity if enabled
          p.vy += settings.gravity * 0.28;

          // 4. Update coordinates
          p.x += p.vx * delta;
          p.y += p.vy * delta;

          // 5. Scintillation/Sparkle flash loop
          if (settings.sparkleRate > 0 && Math.random() < settings.sparkleRate * 0.015) {
            p.alpha = 1.0; // Flash bright!
          } else {
            // Decay back to organic base alpha
            p.alpha += (p.baseAlpha - p.alpha) * 0.08 * delta;
          }

          // 6. Draw particle
          const size = settings.particleSize * (0.55 + p.sizeOffset * 0.9);
          
          // Draw standard particle core
          ctx.beginPath();
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
          
          // Create RGBA fill matching custom sparkle opacity
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();

          // Draw an additional outer soft glowing halo for larger/glowing-flagged particles
          if (p.glow) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, size * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha * 0.25; // much fainter outer ring
            ctx.fill();
          }
        }

        // Reset global alpha and drawing state
        ctx.globalAlpha = 1.0;
        ctx.globalCompositeOperation = 'source-over';

        // Draw a soft ambient radial background gradient right behind the heart center for visual comfort
        const gradientRadius = finalScale * 1.8;
        const radialGrad = ctx.createRadialGradient(
          centerX, centerY, 0,
          centerX, centerY, gradientRadius || 1
        );
        radialGrad.addColorStop(0, currentTheme.glowColor);
        radialGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = radialGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, gradientRadius, 0, Math.PI * 2);
        ctx.fill();

        // Restore composite operation for potential HUD drawing
        ctx.globalCompositeOperation = 'source-over';

        animationFrameId = requestAnimationFrame(render);
      };

      animationFrameId = requestAnimationFrame(render);

      return () => {
        cancelAnimationFrame(animationFrameId);
      };
    }, [dimensions, settings, currentTheme]);

    // Handle mouse event listeners
    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || e.touches.length === 0) return;
      mouseRef.current = {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
        active: true,
      };
    };

    const handleTouchEnd = () => {
      mouseRef.current.active = false;
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      // Trigger a shockwave
      triggerForcePulse(clickX, clickY, 26);
    };

    return (
      <canvas
        id="particle-heart-canvas"
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="absolute inset-0 block cursor-crosshair select-none"
        style={{ background: currentTheme.background }}
      />
    );
  }
);

ParticleCanvas.displayName = 'ParticleCanvas';
