(function ($) {
  'use strict';

  class NeuralBackground {
    constructor(element) {
      this.container = element;
      this.canvas = element.querySelector('.neural-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.mousePos = { x: 0, y: 0 };
      this.ripples = [];
      this.nodes = [];
      this.animationId = null;

      // Get settings from data attributes
      this.settings = {
        nodeCount: parseInt(element.dataset.nodeCount) || 120,
        connectionDistance: parseInt(element.dataset.connectionDistance) || 100,
        attractionRadius: parseInt(element.dataset.attractionRadius) || 120,
        rippleMaxRadius: parseInt(element.dataset.rippleMaxRadius) || 80,
        nodeColor: element.dataset.nodeColor || '#0096ff',
        connectionColor: element.dataset.connectionColor || '#647882',
        rippleColor: element.dataset.rippleColor || '#00b4ff',
        backgroundOpacity: parseFloat(element.dataset.backgroundOpacity) || 0.4,
      };

      this.init();
    }

    init() {
      this.resizeCanvas();
      this.setupEventListeners();
      this.createNodes();
      this.animate();
    }

    resizeCanvas() {
      const rect = this.container.getBoundingClientRect();
      this.canvas.width = rect.width;
      this.canvas.height = rect.height;
      this.canvas.style.opacity = this.settings.backgroundOpacity;
    }

    setupEventListeners() {
      // Mouse move handler
      this.container.addEventListener('mousemove', e => {
        const rect = this.canvas.getBoundingClientRect();
        this.mousePos.x = e.clientX - rect.left;
        this.mousePos.y = e.clientY - rect.top;

        // Create ripple on significant movement
        this.createRipple(this.mousePos.x, this.mousePos.y);
      });

      // Window resize handler
      window.addEventListener('resize', () => {
        this.resizeCanvas();
        this.createNodes(); // Recreate nodes for new canvas size
      });
    }

    createNodes() {
      this.nodes = [];
      for (let i = 0; i < this.settings.nodeCount; i++) {
        this.nodes.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
        });
      }
    }

    createRipple(x, y) {
      // Only create ripple if there's significant movement
      if (
        this.ripples.length === 0 ||
        Math.sqrt(Math.pow(x - this.ripples[this.ripples.length - 1].x, 2) + Math.pow(y - this.ripples[this.ripples.length - 1].y, 2)) > 10
      ) {
        this.ripples.push({
          x: x,
          y: y,
          radius: 0,
          maxRadius: this.settings.rippleMaxRadius,
          opacity: 1,
        });
      }
    }

    hexToRgb(hex) {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
          }
        : { r: 0, g: 150, b: 255 };
    }

    animate() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      // Update and draw nodes
      this.nodes.forEach((node, i) => {
        // Update position
        node.x += node.vx;
        node.y += node.vy;

        // Bounce off edges
        if (node.x < 0 || node.x > this.canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > this.canvas.height) node.vy *= -1;

        // Calculate mouse interaction
        const nodeDistance = Math.sqrt(Math.pow(this.mousePos.x - node.x, 2) + Math.pow(this.mousePos.y - node.y, 2));

        // Magnetic attraction effect
        let nodeSize = 2;
        let nodeOpacity = 0.6;
        let attraction = 0;

        if (nodeDistance < this.settings.attractionRadius) {
          attraction = 1 - nodeDistance / this.settings.attractionRadius;
          nodeSize = 2 + attraction * 4;
          nodeOpacity = 0.6 + attraction * 0.4;

          // Gentle attraction towards mouse
          const attractionStrength = attraction * 0.3;
          const dx = (this.mousePos.x - node.x) * attractionStrength * 0.02;
          const dy = (this.mousePos.y - node.y) * attractionStrength * 0.02;
          node.x += dx;
          node.y += dy;
        }

        // Check ripple interactions
        let rippleEffect = 0;
        this.ripples.forEach(ripple => {
          const rippleDistance = Math.sqrt(Math.pow(ripple.x - node.x, 2) + Math.pow(ripple.y - node.y, 2));
          if (rippleDistance < ripple.radius + 20 && rippleDistance > ripple.radius - 20) {
            rippleEffect = Math.max(rippleEffect, ripple.opacity * 0.8);
          }
        });

        // Draw node
        this.ctx.beginPath();
        const finalSize = nodeSize + rippleEffect * 3;
        this.ctx.arc(node.x, node.y, finalSize, 0, Math.PI * 2);

        const nodeColor = this.hexToRgb(this.settings.nodeColor);

        if (attraction > 0.3 || rippleEffect > 0.2) {
          this.ctx.shadowColor = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${Math.max(attraction, rippleEffect)})`;
          this.ctx.shadowBlur = 15 + (attraction + rippleEffect) * 20;
          this.ctx.fillStyle = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${
            nodeOpacity + Math.max(attraction, rippleEffect) * 0.3
          })`;
        } else {
          this.ctx.shadowBlur = 0;
          this.ctx.fillStyle = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${nodeOpacity})`;
        }

        this.ctx.fill();
        this.ctx.shadowBlur = 0;

        // Draw connections
        this.nodes.forEach((otherNode, j) => {
          if (i !== j) {
            const dx = node.x - otherNode.x;
            const dy = node.y - otherNode.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < this.settings.connectionDistance) {
              // Calculate mouse proximity to connection line
              const lineLength = distance;
              const t = Math.max(
                0,
                Math.min(1, ((this.mousePos.x - node.x) * dx + (this.mousePos.y - node.y) * dy) / (lineLength * lineLength))
              );
              const closestX = node.x + t * dx;
              const closestY = node.y + t * dy;
              const mouseToLineDistance = Math.sqrt(Math.pow(this.mousePos.x - closestX, 2) + Math.pow(this.mousePos.y - closestY, 2));

              const isHovered = mouseToLineDistance < 20;
              const baseOpacity = 0.3 * (1 - distance / this.settings.connectionDistance);
              const glowIntensity = isHovered ? Math.max(0.8, 1 - mouseToLineDistance / 20) : 0;

              this.ctx.beginPath();
              this.ctx.moveTo(node.x, node.y);
              this.ctx.lineTo(otherNode.x, otherNode.y);

              // Check if either node is being attracted
              const nodeADistance = Math.sqrt(Math.pow(this.mousePos.x - node.x, 2) + Math.pow(this.mousePos.y - node.y, 2));
              const nodeBDistance = Math.sqrt(Math.pow(this.mousePos.x - otherNode.x, 2) + Math.pow(this.mousePos.y - otherNode.y, 2));

              const connectionActivated =
                nodeADistance < this.settings.attractionRadius || nodeBDistance < this.settings.attractionRadius || isHovered;

              const connectionColor = this.hexToRgb(this.settings.connectionColor);

              if (connectionActivated) {
                const intensity = Math.max(
                  Math.max(0, 1 - nodeADistance / this.settings.attractionRadius),
                  Math.max(0, 1 - nodeBDistance / this.settings.attractionRadius),
                  glowIntensity
                );

                this.ctx.shadowColor = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${intensity * 0.8})`;
                this.ctx.shadowBlur = 8 + intensity * 12;
                this.ctx.strokeStyle = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${baseOpacity + intensity * 0.6})`;
                this.ctx.lineWidth = 1 + intensity * 2;
              } else {
                this.ctx.shadowBlur = 0;
                this.ctx.strokeStyle = `rgba(${connectionColor.r}, ${connectionColor.g}, ${connectionColor.b}, ${baseOpacity})`;
                this.ctx.lineWidth = 1;
              }

              this.ctx.stroke();
              this.ctx.shadowBlur = 0;
            }
          }
        });
      });

      // Update and draw ripples
      const rippleColor = this.hexToRgb(this.settings.rippleColor);
      this.ripples = this.ripples.filter(ripple => {
        ripple.radius += 2;
        ripple.opacity -= 0.02;

        if (ripple.opacity > 0 && ripple.radius < ripple.maxRadius) {
          // Outer ripple
          this.ctx.beginPath();
          this.ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
          this.ctx.strokeStyle = `rgba(${rippleColor.r}, ${rippleColor.g}, ${rippleColor.b}, ${ripple.opacity * 0.5})`;
          this.ctx.lineWidth = 2;
          this.ctx.stroke();

          // Inner ripple
          this.ctx.beginPath();
          this.ctx.arc(ripple.x, ripple.y, ripple.radius * 0.5, 0, Math.PI * 2);
          this.ctx.strokeStyle = `rgba(${rippleColor.r}, ${rippleColor.g}, ${rippleColor.b}, ${ripple.opacity * 0.3})`;
          this.ctx.lineWidth = 1;
          this.ctx.stroke();

          return true;
        }
        return false;
      });

      this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
      }
    }
  }

  // Initialize when Elementor frontend loads
  $(window).on('elementor/frontend/init', function () {
    elementorFrontend.hooks.addAction('frontend/element_ready/neural_background.default', function ($scope) {
      const container = $scope.find('.neural-background-container')[0];
      if (container) {
        new NeuralBackground(container);
      }
    });

    // Initialize section extension
    elementorFrontend.hooks.addAction('frontend/element_ready/section', function ($scope) {
      const sectionElement = $scope[0];
      if (sectionElement && sectionElement.classList.contains('neural-section-enabled')) {
        initNeuralSection(sectionElement);
      }
    });
  });

  // Neural Section Extension Handler
  function initNeuralSection(sectionElement) {
    // Create canvas for neural background
    const canvas = document.createElement('canvas');
    canvas.className = 'neural-section-canvas';
    sectionElement.appendChild(canvas);

    // Get settings from data attributes
    const settings = {
      nodeCount: parseInt(sectionElement.dataset.neuralNodes) || 120,
      nodeColor: sectionElement.dataset.neuralNodeColor || '#0096ff',
      connectionColor: sectionElement.dataset.neuralConnectionColor || '#647882',
      attractionRadius: parseInt(sectionElement.dataset.neuralAttraction) || 120,
      backgroundOpacity: parseFloat(sectionElement.dataset.neuralOpacity) || 0.4,
    };

    // Create neural background instance
    const neuralInstance = new NeuralSectionBackground(canvas, settings);

    // Add mouse move handler to section
    sectionElement.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      neuralInstance.updateMouse(e.clientX - rect.left, e.clientY - rect.top);
    });
  }

  // Neural Section Background Class (Simplified version)
  class NeuralSectionBackground {
    constructor(canvas, settings) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.settings = settings;
      this.mousePos = { x: 0, y: 0 };
      this.ripples = [];
      this.nodes = [];

      this.init();
    }

    init() {
      this.resizeCanvas();
      this.createNodes();
      this.animate();

      window.addEventListener('resize', () => {
        this.resizeCanvas();
        this.createNodes();
      });
    }

    resizeCanvas() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.canvas.width = rect.width;
      this.canvas.height = rect.height;
      this.canvas.style.opacity = this.settings.backgroundOpacity;
    }

    createNodes() {
      this.nodes = [];
      for (let i = 0; i < this.settings.nodeCount; i++) {
        this.nodes.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
        });
      }
    }

    updateMouse(x, y) {
      // Create ripple if there's significant movement
      if (
        this.ripples.length === 0 ||
        Math.sqrt(Math.pow(x - this.ripples[this.ripples.length - 1].x, 2) + Math.pow(y - this.ripples[this.ripples.length - 1].y, 2)) > 10
      ) {
        this.ripples.push({
          x: x,
          y: y,
          radius: 0,
          maxRadius: 80,
          opacity: 1,
        });
      }

      this.mousePos.x = x;
      this.mousePos.y = y;
    }

    hexToRgb(hex) {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
          }
        : { r: 0, g: 150, b: 255 };
    }

    animate() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      const nodeColor = this.hexToRgb(this.settings.nodeColor);
      const connectionColor = this.hexToRgb(this.settings.connectionColor);

      // Update and draw nodes (simplified version)
      this.nodes.forEach((node, i) => {
        // Update position
        node.x += node.vx;
        node.y += node.vy;

        // Bounce off edges
        if (node.x < 0 || node.x > this.canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > this.canvas.height) node.vy *= -1;

        // Calculate mouse interaction
        const nodeDistance = Math.sqrt(Math.pow(this.mousePos.x - node.x, 2) + Math.pow(this.mousePos.y - node.y, 2));

        let nodeSize = 2;
        let nodeOpacity = 0.6;
        let attraction = 0;

        if (nodeDistance < this.settings.attractionRadius) {
          attraction = 1 - nodeDistance / this.settings.attractionRadius;
          nodeSize = 2 + attraction * 4;
          nodeOpacity = 0.6 + attraction * 0.4;

          // Gentle attraction towards mouse
          const attractionStrength = attraction * 0.3;
          const dx = (this.mousePos.x - node.x) * attractionStrength * 0.02;
          const dy = (this.mousePos.y - node.y) * attractionStrength * 0.02;
          node.x += dx;
          node.y += dy;
        }

        // Draw node
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, nodeSize, 0, Math.PI * 2);

        if (attraction > 0.3) {
          this.ctx.shadowColor = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${attraction})`;
          this.ctx.shadowBlur = 15 + attraction * 20;
          this.ctx.fillStyle = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${nodeOpacity + attraction * 0.3})`;
        } else {
          this.ctx.shadowBlur = 0;
          this.ctx.fillStyle = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${nodeOpacity})`;
        }

        this.ctx.fill();
        this.ctx.shadowBlur = 0;

        // Draw connections (simplified)
        this.nodes.forEach((otherNode, j) => {
          if (i !== j) {
            const dx = node.x - otherNode.x;
            const dy = node.y - otherNode.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
              const baseOpacity = 0.3 * (1 - distance / 100);

              this.ctx.beginPath();
              this.ctx.moveTo(node.x, node.y);
              this.ctx.lineTo(otherNode.x, otherNode.y);
              this.ctx.strokeStyle = `rgba(${connectionColor.r}, ${connectionColor.g}, ${connectionColor.b}, ${baseOpacity})`;
              this.ctx.lineWidth = 1;
              this.ctx.stroke();
            }
          }
        });
      });

      // Update and draw ripples
      this.ripples = this.ripples.filter(ripple => {
        ripple.radius += 2;
        ripple.opacity -= 0.02;

        if (ripple.opacity > 0 && ripple.radius < ripple.maxRadius) {
          this.ctx.beginPath();
          this.ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
          this.ctx.strokeStyle = `rgba(${nodeColor.r}, ${nodeColor.g}, ${nodeColor.b}, ${ripple.opacity * 0.5})`;
          this.ctx.lineWidth = 2;
          this.ctx.stroke();

          return true;
        }
        return false;
      });

      requestAnimationFrame(() => this.animate());
    }
  }

  // Fallback for non-Elementor environments
  $(document).ready(function () {
    $('.neural-background-container').each(function () {
      new NeuralBackground(this);
    });
  });
})(jQuery);
