/**
 * EdyFi - 3D Miniature Educational World & Hero Visual Engine
 * Renders the 3D miniature landscape (Preschool, School, College, University),
 * curved pathway, animated student walk, camera parallax, and ambient physics.
 */

class HeroWorldEngine {
  constructor(canvasId, containerId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.container = document.getElementById(containerId);

    // Parallax tracking
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;

    // Student path progress
    this.studentProgress = 0.22; // starting near preschool
    this.walkDirection = 1;

    // Ambient floating particles
    this.particles = [];
    this.clouds = [];

    this.initCanvasSize();
    this.initClouds();
    this.initParticles();
    this.bindEvents();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initCanvasSize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width || 1200;
    this.height = rect.height || 480;
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.scale(dpr, dpr);
  }

  initClouds() {
    this.clouds = [
      { x: 100, y: 50, scale: 0.8, speed: 0.15 },
      { x: 450, y: 70, scale: 1.1, speed: 0.12 },
      { x: 850, y: 40, scale: 0.7, speed: 0.18 },
      { x: 1100, y: 80, scale: 0.9, speed: 0.14 }
    ];
  }

  initParticles() {
    for (let i = 0; i < 28; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 2.2 + 1,
        color: Math.random() > 0.5 ? 'rgba(229, 229, 172, 0.6)' : 'rgba(18, 18, 20, 0.08)',
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.4 - 0.1,
        alpha: Math.random() * 0.7 + 0.3
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.initCanvasSize();
    });

    // Camera 3D Parallax on Mouse Move
    window.addEventListener('mousemove', (e) => {
      const xNorm = (e.clientX / window.innerWidth) - 0.5;
      const yNorm = (e.clientY / window.innerHeight) - 0.5;
      this.targetMouseX = xNorm * 30;
      this.targetMouseY = yNorm * 20;
    });

