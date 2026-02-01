"use client";

import { useEffect, useRef, useCallback } from "react";

/**
 * ============================================================
 * GENERATIVE MYCELIUM GROWTH VISUALIZATION (OPTIMIZED)
 * ============================================================
 * 
 * Performance-optimized radial mycelium network
 * - Delta-time normalized movement
 * - Viewport culling for off-screen branches
 * - Scroll velocity smoothing
 * - Batched rendering with thickness grouping
 * 
 * ============================================================
 */

// ============================================================
// TYPES
// ============================================================

interface Point {
  x: number;
  y: number;
  thickness: number;
}

interface GrowthTip {
  x: number;
  y: number;
  angle: number;
  thickness: number;
  generation: number;
  speed: number;
  life: number;
  // Cached distance squared from burst (avoid sqrt every frame)
  distSqFromBurst: number;
}

interface Branch {
  points: Point[];
  growing: boolean;
  // Bounding box for viewport culling
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

// ============================================================
// PRECOMPUTED LOOKUP TABLES (avoid Math.cos/sin per frame)
// ============================================================
const LUT_SIZE = 360;
const COS_LUT: number[] = new Array(LUT_SIZE);
const SIN_LUT: number[] = new Array(LUT_SIZE);
for (let i = 0; i < LUT_SIZE; i++) {
  const rad = (i / LUT_SIZE) * Math.PI * 2;
  COS_LUT[i] = Math.cos(rad);
  SIN_LUT[i] = Math.sin(rad);
}

const fastCos = (angle: number): number => {
  const idx = ((((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * LUT_SIZE) | 0;
  return COS_LUT[idx];
};

const fastSin = (angle: number): number => {
  const idx = ((((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * LUT_SIZE) | 0;
  return SIN_LUT[idx];
};

// ============================================================
// CONSTANTS
// ============================================================

const TARGET_FPS = 60;
const TARGET_FRAME_TIME = 1000 / TARGET_FPS;

const BACKGROUND_COLOR = "#89A203";
const ROOT_COLOR = "rgba(255, 255, 255, 0.9)";

// Growth parameters - thinner fibers, more detail
const MAX_TIPS = 200;              // Fewer branches for better performance
const BRANCH_PROBABILITY = 0.025;  // Less branching for smoother animation
const MAX_GENERATION = 5;
const BASE_THICKNESS = 3.5;        // Zoomed base
const MIN_THICKNESS = 0.6;         // Zoomed tips
const GROWTH_SPEED = 6;            // Slower growth speed
const ANGLE_VARIANCE = 0.1;        // Subtle curves
const THICKNESS_DECAY = 0.99;      // Slower taper
const GROWTH_ITERATIONS = 2;       // Fewer iterations per frame for smoother animation

// ============================================================
// COMPONENT
// ============================================================

export default function MyceliumVisualization() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const tipsRef = useRef<GrowthTip[]>([]);
  const branchesRef = useRef<Branch[]>([]);
  const isScrollingRef = useRef(false);
  const scrollDirectionRef = useRef<'down' | 'up' | null>(null);
  const lastScrollYRef = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Delta-time tracking for frame-rate independent animation
  const lastFrameTimeRef = useRef(0);
  const deltaTimeRef = useRef(1);
  
  // Scroll velocity for smooth acceleration/deceleration
  const scrollVelocityRef = useRef(0);
  const targetScrollVelocityRef = useRef(0);
  
  // Viewport bounds for culling (updated on scroll)
  const viewportRef = useRef({ top: 0, bottom: 0, left: 0, right: 0 });
  
  // Frame counter for passive growth timing
  const frameCountRef = useRef(0);
  
  // Point object pool to reduce GC pressure
  const pointPoolRef = useRef<Point[]>([]);
  const getPooledPoint = (x: number, y: number, thickness: number): Point => {
    const pool = pointPoolRef.current;
    if (pool.length > 0) {
      const p = pool.pop()!;
      p.x = x;
      p.y = y;
      p.thickness = thickness;
      return p;
    }
    return { x, y, thickness };
  };
  
  // Initial root animation state
  const initialRootCompleteRef = useRef(false);
  const burstPointRef = useRef({ x: 0, y: 0 });
  const initialBranchCountRef = useRef(0); // Track how many branches are part of initial root
  const bloomCompleteRef = useRef(false);
  const bloomFramesRef = useRef(0);

  // Handle scroll events - track direction and velocity
  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;
    const delta = currentScrollY - lastScrollYRef.current;
    
    // Determine scroll direction and velocity
    if (delta > 0) {
      scrollDirectionRef.current = 'down';
      targetScrollVelocityRef.current = Math.min(delta / 5, 3); // Clamp velocity
    } else if (delta < 0) {
      scrollDirectionRef.current = 'up';
      targetScrollVelocityRef.current = Math.max(delta / 5, -3);
    }
    
    lastScrollYRef.current = currentScrollY;
    isScrollingRef.current = true;
    
    // Update viewport bounds for culling
    const vh = window.innerHeight;
    viewportRef.current = {
      top: currentScrollY - vh * 0.5,
      bottom: currentScrollY + vh * 1.5,
      left: -100,
      right: window.innerWidth + 100
    };
    
    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Longer timeout prevents flicker, velocity smoothing handles transition
    scrollTimeoutRef.current = setTimeout(() => {
      isScrollingRef.current = false;
      scrollDirectionRef.current = null;
      targetScrollVelocityRef.current = 0;
    }, 120);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // ========== SETUP ==========
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      // Use full document height for scrollable canvas
      const height = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        window.innerHeight * 4 // Minimum 4 viewport heights
      );
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
      
      // Burst point where radial growth begins (lowered on page)
      burstPointRef.current = {
        x: width / 2,
        y: window.innerHeight * 0.32
      };
      
      // Reset state
      tipsRef.current = [];
      branchesRef.current = [];
      initialRootCompleteRef.current = true;
      bloomCompleteRef.current = true;
      
      // Initialize radial growth directly (no top root)
      initializeRadialGrowth();
      initialBranchCountRef.current = branchesRef.current.length;
    };

    // ========== INITIALIZE RADIAL GROWTH ==========
    const initializeRadialGrowth = () => {
      const burstX = burstPointRef.current.x;
      const burstY = burstPointRef.current.y;
      
      // Fewer initial tips, more organic distribution
      const numTips = 10 + Math.floor(Math.random() * 5); // 10-14 tips
      
      for (let i = 0; i < numTips; i++) {
        let angle: number;
        let maxDist: number;
        let thicknessMult: number;
        let speedMult: number;
        
        if (i < 2) {
          // First couple go UP along the initial root path to blend it in
          angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
          maxDist = 20 + Math.random() * 30;
          thicknessMult = 0.8 + Math.random() * 0.4; // Thicker near core
          speedMult = 0.6 + Math.random() * 0.5;
        } else if (i < 5) {
          // Next few go downward (continuing root direction)
          angle = Math.PI / 2 + (Math.random() - 0.5) * 1.0;
          maxDist = 25 + Math.random() * 45;
          thicknessMult = 0.9 + Math.random() * 0.5; // Thicker near core
          speedMult = 0.5 + Math.random() * 0.7;
        } else {
          // Rest are random but avoid straight up (where main root is)
          angle = Math.random() * Math.PI * 2;
          // Avoid angles too close to straight up
          if (angle > Math.PI * 1.3 && angle < Math.PI * 1.7) {
            angle += Math.PI * 0.5; // Shift away from up
          }
          maxDist = 15 + Math.random() * 50;
          thicknessMult = 0.7 + Math.random() * 0.5; // Thicker near core
          speedMult = 0.4 + Math.random() * 0.8;
        }
        
        // Add wobble
        angle += (Math.random() - 0.5) * 0.3;
        
        const startX = burstX;
        const startY = burstY;
        
        tipsRef.current.push({
          x: startX,
          y: startY,
          angle,
          thickness: BASE_THICKNESS * thicknessMult,
          generation: 0,
          speed: GROWTH_SPEED * speedMult,
          life: -maxDist, // Use negative life to store max distance
          distSqFromBurst: 0 // Starts at burst point
        });
        
        branchesRef.current.push({
          points: [getPooledPoint(startX, startY, BASE_THICKNESS * thicknessMult)],
          growing: true,
          minX: startX,
          maxX: startX,
          minY: startY,
          maxY: startY
        });
      }
    };

    // ========== UPDATE BLOOM (OPTIMIZED) ==========
    const updateBloom = () => {
      if (bloomCompleteRef.current) return;
      
      bloomFramesRef.current++;
      
      // Run bloom for ~40 frames (shorter, subtler bloom)
      if (bloomFramesRef.current > 40) {
        bloomCompleteRef.current = true;
        return;
      }
      
      const canvasWidth = canvas.width / (window.devicePixelRatio || 1);
      const canvasHeight = canvas.height / (window.devicePixelRatio || 1);
      const margin = 50;
      const burstX = burstPointRef.current.x;
      const burstY = burstPointRef.current.y;
      
      // Grow radial tips during bloom
      const tipCount = tipsRef.current.length;
      for (let index = initialBranchCountRef.current; index < tipCount; index++) {
        const tip = tipsRef.current[index];
        const branch = branchesRef.current[index];
        
        if (!branch?.growing) continue;
        
        // Get max distance from life (stored as negative initially)
        const maxDist = tip.life < 0 ? -tip.life : 40;
        if (tip.life < 0) tip.life = 0; // Reset to positive
        tip.life++;
        
        // Use squared distance to avoid sqrt
        const dx = tip.x - burstX;
        const dy = tip.y - burstY;
        const distSqFromCenter = dx * dx + dy * dy;
        const maxDistSq = maxDist * maxDist;
        
        // Each tip has its own max distance
        if (distSqFromCenter > maxDistSq) {
          continue;
        }
        
        if (tip.x < -margin || tip.x > canvasWidth + margin ||
            tip.y < -margin || tip.y > canvasHeight + margin) {
          branch.growing = false;
          continue;
        }
        
        // More wobble for organic look
        tip.angle += (Math.random() - 0.5) * ANGLE_VARIANCE * 1.5;
        tip.x += fastCos(tip.angle) * tip.speed * 0.7;
        tip.y += fastSin(tip.angle) * tip.speed * 0.7;
        tip.thickness = Math.max(MIN_THICKNESS, tip.thickness * THICKNESS_DECAY);
        
        branch.points.push(getPooledPoint(tip.x, tip.y, tip.thickness));
        
        // Update bounding box
        if (tip.x < branch.minX) branch.minX = tip.x;
        if (tip.x > branch.maxX) branch.maxX = tip.x;
        if (tip.y < branch.minY) branch.minY = tip.y;
        if (tip.y > branch.maxY) branch.maxY = tip.y;
      }
    };

    // ========== UPDATE GROWTH (OPTIMIZED) ==========
    const updateGrowth = (passive: boolean = false) => {
      if (!initialRootCompleteRef.current) return;
      
      // Smooth velocity interpolation for natural acceleration/deceleration
      scrollVelocityRef.current += (targetScrollVelocityRef.current - scrollVelocityRef.current) * 0.15;
      
      const dt = deltaTimeRef.current;
      const velocity = Math.abs(scrollVelocityRef.current);
      
      // Passive mode: deterministic slow growth based on frame count (no random skipping)
      if (passive) {
        if (!isScrollingRef.current && frameCountRef.current % 8 !== 0) return;
      } else {
        // Active scrolling: skip if velocity is negligible
        if (velocity < 0.05) return;
      }
      
      const canvasWidth = canvas.width / (window.devicePixelRatio || 1);
      const canvasHeight = canvas.height / (window.devicePixelRatio || 1);
      const margin = 50;
      const burstX = burstPointRef.current.x;
      const burstY = burstPointRef.current.y;
      
      // Precompute max distance once
      const maxDistSq = Math.max(burstX, canvasWidth - burstX) ** 2 + 
                        Math.max(burstY, canvasHeight - burstY) ** 2;
      
      // RETRACT when scrolling up (velocity-based retraction speed)
      if (scrollDirectionRef.current === 'up' && velocity > 0.1) {
        const initialCount = initialBranchCountRef.current;
        const bloomRadiusSq = 40 * 40; // Squared to avoid sqrt
        const retractCount = Math.max(1, Math.floor(velocity * dt));
        
        for (let i = initialCount; i < branchesRef.current.length; i++) {
          const branch = branchesRef.current[i];
          
          // Keep at least 2 points to maintain connection
          for (let r = 0; r < retractCount && branch.points.length > 2; r++) {
            const lastPoint = branch.points[branch.points.length - 1];
            const dx = lastPoint.x - burstX;
            const dy = lastPoint.y - burstY;
            const distSq = dx * dx + dy * dy;
            
            // Only retract points beyond the bloom radius (squared comparison)
            if (distSq > bloomRadiusSq) {
              // Return point to pool
              pointPoolRef.current.push(branch.points.pop()!);
              
              if (tipsRef.current[i] && branch.points.length > 0) {
                const newLastPoint = branch.points[branch.points.length - 1];
                tipsRef.current[i].x = newLastPoint.x;
                tipsRef.current[i].y = newLastPoint.y;
                tipsRef.current[i].thickness = newLastPoint.thickness;
              }
            } else {
              break; // Stop retracting this branch
            }
          }
        }
        return;
      }
      
      // Growth speed multiplier based on scroll velocity and delta time
      const growthMult = passive ? 0.5 : Math.min(1.5, 0.5 + velocity * 0.5);
      const dtAdjustedGrowth = growthMult * dt;
      
      // GROW tips
      const tipCount = tipsRef.current.length;
      for (let i = 0; i < tipCount; i++) {
        const tip = tipsRef.current[i];
        const branch = branchesRef.current[i];
        
        if (!branch?.growing) continue;
        
        tip.life++;
        
        // Use cached distance squared, update incrementally
        const dx = tip.x - burstX;
        const dy = tip.y - burstY;
        tip.distSqFromBurst = dx * dx + dy * dy;
        
        // Stop if outside rectangular bounds
        if (tip.x < -margin || tip.x > canvasWidth + margin ||
            tip.y < -margin || tip.y > canvasHeight + margin) {
          branch.growing = false;
          continue;
        }
        
        // Add organic wobble (scaled by delta time)
        tip.angle += (Math.random() - 0.5) * ANGLE_VARIANCE * dt;
        
        // Move tip using lookup tables for faster trig
        const moveAmount = tip.speed * dtAdjustedGrowth;
        tip.x += fastCos(tip.angle) * moveAmount;
        tip.y += fastSin(tip.angle) * moveAmount;
        
        // Taper thickness (delta-time adjusted decay)
        const decayAmount = 1 - (1 - THICKNESS_DECAY) * dt;
        tip.thickness = Math.max(MIN_THICKNESS, tip.thickness * decayAmount);
        
        // Add point to branch using object pool
        const newPoint = getPooledPoint(tip.x, tip.y, tip.thickness);
        branch.points.push(newPoint);
        
        // Update bounding box
        if (tip.x < branch.minX) branch.minX = tip.x;
        if (tip.x > branch.maxX) branch.maxX = tip.x;
        if (tip.y < branch.minY) branch.minY = tip.y;
        if (tip.y > branch.maxY) branch.maxY = tip.y;
        
        // Branching - more likely closer to center (using squared distance)
        const normalizedDistSq = tip.distSqFromBurst / maxDistSq;
        const branchZone = normalizedDistSq > 0.0025 && normalizedDistSq < 0.36; // 0.05² and 0.6²
        const branchChance = (branchZone ? BRANCH_PROBABILITY * 1.5 : BRANCH_PROBABILITY * 0.5) * dt;
        
        if (Math.random() < branchChance && 
            tip.generation < MAX_GENERATION && 
            tipCount < MAX_TIPS &&
            tip.thickness > MIN_THICKNESS * 1.5) {
          
          const branchDir = Math.random() > 0.5 ? 1 : -1;
          const branchAngle = tip.angle + branchDir * (0.3 + Math.random() * 0.6);
          const newThickness = tip.thickness * (0.6 + Math.random() * 0.3);
          
          tipsRef.current.push({
            x: tip.x,
            y: tip.y,
            angle: branchAngle,
            thickness: newThickness,
            generation: tip.generation + 1,
            speed: tip.speed * (0.85 + Math.random() * 0.15),
            life: 0,
            distSqFromBurst: tip.distSqFromBurst
          });
          
          branchesRef.current.push({
            points: [getPooledPoint(tip.x, tip.y, newThickness)],
            growing: true,
            minX: tip.x,
            maxX: tip.x,
            minY: tip.y,
            maxY: tip.y
          });
        }
      }
    };

    // ========== RENDER (OPTIMIZED) ==========
    const render = (timestamp: number) => {
      // Delta time calculation for frame-rate independence
      if (lastFrameTimeRef.current === 0) {
        lastFrameTimeRef.current = timestamp;
      }
      const rawDelta = timestamp - lastFrameTimeRef.current;
      lastFrameTimeRef.current = timestamp;
      
      // Clamp delta to prevent huge jumps (e.g., tab was inactive)
      const clampedDelta = Math.min(rawDelta, 50);
      deltaTimeRef.current = clampedDelta / TARGET_FRAME_TIME;
      frameCountRef.current++;
      
      const canvasWidth = canvas.width / (window.devicePixelRatio || 1);
      const canvasHeight = canvas.height / (window.devicePixelRatio || 1);
      
      // Get viewport for culling
      const vp = viewportRef.current;
      const cullPadding = 200; // Extra padding for thick lines
      
      // Clear with background
      ctx.fillStyle = BACKGROUND_COLOR;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      
      // Batch draw all branches with same style
      ctx.strokeStyle = ROOT_COLOR;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      
      // Optimized rendering with viewport culling and batched thickness
      const branchCount = branchesRef.current.length;
      for (let b = 0; b < branchCount; b++) {
        const branch = branchesRef.current[b];
        if (branch.points.length < 2) continue;
        
        // Viewport culling: skip branches entirely outside visible area
        if (branch.maxY < vp.top - cullPadding ||
            branch.minY > vp.bottom + cullPadding ||
            branch.maxX < vp.left - cullPadding ||
            branch.minX > vp.right + cullPadding) {
          continue;
        }
        
        // Draw entire branch, batching similar thicknesses
        ctx.beginPath();
        ctx.moveTo(branch.points[0].x, branch.points[0].y);
        
        let lastThickness = branch.points[0].thickness;
        ctx.lineWidth = lastThickness;
        
        const pointCount = branch.points.length;
        for (let i = 1; i < pointCount; i++) {
          const p = branch.points[i];
          
          // Only stroke and restart if thickness changed significantly (>1px)
          // Increased threshold from 0.5 to reduce stroke calls
          if (Math.abs(p.thickness - lastThickness) > 1.0) {
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(branch.points[i - 1].x, branch.points[i - 1].y);
            ctx.lineWidth = p.thickness;
            lastThickness = p.thickness;
          }
          
          ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
      
      // Update bloom animation (automatic after initial root)
      if (initialRootCompleteRef.current && !bloomCompleteRef.current) {
        updateBloom();
      }
      
      // Update radial growth (only when scrolling and bloom is done)
      if (initialRootCompleteRef.current && bloomCompleteRef.current) {
        for (let i = 0; i < GROWTH_ITERATIONS; i++) {
          updateGrowth();
        }
        // Also grow slowly in passive mode when not scrolling
        updateGrowth(true);
      }
      
      animationRef.current = requestAnimationFrame(render);
    };

    // ========== INIT ==========
    // Initialize viewport bounds
    viewportRef.current = {
      top: -window.innerHeight * 0.5,
      bottom: window.innerHeight * 1.5,
      left: -100,
      right: window.innerWidth + 100
    };
    
    resize();
    animationRef.current = requestAnimationFrame(render);
    
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleScroll);
      cancelAnimationFrame(animationRef.current);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScroll]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full"
      style={{ background: BACKGROUND_COLOR }}
    />
  );
}
