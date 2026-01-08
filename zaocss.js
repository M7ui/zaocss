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
/ /__/ // / _ / __/ _ `/ __/
\___/\_,_/ .__/\__/\_,_/\__/ 
        /_/                   
    本项目遵循开源协议，允许个人和商业使用与修改。
    版本：v0.0.1(beta)
 */

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
  // 按钮点击效果
  addButtonClickEffect();
  
  // 导航栏滚动效果
  initNavScrollEffect();

  // 主题切换（暗色模式）
  initThemeToggle();

  // 磁性卡片初始化
  initMagnetCards();
});

// 按钮点击效果（事件委托，减少监听器数量）
function addButtonClickEffect() {
  // 如果用户偏好减少动画，则禁用波纹
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('click', function(e) {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    if (btn.disabled) return;

    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'zaocss-ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';

    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });
}

// 节流函数
function throttle(fn, wait) {
  let last = 0;
  return function(...args) {
    const now = Date.now();
    if (now - last > wait) {
      last = now;
      fn.apply(this, args);
    }
  };
}

// 导航栏滚动效果（通过切换类处理）
function initNavScrollEffect() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  const onScroll = throttle(function() {
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }, 100);

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 可访问的汉堡按钮
  const toggle = nav.querySelector('.nav-toggle');
  const links = nav.querySelector('.nav-links');
  if (toggle && links) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function() {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
} 

// 主题切换函数（暗色模式，支持本地存储并遵循系统偏好）
function initThemeToggle() {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;

  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const stored = localStorage.getItem('zaocss-theme');
  const isDark = stored ? stored === 'dark' : prefersDark;

  document.documentElement.classList.toggle('theme-dark', isDark);
  btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  btn.textContent = isDark ? '☀️' : '🌙';

  btn.addEventListener('click', function() {
    const nowDark = document.documentElement.classList.toggle('theme-dark');
    localStorage.setItem('zaocss-theme', nowDark ? 'dark' : 'light');
    btn.setAttribute('aria-pressed', nowDark ? 'true' : 'false');
    btn.textContent = nowDark ? '☀️' : '🌙';
  });
}

// 磁性卡片（鼠标吸附）初始化
function initMagnetCards() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = document.querySelectorAll('.magnet-wrap .magnet-card');
  if (!cards.length) return;

  cards.forEach(card => {
    const inner = card.querySelector('.card');
    if (!inner) return;
    let bounds = card.getBoundingClientRect();

    const onMove = throttle(function(e) {
      const clientX = e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX);
      const clientY = e.clientY || (e.touches && e.touches[0] && e.touches[0].clientY);
      if (typeof clientX === 'undefined') return;

      const posX = clientX - bounds.left;
      const posY = clientY - bounds.top;
      const cx = bounds.width / 2;
      const cy = bounds.height / 2;
      const dx = (posX - cx) / cx; // -1 .. 1
      const dy = (posY - cy) / cy; // -1 .. 1

      const tx = dx * 12; // px
      const ty = dy * -12; // invert Y for nicer feel
      const rx = dy * 8; // deg
      const ry = dx * -8; // deg

      inner.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
    }, 16);

    const onEnter = function() { card.style.zIndex = 20; };
    const onLeave = function() { inner.style.transform = ''; card.style.zIndex = ''; };

    card.addEventListener('mousemove', onMove);
    card.addEventListener('touchmove', onMove, { passive: true });
    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);

    window.addEventListener('resize', throttle(function() { bounds = card.getBoundingClientRect(); }, 200));
  });
}