    // Device orientation support for mobile
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma !== null && e.beta !== null) {
          this.targetMouseX = (e.gamma / 45) * 20;
          this.targetMouseY = ((e.beta - 45) / 45) * 15;
        }
      });
    }
  }

  // S-Curve Pathway Definition: t in [0, 1]
  // Returns {x, y, angle}
  getPathPoint(t) {
    // 4 control points for cubic Bezier / multi-point spline
    // Start: Preschool (left foreground) -> School -> College -> University (right distance)
    const p0 = { x: this.width * 0.12, y: this.height * 0.78 };
    const p1 = { x: this.width * 0.35, y: this.height * 0.85 };
    const p2 = { x: this.width * 0.52, y: this.height * 0.62 };
    const p3 = { x: this.width * 0.82, y: this.height * 0.45 };

    // Cubic bezier calculation
    const cx = 3 * (p1.x - p0.x);
    const bx = 3 * (p2.x - p1.x) - cx;
    const ax = p3.x - p0.x - cx - bx;

    const cy = 3 * (p1.y - p0.y);
    const by = 3 * (p2.y - p1.y) - cy;
    const ay = p3.y - p0.y - cy - by;

    const x = ((ax * t + bx) * t + cx) * t + p0.x;
    const y = ((ay * t + by) * t + cy) * t + p0.y;

    // Derivative for tangent orientation
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    const dy = (3 * ay * t + 2 * by) * t + cy;
    const angle = Math.atan2(dy, dx);

    return { x, y, angle };
  }

  drawSkyAndHills(offsetX, offsetY) {
    const ctx = this.ctx;

    // Distant Rolling Hills
    ctx.save();
    ctx.translate(offsetX * 0.2, offsetY * 0.2);

    // Far hill 1 (soft olive/sand)
    ctx.fillStyle = 'rgba(235, 230, 220, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, this.height * 0.6);
    ctx.bezierCurveTo(this.width * 0.25, this.height * 0.42, this.width * 0.5, this.height * 0.55, this.width, this.height * 0.48);
    ctx.lineTo(this.width, this.height);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();

    // Far hill 2 (pale sage)
    ctx.fillStyle = 'rgba(225, 222, 210, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, this.height * 0.68);
    ctx.bezierCurveTo(this.width * 0.35, this.height * 0.58, this.width * 0.7, this.height * 0.65, this.width, this.height * 0.52);
    ctx.lineTo(this.width, this.height);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();

    // Green campus garden plane
    ctx.fillStyle = 'rgba(238, 236, 226, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, this.height * 0.7);
    ctx.bezierCurveTo(this.width * 0.4, this.height * 0.68, this.width * 0.75, this.height * 0.66, this.width, this.height * 0.62);
    ctx.lineTo(this.width, this.height);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawClouds(offsetX) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    this.clouds.forEach(cloud => {
      cloud.x += cloud.speed;
      if (cloud.x > this.width + 100) cloud.x = -100;

      ctx.save();
      ctx.translate(cloud.x + offsetX * 0.1, cloud.y);
      ctx.scale(cloud.scale, cloud.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.arc(16, -6, 22, 0, Math.PI * 2);
      ctx.arc(36, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Draw 4 Miniature Educational Institutions
  drawInstitutions(offsetX, offsetY) {
    const ctx = this.ctx;

    // -------------------------------------------------------------
    // 1. PRESCHOOL / PLAY SCHOOL (Foreground Left: t ~ 0.12)
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(this.width * 0.14 + offsetX * 0.45, this.height * 0.66 + offsetY * 0.45);
    
    // Shadow
    ctx.fillStyle = 'rgba(18, 18, 20, 0.08)';
    ctx.beginPath();
    ctx.ellipse(0, 35, 55, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main pastel building
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(18, 18, 20, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-35, -20, 70, 50);
    ctx.strokeRect(-35, -20, 70, 50);

    // Cheerful pitched roof with pale yellow accent
    ctx.fillStyle = '#e5e5ac';
    ctx.beginPath();
    ctx.moveTo(-42, -20);
    ctx.lineTo(0, -48);
    ctx.lineTo(42, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Preschool sign & alphabet blocks
    ctx.fillStyle = '#E07A5F'; // cute coral door
    ctx.fillRect(-9, 10, 18, 20);

    // Windows
    ctx.fillStyle = '#819B86';
    ctx.fillRect(-26, -6, 12, 12);
    ctx.fillRect(14, -6, 12, 12);

    // Playground slide
    ctx.strokeStyle = '#E07A5F';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(35, 15);
    ctx.quadraticCurveTo(45, 18, 55, 30);
    ctx.stroke();

    // Little flag on roof
    ctx.strokeStyle = '#121214';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(0, -62);
    ctx.stroke();
    ctx.fillStyle = '#e5e5ac';
    ctx.beginPath();
    ctx.moveTo(0, -62);
    ctx.lineTo(14, -56);
    ctx.lineTo(0, -50);
    ctx.closePath();
    ctx.fill();

    // Floating label pill
    this.drawCampusLabel(0, -72, 'Preschool');

    ctx.restore();

    // -------------------------------------------------------------
    // 2. K-12 SCHOOL (Midground Center-Left: t ~ 0.38)
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(this.width * 0.38 + offsetX * 0.38, this.height * 0.58 + offsetY * 0.38);

    // Ground Shadow
    ctx.fillStyle = 'rgba(18, 18, 20, 0.08)';
    ctx.beginPath();
    ctx.ellipse(0, 32, 65, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Academy Wings
    ctx.fillStyle = '#FAF8F5';
    ctx.strokeStyle = 'rgba(18, 18, 20, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-45, -15, 90, 44);
    ctx.strokeRect(-45, -15, 90, 44);

    // Central Clock Tower
    ctx.fillRect(-14, -48, 28, 40);
    ctx.strokeRect(-14, -48, 28, 40);

    // Tower Roof (Steeple)
    ctx.fillStyle = '#121214';
    ctx.beginPath();
    ctx.moveTo(-16, -48);
    ctx.lineTo(0, -72);
    ctx.lineTo(16, -48);
    ctx.closePath();
    ctx.fill();

    // Clock Face
    ctx.fillStyle = '#e5e5ac';
    ctx.beginPath();
    ctx.arc(0, -32, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#121214';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(0, -35);
    ctx.moveTo(0, -32);
    ctx.lineTo(3, -32);
    ctx.stroke();

    // Campus Trees next to school
    this.drawTree(-55, 10, 16);
    this.drawTree(55, 12, 14);

    this.drawCampusLabel(0, -84, 'K-12 School');

    ctx.restore();

    // -------------------------------------------------------------
    // 3. COLLEGE CAMPUS (Midground Center-Right: t ~ 0.62)
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(this.width * 0.62 + offsetX * 0.32, this.height * 0.48 + offsetY * 0.32);

    // Ground Shadow
    ctx.fillStyle = 'rgba(18, 18, 20, 0.07)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 60, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neoclassical Collegiate Hall
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(18, 18, 20, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-40, -10, 80, 36);
    ctx.strokeRect(-40, -10, 80, 36);

    // Classical Pediment Triangle
    ctx.fillStyle = '#e5e5ac';
    ctx.beginPath();
    ctx.moveTo(-44, -10);
    ctx.lineTo(0, -34);
    ctx.lineTo(44, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Grand Entrance Pillars
    ctx.strokeStyle = '#121214';
    ctx.lineWidth = 2;
    for (let p = -28; p <= 28; p += 14) {
      ctx.beginPath();
      ctx.moveTo(p, -10);
      ctx.lineTo(p, 24);
      ctx.stroke();
    }

    this.drawTree(-52, 6, 13);
    this.drawCampusLabel(0, -46, 'College');

    ctx.restore();

    // -------------------------------------------------------------
    // 4. UNIVERSITY CAMPUS (Distant Right: t ~ 0.85)
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(this.width * 0.84 + offsetX * 0.25, this.height * 0.38 + offsetY * 0.25);

    // Ground Shadow
    ctx.fillStyle = 'rgba(18, 18, 20, 0.06)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 65, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Grand University Wing
    ctx.fillStyle = '#F4EFEA';
    ctx.strokeStyle = 'rgba(18, 18, 20, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-45, -5, 90, 28);
    ctx.strokeRect(-45, -5, 90, 28);

    // Majestic University Dome
    ctx.fillStyle = '#121214';
    ctx.beginPath();
    ctx.arc(0, -10, 20, Math.PI, 0);
    ctx.fill();

    // Observatory spire & beacon
    ctx.strokeStyle = '#e5e5ac';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, -42);
    ctx.stroke();
    ctx.fillStyle = '#e5e5ac';
    ctx.beginPath();
    ctx.arc(0, -44, 3, 0, Math.PI * 2);
    ctx.fill();

    this.drawCampusLabel(0, -56, 'University');

    ctx.restore();
  }

  drawTree(x, y, radius) {
    const ctx = this.ctx;
    ctx.fillStyle = '#819B86';
    ctx.beginPath();
    ctx.arc(x, y - radius * 0.7, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(18, 18, 20, 0.1)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, radius * 0.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCampusLabel(x, y, text) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
    const textWidth = ctx.measureText(text).width;
    
    // Clean rectangular label with sharp subtle corners (NO capsule pill)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = 'rgba(18, 18, 20, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - textWidth / 2 - 6, y - 9, textWidth + 12, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Text
    ctx.fillStyle = '#121214';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Draw the Curved Golden Pathway
  drawCurvedPathway(offsetX, offsetY) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(offsetX * 0.35, offsetY * 0.35);

    // Path Shadow / Glow
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(18, 18, 20, 0.05)';
    this.tracePath();
    ctx.stroke();

    // Pathway Base (warm cream / cobblestone)
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#FAF8F5';
    this.tracePath();
    ctx.stroke();

    // Pathway Centerline Ribbon (Pale Yellow #e5e5ac with onyx dashes)
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#e5e5ac';
    this.tracePath();
    ctx.stroke();

    // Subtle stone dashes along the center
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(18, 18, 20, 0.2)';
    ctx.setLineDash([8, 10]);
    this.tracePath();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  tracePath() {
    const ctx = this.ctx;
    ctx.beginPath();
    const p0 = { x: this.width * 0.12, y: this.height * 0.78 };
    const p1 = { x: this.width * 0.35, y: this.height * 0.85 };
    const p2 = { x: this.width * 0.52, y: this.height * 0.62 };
    const p3 = { x: this.width * 0.82, y: this.height * 0.45 };

    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  }

  // Draw Animated Student Character Walking Along the Pathway
  drawStudentCharacter(offsetX, offsetY, time) {
    const ctx = this.ctx;

    // Advance student progress slowly along path
    this.studentProgress += 0.00075 * this.walkDirection;
    if (this.studentProgress > 0.88) {
      this.walkDirection = -1;
    } else if (this.studentProgress < 0.12) {
      this.walkDirection = 1;
    }

    const pt = this.getPathPoint(this.studentProgress);
    const bob = Math.sin(time * 0.008) * 3;
    const legCycle = Math.sin(time * 0.012);

    ctx.save();
    ctx.translate(pt.x + offsetX * 0.35, pt.y + offsetY * 0.35);

    // Facing direction
    if (this.walkDirection < 0) {
      ctx.scale(-1, 1);
    }

    // Dynamic ground shadow
    ctx.fillStyle = 'rgba(18, 18, 20, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#121214';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    // Left leg
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.lineTo(-4 + legCycle * 5, 0);
    ctx.stroke();

    // Right leg
    ctx.beginPath();
    ctx.moveTo(3, -12);
    ctx.lineTo(4 - legCycle * 5, 0);
    ctx.stroke();

    // Torso (Yellow #e5e5ac jacket / hoodie)
    ctx.fillStyle = '#e5e5ac';
    ctx.strokeStyle = '#121214';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-8, -26 + bob, 16, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Backpack on back
    ctx.fillStyle = '#121214';
    ctx.beginPath();
    ctx.roundRect(-12, -24 + bob, 5, 12, 2);
    ctx.fill();

    // Arms swinging
    ctx.strokeStyle = '#121214';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-5, -22 + bob);
    ctx.lineTo(-7 - legCycle * 4, -14 + bob);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5, -22 + bob);
    ctx.lineTo(7 + legCycle * 4, -14 + bob);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#F4EFEA';
    ctx.beginPath();
    ctx.arc(0, -32 + bob, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute student cap / beanie (Onyx with pale yellow trim)
    ctx.fillStyle = '#121214';
    ctx.beginPath();
    ctx.arc(0, -34 + bob, 7.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e5e5ac';
    ctx.fillRect(-8, -34 + bob, 16, 2.5);

    ctx.restore();
  }

  // Update & Draw Ambient Floating Particles
  drawParticles() {
    const ctx = this.ctx;
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < 0) {
        p.y = this.height;
        p.x = Math.random() * this.width;
      }
      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  animate(time) {
    // Smooth lerp for camera parallax
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.08;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.08;

    // Clear Canvas
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Sky, distant hills & clouds
    this.drawSkyAndHills(this.mouseX, this.mouseY);
    this.drawClouds(this.mouseX);

    // 2. Institutions in distance
    this.drawInstitutions(this.mouseX, this.mouseY);

    // 3. Curved golden pathway
    this.drawCurvedPathway(this.mouseX, this.mouseY);

    // 4. Student character walking
    this.drawStudentCharacter(this.mouseX, this.mouseY, time);

    // 5. Ambient dust & sparks
    this.drawParticles();

    // 6. Tilt 3D DOM Floating layer for realistic camera parallax
    if (this.container) {
      const tiltX = -this.mouseY * 0.35;
      const tiltY = this.mouseX * 0.35;
      this.container.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    }

    requestAnimationFrame(this.animate);
  }
}

window.HeroWorldEngine = HeroWorldEngine;

