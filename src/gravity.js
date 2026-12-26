// gravity.js
// ---------------------------------------------------------------------------
// Everything related to the floating / bouncing tech icons on the home page.
//
// How it works, at a high level:
//   1. LAYOUT   - Build rows of <img> icons inside the container using normal
//                 CSS flow, then measure where each one landed on screen.
//   2. PHYSICS  - Create a Matter.js world (no gravity) with one circle body
//                 per icon, a static block behind the hero text, and four
//                 invisible walls around the container.
//   3. RENDER   - Every animation frame, copy each body's position/angle onto
//                 its <img>, gently straighten rotation, and add a small
//                 sine-wave "float" bob.
//   4. SCROLL   - When the user scrolls (and the toggle is on), give every
//                 icon a velocity "kick" in the scroll direction.
//
// The only thing App.js needs is the `useGravityIcons` hook at the bottom.
// ---------------------------------------------------------------------------

import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";

// ===========================================================================
// 1. LAYOUT HELPERS (plain DOM, no physics)
// ===========================================================================

const getIconsPerRow = (width) => {
  if (width < 480) return 3;
  if (width < 900) return 4;
  return 5;
};

const getIconSize = (containerWidth, iconsPerRow) => {
  const padding = containerWidth * 0.12; // matches 6vw each side in CSS
  const gapTotal = (iconsPerRow - 1) * 16; // ~16px gap between icons
  const size = (containerWidth - padding - gapTotal) / (iconsPerRow + 5);
  return Math.max(48, Math.min(160, size));
};

// Creates one <img> for an icon, sized for the current layout.
const createIconImg = (iconName, iconSize) => {
  const icon = document.createElement("img");
  icon.src = `/icons/${iconName}`;
  icon.title = iconName.replace(".svg", "");
  icon.className = "icon icon-layout-probe";

  // Dynamic size — overrides the CSS constant via higher specificity
  if (iconName === "zig.svg") {
    icon.style.width = `${Math.round(iconSize * 2.86)}px`;
    icon.style.height = `${iconSize * 0.35}px`;
  } else {
    icon.style.width = `${iconSize}px`;
    icon.style.height = `${iconSize}px`;
  }
  return icon;
};

// Mobile layout: shuffled icons, rows of slightly random length.
const buildRandomRows = (container, iconNames, iconsPerRow, iconSize) => {
  const iconElements = [];

  // Shuffle a copy so the original ICONS array stays untouched
  const shuffled = [...iconNames].sort(() => Math.random() - 0.5);

  let i = 0;
  while (i < shuffled.length) {
    // Vary row size ±1 around iconsPerRow, clamped so we don't overshoot
    const remaining = shuffled.length - i;
    const variance = Math.floor(Math.random() * 3) - 1; // -1, 0, or +1
    const rowSize = Math.min(Math.max(iconsPerRow + variance, 1), remaining);

    const row = document.createElement("div");
    row.className = "icon-row";

    shuffled.slice(i, i + rowSize).forEach((iconName) => {
      const icon = createIconImg(iconName, iconSize);
      row.appendChild(icon);
      iconElements.push({ iconName, img: icon });
    });

    container.appendChild(row);
    i += rowSize;
  }

  return iconElements;
};

// Desktop layout: icons in order, evenly sized rows.
const buildEvenIconRows = (container, iconNames, iconsPerRow, iconSize) => {
  const iconElements = [];

  for (let i = 0; i < iconNames.length; i += iconsPerRow) {
    const row = document.createElement("div");
    row.className = "icon-row";

    iconNames.slice(i, i + iconsPerRow).forEach((iconName) => {
      const icon = createIconImg(iconName, iconSize);
      row.appendChild(icon);
      iconElements.push({ iconName, img: icon });
    });

    container.appendChild(row);
  }

  return iconElements;
};

// Measures where each icon landed (center point, relative to the container).
const measureIcons = (container, iconElements) => {
  const containerRect = container.getBoundingClientRect();

  return iconElements.map(({ iconName, img }) => {
    const rect = img.getBoundingClientRect();
    return {
      iconName,
      img,
      pos: {
        x: rect.left - containerRect.left + rect.width / 2,
        y: rect.top - containerRect.top + rect.height / 2,
      },
      visualWidth: rect.width,
      visualHeight: rect.height,
    };
  });
};

