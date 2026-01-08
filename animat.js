/*
███████  █████   ██████   ██████ ███████ ███████ 
   ███  ██   ██ ██    ██ ██      ██      ██      
  ███   ███████ ██    ██ ██      ███████ ███████ 
 ███    ██   ██ ██    ██ ██           ██      ██ 
███████ ██   ██  ██████   ██████ ███████ ███████ 
    2026 www.zaocss.top . All rights reserved.
    作者：Cupcat
  _____                   __ 
 / ___/_ _____  _______ _/ /_
/ /__/ // / _ \/ __/ _ `/ __/
\___/\_,_/ .__/\__/\_,_/\__/ 
        /_/                  
    本项目遵循开源协议，允许个人和商业使用与修改。
    版本：v1.0.1
 */

(function(global) {
  'use strict';

  const Animate = {};

  const defaultDuration = 300;
  const defaultEasing = 'easeOutQuad';

  const easings = {
    linear: t => t,
    easeInQuad: t => t * t,
    easeOutQuad: t => t * (2 - t),
    easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    easeInCubic: t => t * t * t,
    easeOutCubic: t => (--t) * t * t + 1,
    easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
    easeInQuart: t => t * t * t * t,
    easeOutQuart: t => 1 - (--t) * t * t * t,
    easeInOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
    easeInQuint: t => t * t * t * t * t,
    easeOutQuint: t => 1 + (--t) * t * t * t * t,
    easeInOutQuint: t => t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
    easeInSine: t => 1 - Math.cos(t * Math.PI / 2),
    easeOutSine: t => Math.sin(t * Math.PI / 2),
    easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
    easeInExpo: t => t === 0 ? 0 : Math.pow(2, 10 * (t - 1)),
    easeOutExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
    easeInOutExpo: t => {
      if (t === 0 || t === 1) return t;
      if (t < 0.5) return Math.pow(2, 20 * t - 10) / 2;
      return (2 - Math.pow(2, -20 * t + 10)) / 2;
    },
    easeInCirc: t => t >= 1 ? t : 1 - Math.sqrt(1 - t * t),
    easeOutCirc: t => Math.sqrt(1 - (--t) * t),
    easeInOutCirc: t => t < 0.5
      ? (1 - Math.sqrt(1 - t * t)) / 2
      : (Math.sqrt(1 - (t -= 2) * t) + 1) / 2,
    easeInElastic: t => {
      if (t === 0 || t === 1) return t;
      return -Math.pow(2, 10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI);
    },
    easeOutElastic: t => {
      if (t === 0 || t === 1) return t;
      return Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1;
    },
    easeInBack: t => t * t * (2.70158 * t - 1.70158),
    easeOutBack: t => (--t) * t * (2.70158 * t + 1.70158) + 1,
    easeInOutBack: t => {
      const s = 1.70158 * 1.525;
      if (t < 0.5) return (t * 2) * (t * 2) * ((s + 1) * t * 2 - s) / 2;
      return ((t -= 2) * t * ((s + 1) * t + s) + 2) / 2;
    },
    bounce: t => {
      let pow2, b = 4;
      while (t < ((pow2 = Math.pow(2, --b)) - 1) / 11) {}
      return 1 / Math.pow(4, 3 - b) - 7.5625 * Math.pow((pow2 * 3 - 2) / 22 - t, 2);
    },
    bounceOut: t => {
      const n1 = 7.5625, d1 = 2.75;
      if (t < 1 / d1) return n1 * t * t;
      if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
      if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }
  };

  Animate.easings = easings;

  Animate.getStyle = function(element, prop) {
    if (window.getComputedStyle) {
      return window.getComputedStyle(element, null).getPropertyValue(prop);
    }
    return element.currentStyle[prop];
  };

  Animate.getCSSValue = function(element, prop) {
    const value = this.getStyle(element, prop);
    return value ? parseFloat(value) : 0;
  };

  Animate.getTransformValue = function(element) {
    const style = window.getComputedStyle(element);
    const transform = style.transform || style.webkitTransform;
    
    if (!transform || transform === 'none') {
      return { a: 0, b: 0, c: 0, d: 0, tx: 0, ty: 0 };
    }
    
    const matrix = transform.match(/matrix\(([^)]+)\)/);
    if (matrix) {
      const values = matrix[1].split(',').map(Number);
      return {
        a: values[0],
        b: values[1],
        c: values[2],
        d: values[3],
        tx: values[4],
        ty: values[5]
      };
    }
    return { a: 0, b: 0, c: 0, d: 0, tx: 0, ty: 0 };
  };

  Animate.get = function(element, prop) {
    if (prop === 'translateX') return this.getTransformValue(element).tx;
    if (prop === 'translateY') return this.getTransformValue(element).ty;
    if (prop === 'scaleX') return this.getTransformValue(element).a;
    if (prop === 'scaleY') return this.getTransformValue(element).d;
    if (prop === 'rotate') {
      return Math.atan2(this.getTransformValue(element).b, this.getTransformValue(element).a) * 180 / Math.PI;
    }
    return this.getCSSValue(element, prop);
  };

  Animate.set = function(element, props) {
    for (let key in props) {
      if (key === 'scaleX') {
        element.style.transform = `scaleX(${props[key]})`;
      } else if (key === 'scaleY') {
        element.style.transform = `scaleY(${props[key]})`;
      } else if (key === 'translateX') {
        element.style.transform = `translateX(${props[key]}px)`;
      } else if (key === 'translateY') {
        element.style.transform = `translateY(${props[key]}px)`;
      } else if (key === 'translateZ') {
        element.style.transform = `translateZ(${props[key]}px)`;
      } else if (key === 'rotate') {
        element.style.transform = `rotate(${props[key]}deg)`;
      } else if (key === 'rotateX') {
        element.style.transform = `rotateX(${props[key]}deg)`;
      } else if (key === 'rotateY') {
        element.style.transform = `rotateY(${props[key]}deg)`;
      } else if (key === 'rotateZ') {
        element.style.transform = `rotateZ(${props[key]}deg)`;
      } else if (key === 'scale') {
        element.style.transform = `scale(${props[key]})`;
      } else {
        element.style[key] = props[key];
      }
    }
    return element;
  };

  function parseProps(props) {
    const parsed = {};
    for (let key in props) {
      const value = props[key];
      if (typeof value === 'string') {
        const match = value.match(/^([-+]?[\d.]+)(px|%|em|rem|vw|vh|deg)?$/);
        if (match) {
          parsed[key] = {
            value: parseFloat(match[1]),
            unit: match[2] || ''
          };
        } else {
          parsed[key] = { value: value, unit: '' };
        }
      } else if (typeof value === 'number') {
        parsed[key] = { value: value, unit: '' };
      }
    }
    return parsed;
  }

  function interpolate(start, end, easing, progress) {
    const fn = easings[easing] || easings.easeOutQuad;
    return start + (end - start) * fn(progress);
  }

  function formatValue(value, progress, unit) {
    const result = value.start + (value.end - value.start) * progress;
    return typeof result === 'number' ? result.toFixed(2) + unit : result;
  }

  function parseColor(color) {
    const div = document.createElement('div');
    div.style.color = color;
    document.body.appendChild(div);
    const computed = window.getComputedStyle(div).color;
    document.body.removeChild(div);
    
    const match = computed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (match) {
      return {
        r: parseInt(match[1]),
        g: parseInt(match[2]),
        b: parseInt(match[3])
      };
    }
    return null;
  }

  function interpolateColor(start, end, progress) {
    const startColor = typeof start === 'string' ? parseColor(start) : start;
    const endColor = typeof end === 'string' ? parseColor(end) : end;
    
    if (!startColor || !endColor) return start;
    
    const r = Math.round(interpolate(startColor.r, endColor.r, 'easeOutQuad', progress));
    const g = Math.round(interpolate(startColor.g, endColor.g, 'easeOutQuad', progress));
    const b = Math.round(interpolate(startColor.b, endColor.b, 'easeOutQuad', progress));
    
    return `rgb(${r}, ${g}, ${b})`;
  }

  function isColor(value) {
    return typeof value === 'string' && /^#|rgb|rgba/.test(value);
  }

  function isTransform(prop) {
    return /^(translate|rotate|scale|skew|matrix)$/.test(prop) ||
           /^(translateX|translateY|translateZ|rotateX|rotateY|rotateZ|scaleX|scaleY)$/.test(prop);
  }

  const requestAnimationFrame = window.requestAnimationFrame || 
                                window.webkitRequestAnimationFrame || 
                                window.mozRequestAnimationFrame || 
                                function(callback) {
                                  return setTimeout(callback, 1000 / 60);
                                };

  const cancelAnimationFrame = window.cancelAnimationFrame || 
                               window.webkitCancelAnimationFrame || 
                               window.mozCancelAnimationFrame || 
                               function(id) {
                                 clearTimeout(id);
                               };

  Animate.to = function(element, props, options = {}) {
    const opt = {
      duration: options.duration || defaultDuration,
      easing: options.easing || defaultEasing,
      delay: options.delay || 0,
      queue: options.queue !== false,
      complete: options.complete || null,
      progress: options.progress || null
    };

    return new Promise((resolve) => {
      const startTime = performance.now() + opt.delay;
      const endProps = parseProps(props);
      let transformStart = {};
      const startProps = {};

      for (let key in endProps) {
        if (isTransform(key)) {
          if (Object.keys(transformStart).length === 0) {
            transformStart = Animate.getTransformValue(element);
          }
        } else if (isColor(endProps[key])) {
          startProps[key] = Animate.getStyle(element, key);
        } else {
          startProps[key] = Animate.getCSSValue(element, key);
        }
      }

      let rafId = null;

      const tick = (currentTime) => {
        const elapsed = currentTime - startTime;
        
        if (elapsed < opt.duration) {
          const progress = elapsed / opt.duration;
          const easedProgress = easings[opt.easing] ? easings[opt.easing](progress) : progress;

          for (let key in endProps) {
            if (isTransform(key)) {
              let matrix = Animate.getTransformValue(element);
              let a = matrix.a || 0, b = matrix.b || 0;
              let c = matrix.c || 0, d = matrix.d || 0;
              let tx = matrix.tx || 0, ty = matrix.ty || 0;

              const target = endProps[key];
              const targetValue = target.value;

              if (key === 'translateX') tx = interpolate(Animate.get(element, 'translateX'), targetValue, opt.easing, easedProgress);
              if (key === 'translateY') ty = interpolate(Animate.get(element, 'translateY'), targetValue, opt.easing, easedProgress);
              if (key === 'scale') {
                a = interpolate(a, targetValue, opt.easing, easedProgress);
                d = interpolate(d, targetValue, opt.easing, easedProgress);
              }
              if (key === 'scaleX') a = interpolate(a, targetValue, opt.easing, easedProgress);
              if (key === 'scaleY') d = interpolate(d, targetValue, opt.easing, easedProgress);
              if (key === 'rotate') {
                const rad = targetValue * Math.PI / 180;
                a = Math.cos(rad * easedProgress);
                b = Math.sin(rad * easedProgress);
                c = -Math.sin(rad * easedProgress);
                d = Math.cos(rad * easedProgress);
              }
              if (key === 'rotateX') {
                const rad = targetValue * Math.PI / 180;
                d = Math.cos(rad * easedProgress);
                c = Math.sin(rad * easedProgress);
              }
              if (key === 'rotateY') {
                const rad = targetValue * Math.PI / 180;
                a = Math.cos(rad * easedProgress);
                b = Math.sin(rad * easedProgress);
              }

              element.style.transform = `matrix(${a.toFixed(4)}, ${b.toFixed(4)}, ${c.toFixed(4)}, ${d.toFixed(4)}, ${tx.toFixed(2)}, ${ty.toFixed(2)})`;
            } else if (isColor(endProps[key])) {
              const currentColor = interpolateColor(startProps[key], endProps[key].value, easedProgress);
              element.style[key] = currentColor;
            } else {
              const unit = endProps[key].unit;
              const start = startProps[key];
              const end = endProps[key].value;
              const current = interpolate(start, end, opt.easing, easedProgress);
              element.style[key] = current + unit;
            }
          }

          if (opt.progress) {
            opt.progress(element, easedProgress);
          }

          rafId = requestAnimationFrame(tick);
        } else {
          for (let key in endProps) {
            if (isTransform(key)) {
              const target = endProps[key];
              const targetValue = target.value;
              let a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0;

              if (key === 'translateX') tx = targetValue;
              if (key === 'translateY') ty = targetValue;
              if (key === 'scale') { a = targetValue; d = targetValue; }
              if (key === 'scaleX') a = targetValue;
              if (key === 'scaleY') d = targetValue;
              if (key === 'rotate') {
                const rad = targetValue * Math.PI / 180;
                a = Math.cos(rad); b = Math.sin(rad);
                c = -Math.sin(rad); d = Math.cos(rad);
              }
              if (key === 'rotateX') {
                const rad = targetValue * Math.PI / 180;
                d = Math.cos(rad); c = Math.sin(rad);
              }
              if (key === 'rotateY') {
                const rad = targetValue * Math.PI / 180;
                a = Math.cos(rad); b = Math.sin(rad);
              }

              element.style.transform = `matrix(${a}, ${b}, ${c}, ${d}, ${tx}, ${ty})`;
            } else if (isColor(endProps[key])) {
              element.style[key] = endProps[key].value;
            } else {
              element.style[key] = endProps[key].value + (endProps[key].unit || 'px');
            }
          }

          if (opt.complete) {
            opt.complete(element);
          }
          resolve(element);
        }
      };

      if (opt.delay > 0) {
        setTimeout(function() {
          rafId = requestAnimationFrame(tick);
        }, opt.delay);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    });
  };

  Animate.from = function(element, props, options = {}) {
    const startProps = {};
    const endProps = {};
    
    for (let key in props) {
      const value = props[key];
      if (isTransform(key)) {
        startProps[key] = value;
        let matrix = Animate.getTransformValue(element);
        if (key === 'translateX') endProps[key] = matrix.tx;
        else if (key === 'translateY') endProps[key] = matrix.ty;
        else if (key === 'scale') { endProps[key] = matrix.a || 1; }
        else if (key === 'scaleX') endProps[key] = matrix.a || 1;
        else if (key === 'scaleY') endProps[key] = matrix.d || 1;
        else if (key === 'rotate') endProps[key] = 0;
        else if (key === 'rotateX') endProps[key] = 0;
        else if (key === 'rotateY') endProps[key] = 0;
      } else if (isColor(value)) {
        startProps[key] = value;
        endProps[key] = Animate.getStyle(element, key);
      } else {
        startProps[key] = value;
        endProps[key] = Animate.getCSSValue(element, key);
      }
    }

    Animate.set(element, startProps);

    return Animate.to(element, endProps, options);
  };

  Animate.fadeIn = function(element, options = {}) {
    return Animate.to(element, { opacity: 1 }, options);
  };

  Animate.fadeOut = function(element, options = {}) {
    return Animate.to(element, { opacity: 0 }, options);
  };

  Animate.fadeInUp = function(element, options = {}) {
    const opt = Object.assign({ from: { opacity: 0, translateY: 30 } }, options);
    Animate.set(element, opt.from);
    return Animate.to(element, { opacity: 1, translateY: 0 }, opt);
  };

  Animate.fadeInDown = function(element, options = {}) {
    const opt = Object.assign({ from: { opacity: 0, translateY: -30 } }, options);
    Animate.set(element, opt.from);
    return Animate.to(element, { opacity: 1, translateY: 0 }, opt);
  };

  Animate.slideInLeft = function(element, options = {}) {
    const opt = Object.assign({ from: { translateX: '-100%' } }, options);
    Animate.set(element, opt.from);
    return Animate.to(element, { translateX: 0 }, opt);
  };

  Animate.slideInRight = function(element, options = {}) {
    const opt = Object.assign({ from: { translateX: '100%' } }, options);
    Animate.set(element, opt.from);
    return Animate.to(element, { translateX: 0 }, opt);
  };

  Animate.scaleIn = function(element, options = {}) {
    const opt = Object.assign({ from: { scale: 0 } }, options);
    Animate.set(element, opt.from);
    return Animate.to(element, { scale: 1 }, opt);
  };

  Animate.shake = function(element, options = {}) {
    const originalX = Animate.get(element, 'translateX');
    return Animate.to(element, { translateX: originalX }, {
      duration: options.duration || 500,
      from: { translateX: originalX - 10 },
      easing: 'linear'
    }).then(function() {
      return Animate.to(element, { translateX: originalX + 10 }, { duration: 50, easing: 'linear' });
    }).then(function() {
      return Animate.to(element, { translateX: originalX - 10 }, { duration: 50, easing: 'linear' });
    }).then(function() {
      return Animate.to(element, { translateX: originalX + 10 }, { duration: 50, easing: 'linear' });
    }).then(function() {
      return Animate.to(element, { translateX: originalX }, { duration: 50, easing: 'linear' });
    });
  };

  Animate.pulse = function(element, options = {}) {
    return Animate.to(element, { scale: options.scale || 1.1 }, {
      duration: options.duration || 500,
      easing: 'easeInOutQuad'
    }).then(function() {
      return Animate.to(element, { scale: 1 }, {
        duration: options.duration || 500,
        easing: 'easeInOutQuad'
      });
    });
  };

  Animate.bounce = function(element, options = {}) {
    const originalY = Animate.get(element, 'translateY');
    return Animate.to(element, { translateY: originalY - 30 }, {
      duration: options.duration || 200,
      easing: 'easeOutQuad'
    }).then(function() {
      return Animate.to(element, { translateY: originalY }, {
        duration: options.duration || 200,
        easing: 'easeInQuad'
      });
    }).then(function() {
      return Animate.to(element, { translateY: originalY - 15 }, {
        duration: options.duration || 150,
        easing: 'easeOutQuad'
      });
    }).then(function() {
      return Animate.to(element, { translateY: originalY }, {
        duration: options.duration || 150,
        easing: 'easeInQuad'
      });
    }).then(function() {
      return Animate.to(element, { translateY: originalY - 7 }, {
        duration: options.duration || 100,
        easing: 'easeOutQuad'
      });
    }).then(function() {
      return Animate.to(element, { translateY: originalY }, {
        duration: options.duration || 100,
        easing: 'easeInQuad'
      });
    });
  };

  Animate.rotate = function(element, degrees, options = {}) {
    return Animate.to(element, { rotate: degrees }, options);
  };

  Animate.countUp = function(element, options) {
    const start = options.start || 0;
    const end = options.end || 100;
    const duration = options.duration || 2000;
    const decimal = options.decimal || 0;
    const startTime = performance.now();
    
    return new Promise(function(resolve) {
      function tick() {
        const currentTime = performance.now();
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easings.easeOutQuad(progress);
        const current = start + (end - start) * easedProgress;
        
        element.textContent = current.toFixed(decimal);
        
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          element.textContent = end;
          resolve(end);
        }
      }
      
      tick();
    });
  };

  Animate.typewriter = function(element, options = {}) {
    if (!element) return Promise.resolve();
    options = options || {};

    if (typeof element.dataset._animatOriginalText === 'undefined') {
      element.dataset._animatOriginalText = element.getAttribute('data-text') || element.textContent || '';
    }

    const text = options.text || element.getAttribute('data-text') || element.dataset._animatOriginalText || '';
    const speed = options.speed || 50;

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      element.textContent = text;
      return Promise.resolve();
    }

    if (element._animatTypewriterTimeout) {
      clearTimeout(element._animatTypewriterTimeout);
      element._animatTypewriterTimeout = null;
    }

    if (options.clear !== false) element.textContent = '';
    let index = 0;

    return new Promise(function(resolve) {
      function tick() {
        if (index < text.length) {
          element.textContent += text.charAt(index);
          index++;
          element._animatTypewriterTimeout = setTimeout(tick, speed);
        } else {
          element._animatTypewriterTimeout = null;
          resolve();

          if (options.loop) {
            setTimeout(function() {
              if (options.clear !== false) element.textContent = '';
              index = 0;
              tick();
            }, options.loopDelay || 500);
          }
        }
      }

      tick();
    });
  };

  Animate.parallax = function(element, options) {
    const startY = window.scrollY || window.pageYOffset;
    const speed = options.speed || 0.5;
    const update = function() {
      const currentY = window.scrollY || window.pageYOffset;
      const delta = currentY - startY;
      Animate.set(element, { translateY: delta * speed });
    };
    
    window.addEventListener('scroll', update);
    update();
    
    return {
      destroy: function() {
        window.removeEventListener('scroll', update);
      }
    };
  };

  Animate.marquee = function(element, options = {}) {
    const opts = Object.assign({ speed: 1 }, options);
    let position = null;
    let rafId = null;
    const parent = element.parentElement;

    let width = element.offsetWidth || 0;
    let parentWidth = parent ? parent.offsetWidth : window.innerWidth;

    function updateDims() {
      width = element.offsetWidth || 0;
      parentWidth = parent ? parent.offsetWidth : window.innerWidth;
      if (position === null) position = parentWidth + 10;
    }

    function animate() {
      updateDims();
      if (position === null) position = parentWidth + 10;
      position -= opts.speed;

      if (position <= -Math.max(1, width)) {
        position = parentWidth + 10;
      }

      element.style.willChange = 'transform';
      element.style.transform = 'translateX(' + position + 'px)';
      rafId = requestAnimationFrame(animate);
    }

    animate();

    function pause() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function resume() {
      if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    }

    function destroy() {
      pause();
      element.style.transform = '';
      element.style.willChange = '';
      window.removeEventListener('resize', updateDims);
    }

    window.addEventListener('resize', updateDims);

    return { pause, resume, destroy };
  };

  Animate.timeline = function() {
    const timeline = {
      animations: [],
      add: function(animation) {
        this.animations.push(animation);
        return this;
      },
      to: function(element, props, options) {
        this.animations.push({
          type: 'to',
          element: element,
          props: props,
          options: options
        });
        return this;
      },
      from: function(element, props, options) {
        this.animations.push({
          type: 'from',
          element: element,
          props: props,
          options: options
        });
        return this;
      },
      call: function(callback, args) {
        this.animations.push({
          type: 'call',
          callback: callback,
          args: args || []
        });
        return this;
      },
      set: function(element, props) {
        this.animations.push({
          type: 'set',
          element: element,
          props: props
        });
        return this;
      },
      play: function() {
        const self = this;
        let index = 0;
        
        function runNext() {
          if (index >= self.animations.length) return Promise.resolve();
          
          const anim = self.animations[index];
          index++;
          
          if (anim.type === 'to') {
            return Animate.to(anim.element, anim.props, anim.options).then(runNext);
          } else if (anim.type === 'from') {
            return Animate.from(anim.element, anim.props, anim.options).then(runNext);
          } else if (anim.type === 'call') {
            anim.callback.apply(null, anim.args);
            return runNext();
          } else if (anim.type === 'set') {
            Animate.set(anim.element, anim.props);
            return runNext();
          }
          return runNext();
        }
        
        return runNext();
      }
    };
    return timeline;
  };

  Animate.killTweensOf = function(element) {

  };

  Animate.delayedCall = function(delay, callback, args) {
    return setTimeout(function() {
      callback.apply(null, args || []);
    }, delay);
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Animate;
  } else {
    global.Animate = Animate;
  }
})(typeof window !== 'undefined' ? window : this);