// ===========================================================================
// 2. PHYSICS WORLD SETUP (Matter.js)
// ===========================================================================

// Collision categories (bit flags). On mobile, icons only collide with walls.
const CATEGORY_ICON = 0x0001;
const CATEGORY_WALL = 0x0002;

// Creates the physics body for one icon.
const createIconBody = (pos, radius, mobile) => {
  if (mobile) {
    // On mobile: collide with walls but not with other icons
    return Matter.Bodies.circle(pos.x, pos.y, radius, {
      // restitution = bounciness
      restitution: 0.9,
      frictionAir: 0.003,
      friction: 0.0005,
      density: 0.3,
      collisionFilter: { category: CATEGORY_ICON, mask: CATEGORY_WALL },
      render: { visible: false },
    });
  }

  return Matter.Bodies.circle(pos.x, pos.y, radius, {
    restitution: 0.8,
    frictionAir: 0.001,
    friction: 0.0005,
    density: 0.1,
    render: { visible: false },
  });
};

// Four invisible static walls just outside the container edges.
const createBoundaries = (cw, ch) => {
  const t = 100; // wall thickness
  const opts = {
    isStatic: true,
    collisionFilter: { category: CATEGORY_WALL },
    render: { visible: false },
  };

  return [
    Matter.Bodies.rectangle(cw / 2, ch + t / 2, cw * 2, t, opts), // bottom
    Matter.Bodies.rectangle(cw / 2, -t / 2, cw * 2, t, opts), // top
    Matter.Bodies.rectangle(-t / 2, ch / 2, t, ch * 2, opts), // left
    Matter.Bodies.rectangle(cw + t / 2, ch / 2, t, ch * 2, opts), // right
  ];
};

// Repulsion field - gently pushes icons away from edges (desktop only)
const applyRepulsion = (body, screenWidth, screenHeight) => {
  const margin = 90; // Start pushing when within 90px of edge
  const maxForce = 0.6; // Maximum push strength

  const { x, y } = body.position;
  let forceX = 0;
  let forceY = 0;

  if (x < margin) {
    forceX += maxForce * (1 - x / margin); // left edge
  } else if (x > screenWidth - margin) {
    forceX -= maxForce * (1 - (screenWidth - x) / margin); // right edge
  }

  if (y < margin) {
    forceY += maxForce * (1 - y / margin); // top edge
  } else if (y > screenHeight - margin) {
    forceY -= maxForce * (1 - (screenHeight - y) / margin); // bottom edge
  }

  if (forceX !== 0 || forceY !== 0) {
    Matter.Body.applyForce(body, body.position, { x: forceX, y: forceY });
  }
};

// ===========================================================================
// 3. PER-FRAME RENDER (sync <img> elements to physics bodies)
// ===========================================================================

const LIN_EPS = 0.2; // below this speed a body counts as "still"
const ANG_EPS = 0.04; // below this angular speed a body counts as "still"
const MAX_TURN = 0.03; // max correction applied to angular velocity per frame
const TURN_GAIN = 0.08; // how strongly icons rotate back upright
const ANG_DAMP = 0.9; // angular velocity damping per frame
const ANGLE_SNAP = 0.01; // snap to perfectly upright below this angle

// Normalizes an angle into the range [-PI, PI].
const normalizeAngle = (angle) => {
  const TWO_PI = Math.PI * 2;
  let a = angle % TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  if (a < -Math.PI) a += TWO_PI;
  return a;
};

// Nudges a body back toward angle 0 so icons don't stay tilted.
const straightenBody = (body) => {
  const a = normalizeAngle(body.angle);

  if (Math.abs(a) < ANGLE_SNAP) {
    Matter.Body.setAngle(body, 0);
    Matter.Body.setAngularVelocity(body, 0);
  } else {
    const desired = Math.max(-MAX_TURN, Math.min(MAX_TURN, -a * TURN_GAIN));
    Matter.Body.setAngularVelocity(body, body.angularVelocity * ANG_DAMP + desired);
  }
};

// ===========================================================================
// 4. SCROLL KICK
// ===========================================================================

// Gives every icon a push in the scroll direction plus a little spin.
const kickBodies = (bodies, scrollDelta, currentScrollY) => {
  const kick = 5;
  const direction = scrollDelta > 0 ? 1 : -1;

  bodies.forEach(({ body }, index) => {
    const xPush = Math.sin(index * 1.7 + currentScrollY * 0.01) * kick * 0.45;
    const yPush = direction * (1.8 + (index % 4) * 0.35);

    Matter.Body.setVelocity(body, {
      x: Math.max(-kick, Math.min(kick, body.velocity.x + xPush)),
      y: Math.max(-kick, Math.min(kick, body.velocity.y + yPush)),
    });

    const added = Math.cos(index * 1.3 + currentScrollY * 0.01) * 0.018;
    const cap = 0.12;
    Matter.Body.setAngularVelocity(
      body,
      Math.max(-cap, Math.min(cap, body.angularVelocity + added))
    );
  });
};

// ===========================================================================
// THE HOOK
// ===========================================================================

/**
 * Fills `containerRef` with icons and runs the physics simulation.
 *
 * @param containerRef         ref to the empty .icon-container div
 * @param iconNames            list of svg filenames in /public/icons
 * @param scrollPhysicsEnabled whether scrolling should kick the icons
 * @returns iconsLoaded        true once the icons have been created
 */
export function useGravityIcons(containerRef, iconNames, scrollPhysicsEnabled) {
  const [iconsLoaded, setIconsLoaded] = useState(false);

  const engineRef = useRef(null);
  const runnerRef = useRef(null);
  const bodiesRef = useRef([]);
  const isFallingRef = useRef(false);

  const scrollTimeoutRef = useRef(null);
  const lastScrollYRef = useRef(0);

  // --- Effect A: build icons + physics world, start the render loop -------
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    while (container.firstChild) container.removeChild(container.firstChild);

    const cw = container.offsetWidth;
    const ch = container.offsetHeight;
    const mobile = window.innerWidth < 768;

    console.log("Viewport / icon layout debug:", {
      windowInnerWidth: window.innerWidth,
      windowInnerHeight: window.innerHeight,
      containerWidth: cw,
      containerHeight: ch,
      mobile,
    });

    // 1. Layout
    const iconsPerRow = getIconsPerRow(cw);
    const iconSize = getIconSize(cw, iconsPerRow);
    const iconElements = mobile
      ? buildRandomRows(container, iconNames, iconsPerRow, iconSize)
      : buildEvenIconRows(container, iconNames, iconsPerRow, iconSize);
    const positionedIcons = measureIcons(container, iconElements);

    // 2. Physics world (zero gravity - icons just drift)
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 0 } });
    const runner = Matter.Runner.create();
    engineRef.current = engine;
    runnerRef.current = runner;

    const newBodies = positionedIcons.map(
      ({ img: icon, pos, visualWidth, visualHeight }, index) => {
        // Switch the icon from CSS-flow layout to absolute positioning
        icon.classList.remove("icon-layout-probe");
        icon.style.left = "0px";
        icon.style.top = "0px"

        const radius = Math.max(visualWidth, visualHeight) / 2;
        const body = createIconBody(pos, radius, mobile);
        Matter.World.add(engine.world, body);

        return {
          img: icon,
          body,
          originalPosition: { x: pos.x, y: pos.y },
          visualWidth,
          visualHeight,
          floatPhase: index * 0.7,
          floatDistance: 8 + (index % 4) * 2,
        };
      }
    );

    bodiesRef.current = newBodies;
    setIconsLoaded(true);

    // Static block behind the hero text so icons bounce off it
    const heroBody = Matter.Bodies.rectangle(cw / 2, ch / 2, 400, 200, {
      isStatic: true,
      render: { visible: false },
    });
    Matter.World.add(engine.world, heroBody);
    Matter.World.add(engine.world, createBoundaries(cw, ch));

    Matter.Runner.run(runner, engine);

    // 3. Render loop
    const lastMovingAt = new WeakMap();

    const updatePositions = () => {
      const now = performance.now();

      if (!mobile) {
        newBodies.forEach(({ body }) => applyRepulsion(body, cw, ch));
      }

      newBodies.forEach(
        ({ img, body, visualWidth, visualHeight, floatPhase, floatDistance }) => {
          const speed = Math.hypot(body.velocity.x, body.velocity.y);
          const angSpeed = Math.abs(body.angularVelocity);
          if (speed > LIN_EPS || angSpeed > ANG_EPS) lastMovingAt.set(body, now);
          if (!lastMovingAt.has(body)) lastMovingAt.set(body, now);

          straightenBody(body);

          const floatOffset = Math.sin(now / 900 + floatPhase) * floatDistance;
          // img.style.transform = `rotate(${body.angle}rad)`;
          // img.style.translate = `0 ${floatOffset}px`;
          // img.style.left = `${body.position.x - visualWidth / 2}px`;
          // img.style.top = `${body.position.y - visualHeight / 2}px`;

          
          // position, float and rotation in one GPU-friendly transform
            
            
          const x = body.position.x - visualWidth / 2;
          const y = body.position.y - visualHeight / 2 + floatOffset;


          img.style.transform = `translate(${x}px, ${y}px) rotate(${body.angle}rad)`;
          if (isFallingRef.current) {
            img.classList.add("falling");
          } else {
            img.classList.remove("falling");
          }
        }
      );

      requestAnimationFrame(updatePositions);
    };

    updatePositions();

    // Cleanup
    const currentContainer = container;
    return () => {
      if (runnerRef.current) {
        Matter.Runner.stop(runnerRef.current);
        runnerRef.current = null;
      }
      if (engineRef.current) {
        Matter.World.clear(engineRef.current.world, false);
        Matter.Engine.clear(engineRef.current);
        engineRef.current = null;
      }
      if (currentContainer) {
        while (currentContainer.firstChild) {
          currentContainer.removeChild(currentContainer.firstChild);
        }
      }
      bodiesRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Effect B: scroll listener that kicks the icons ---------------------
  useEffect(() => {
    let scrollTimer;
    let lastScrollTriggerTime = 0;
    let isBufferActive = false;
    let bufferTimeout = null;

    const handleScroll = () => {
      if (!scrollPhysicsEnabled) return;

      const engine = engineRef.current;
      const bodies = bodiesRef.current;
      if (!engine || bodies.length === 0) return;

      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollYRef.current;
      lastScrollYRef.current = currentScrollY;

      if (Math.abs(scrollDelta) < 3) return;

      // TIME BUFFER: ignore scrolls during the 500ms cooldown
      const now = Date.now();
      if (isBufferActive || now - lastScrollTriggerTime < 500) return;

      lastScrollTriggerTime = now;
      isBufferActive = true;

      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

      isFallingRef.current = true;
      engine.gravity.y = 0;

      kickBodies(bodies, scrollDelta, currentScrollY);

      // Clear the falling flag after 500ms
      scrollTimeoutRef.current = setTimeout(() => {
        const engineNow = engineRef.current;
        if (!engineNow) return;
        engineNow.gravity.y = 0;
        isFallingRef.current = false;
      }, 500);

      // Clear the buffer after 500ms
      if (bufferTimeout) clearTimeout(bufferTimeout);
      bufferTimeout = setTimeout(() => {
        isBufferActive = false;
        bufferTimeout = null;
      }, 500);
    };

    // Only run handleScroll at most once every 40ms
    const throttledScrollHandler = () => {
      if (scrollTimer) return;
      scrollTimer = setTimeout(() => {
        handleScroll();
        scrollTimer = null;
      }, 40);
    };

    window.addEventListener("scroll", throttledScrollHandler);

    return () => {
      window.removeEventListener("scroll", throttledScrollHandler);
      if (scrollTimer) clearTimeout(scrollTimer);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      if (bufferTimeout) clearTimeout(bufferTimeout);
    };
  }, [scrollPhysicsEnabled]);

  return iconsLoaded;
}
