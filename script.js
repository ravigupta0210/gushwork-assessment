/**
 * Mangalam HDPE Pipes — Gushwork Assessment
 * All interactive functionality: sticky header, carousel + zoom,
 * tabs, horizontal carousels, FAQ accordion, mobile nav, modals
 */
(function () {
  'use strict';

  /* ========== 1. ACTIVE NAV HIGHLIGHTING ========== */
  /* Highlights the nav link for the section currently in view.
     "About Us" is active by default on page load. */
  function initActiveNav() {
    var sections = document.querySelectorAll('main section[id]');
    var navLinks = document.querySelectorAll('.nav-links .nav-link');
    if (!sections.length || !navLinks.length) return;

    var contactBtn = document.querySelector('.btn--nav');
    var productsBtn = document.querySelector('.nav-link--dropdown');
    var aboutLink = document.querySelector('.nav-link[href="#hero"]');

    // Helper to clear all active states
    function clearAll() {
      navLinks.forEach(function (l) { l.classList.remove('active'); });
      if (contactBtn) contactBtn.classList.remove('active');
    }

    // Set active from localStorage, default to 'about'
    var saved = localStorage.getItem('activeNav') || 'about';
    clearAll();
    if (saved === 'contact' && contactBtn) {
      contactBtn.classList.add('active');
    } else if (saved === 'products' && productsBtn) {
      productsBtn.classList.add('active');
    } else if (aboutLink) {
      aboutLink.classList.add('active');
    }

    function setActive(name) {
      clearAll();
      if (name === 'contact' && contactBtn) {
        contactBtn.classList.add('active');
      } else if (name === 'products' && productsBtn) {
        productsBtn.classList.add('active');
      } else if (aboutLink) {
        aboutLink.classList.add('active');
      }
      localStorage.setItem('activeNav', name);
    }

    // On click: highlight clicked nav link
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setActive(link === productsBtn ? 'products' : 'about');
      });
    });

    // Clicking Contact Us
    if (contactBtn) {
      contactBtn.addEventListener('click', function () {
        setActive('contact');
      });
    }

    // Clicking a dropdown item activates Products button
    var dropdownLinks = document.querySelectorAll('.dropdown-link');
    dropdownLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setActive('products');
      });
    });

    // Scroll-based active nav detection
    var heroSection = document.getElementById('hero');
    var ctaSection = document.getElementById('cta');
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var scrollY = window.scrollY + 120; // offset for fixed header
        var ctaTop = ctaSection ? ctaSection.offsetTop : Infinity;
        var heroBottom = heroSection ? heroSection.offsetTop + heroSection.offsetHeight : 0;

        if (ctaSection && scrollY >= ctaTop) {
          setActive('contact');
        } else if (scrollY <= heroBottom) {
          setActive('about');
        } else {
          setActive('products');
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ========== 2. MOBILE NAVIGATION ========== */
  function initMobileNav() {
    var toggle = document.querySelector('.nav-hamburger');
    var menu = document.querySelector('.nav-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.toggle('open');
      toggle.classList.toggle('active', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      document.body.classList.toggle('menu-open', isOpen);
    });

    // Close on overlay click
    document.addEventListener('click', function (e) {
      if (document.body.classList.contains('menu-open') &&
          !menu.contains(e.target) && !toggle.contains(e.target)) {
        menu.classList.remove('open');
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      }
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      }
    });
  }

  /* ========== 3. DROPDOWN MENU ========== */
  function initDropdown() {
    document.querySelectorAll('[data-dropdown]').forEach(function (btn) {
      var panel = btn.nextElementSibling;
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var open = panel.classList.toggle('open');
        btn.setAttribute('aria-expanded', open);
      });
      // Desktop hover
      var li = btn.closest('.nav-dropdown');
      if (li) {
        var timer;
        li.addEventListener('mouseenter', function () {
          clearTimeout(timer);
          panel.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        });
        li.addEventListener('mouseleave', function () {
          timer = setTimeout(function () {
            panel.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
          }, 150);
        });
      }
    });
  }

  /* ========== 4. HERO IMAGE CAROUSEL ========== */
  function initCarousel() {
    var thumbs = document.querySelectorAll('.carousel-thumb');
    var mainImg = document.getElementById('carousel-img');
    var leftArrow = document.querySelector('.carousel-main .carousel-arrow--left');
    var rightArrow = document.querySelector('.carousel-main .carousel-arrow--right');
    if (!thumbs.length || !mainImg) return;

    var images = [];
    thumbs.forEach(function (t) { images.push(t.getAttribute('data-src')); });
    var current = 0;

    function showImage(index) {
      current = (index + images.length) % images.length;
      mainImg.style.opacity = '0';
      setTimeout(function () {
        mainImg.src = images[current];
        mainImg.style.opacity = '1';
      }, 200);
      thumbs.forEach(function (t, i) {
        t.classList.toggle('active', i === current);
      });
    }

    thumbs.forEach(function (thumb, i) {
      thumb.addEventListener('click', function () { showImage(i); });
    });
    if (leftArrow) leftArrow.addEventListener('click', function () { showImage(current - 1); });
    if (rightArrow) rightArrow.addEventListener('click', function () { showImage(current + 1); });

    // Keyboard nav
    document.getElementById('carousel-thumbs').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') showImage(current + 1);
      if (e.key === 'ArrowLeft') showImage(current - 1);
    });
  }

  /* ========== 5. IMAGE ZOOM ON HOVER ========== */
  function initZoom() {
    var container = document.querySelector('.carousel-main');
    var mainImg = document.getElementById('carousel-img');
    var lens = document.querySelector('.zoom-lens');
    var preview = document.getElementById('zoom-preview');
    if (!container || !mainImg || !lens || !preview) return;
    if (window.matchMedia('(hover: none)').matches) return;

    var ZOOM = 2.5;

    container.addEventListener('mouseenter', function () {
      lens.style.display = 'block';
      preview.style.display = 'block';
      preview.style.backgroundImage = 'url(' + mainImg.src + ')';
      preview.style.backgroundSize = (mainImg.offsetWidth * ZOOM) + 'px ' + (mainImg.offsetHeight * ZOOM) + 'px';
    });

    container.addEventListener('mousemove', function (e) {
      var rect = container.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var lw = lens.offsetWidth / 2, lh = lens.offsetHeight / 2;
      var lx = Math.max(0, Math.min(x - lw, rect.width - lens.offsetWidth));
      var ly = Math.max(0, Math.min(y - lh, rect.height - lens.offsetHeight));
      lens.style.left = lx + 'px';
      lens.style.top = ly + 'px';
      var rx = lx / (rect.width - lens.offsetWidth);
      var ry = ly / (rect.height - lens.offsetHeight);
      var pw = preview.offsetWidth, ph = preview.offsetHeight;
      var bw = mainImg.offsetWidth * ZOOM, bh = mainImg.offsetHeight * ZOOM;
      preview.style.backgroundPosition = '-' + (rx * (bw - pw)) + 'px -' + (ry * (bh - ph)) + 'px';
    });

    container.addEventListener('mouseleave', function () {
      lens.style.display = 'none';
      preview.style.display = 'none';
    });

    // Update on image change
    new MutationObserver(function () {
      preview.style.backgroundImage = 'url(' + mainImg.src + ')';
      preview.style.backgroundSize = (mainImg.offsetWidth * ZOOM) + 'px ' + (mainImg.offsetHeight * ZOOM) + 'px';
    }).observe(mainImg, { attributes: true, attributeFilter: ['src'] });
  }

  /* ========== 6. MANUFACTURING TABS ========== */
  function initTabs() {
    var tabs = document.querySelectorAll('.mfg-tab');
    var panel = document.getElementById('mfg-panel');
    if (!tabs.length || !panel) return;

    // Tab content data
    var tabData = [
      { title: 'High-Grade Raw Material Selection', desc: 'Vacuum sizing tanks ensure precise outer diameter while internal pressure maintains perfect roundness and wall thickness uniformity.', points: ['PE100 grade material', 'Optimal molecular weight distribution'] },
      { title: 'Precision Extrusion Process', desc: 'State-of-the-art single or twin screw extruders melt and homogenize PE material before pushing it through an annular die.', points: ['Temperature-controlled zones', 'Consistent melt pressure'] },
      { title: 'Controlled Cooling System', desc: 'Multi-stage cooling with vacuum calibration ensures dimensional accuracy and prevents internal stress.', points: ['Spray cooling technology', 'Uniform temperature reduction'] },
      { title: 'Vacuum Sizing Technology', desc: 'Precision sizing ensures exact outer diameter specifications while maintaining wall thickness uniformity.', points: ['Vacuum calibration tanks', 'Dimensional accuracy ±0.1mm'] },
      { title: 'Comprehensive Quality Control', desc: 'Every pipe undergoes rigorous testing including pressure testing, dimensional verification, and visual inspection.', points: ['Hydrostatic pressure testing', '100% dimensional inspection'] },
      { title: 'Permanent Marking System', desc: 'Laser or inkjet marking provides permanent identification including size, pressure rating, and manufacturing date.', points: ['ISO compliant marking', 'Traceable batch codes'] },
      { title: 'Precision Cutting Station', desc: 'Automated cutting systems provide clean, burr-free cuts at specified lengths with high accuracy.', points: ['Programmable cut lengths', 'Clean burr-free edges'] },
      { title: 'Professional Packaging', desc: 'Pipes are bundled and packaged for safe transportation and storage, protecting against damage.', points: ['UV-resistant wrapping', 'Secure bundling systems'] }
    ];

    var tabNames = ['Raw Material', 'Extrusion', 'Cooling', 'Sizing', 'Quality Control', 'Marking', 'Cutting', 'Packaging'];
    var currentTab = 0;
    var badge = panel.querySelector('.mfg-step-badge');

    function updatePanel(idx) {
      currentTab = idx;
      tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      if (tabs[idx]) { tabs[idx].classList.add('active'); tabs[idx].setAttribute('aria-selected', 'true'); }
      var d = tabData[idx];
      panel.querySelector('.mfg-panel__title').textContent = d.title;
      panel.querySelector('.mfg-panel__desc').textContent = d.desc;
      var list = panel.querySelector('.mfg-panel__list');
      list.innerHTML = '';
      d.points.forEach(function (p) {
        var li = document.createElement('li');
        li.textContent = p;
        list.appendChild(li);
      });
      if (badge) badge.textContent = 'Step ' + (idx + 1) + '/8: ' + tabNames[idx];
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        updatePanel(parseInt(tab.getAttribute('data-tab')));
      });
    });

    var prevBtn = document.getElementById('mfg-prev');
    var nextBtn = document.getElementById('mfg-next');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (currentTab > 0) updatePanel(currentTab - 1);
    });
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (currentTab < tabData.length - 1) updatePanel(currentTab + 1);
    });
  }

  /* ========== 7. HORIZONTAL CAROUSEL ARROWS ========== */
  function initHorizontalCarousels() {
    // Applications carousel
    var appsCarousel = document.getElementById('apps-carousel');
    var appsLeft = document.querySelector('.applications .arrow-btn--left');
    var appsRight = document.querySelector('.applications .arrow-btn--right');
    if (appsCarousel && appsLeft && appsRight) {
      appsLeft.addEventListener('click', function () {
        appsCarousel.scrollBy({ left: -300, behavior: 'smooth' });
      });
      appsRight.addEventListener('click', function () {
        appsCarousel.scrollBy({ left: 300, behavior: 'smooth' });
      });
    }
  }

  /* ========== 8. SMOOTH SCROLL ========== */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = this.getAttribute('href');
        if (id === '#') return;
        var target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          var offset = 80;
          window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
          // Close mobile nav if open
          var menu = document.querySelector('.nav-menu');
          if (menu && menu.classList.contains('open')) {
            menu.classList.remove('open');
            document.body.classList.remove('menu-open');
            var toggle = document.querySelector('.nav-hamburger');
            if (toggle) { toggle.classList.remove('active'); toggle.setAttribute('aria-expanded', 'false'); }
          }
        }
      });
    });
  }

  /* ========== 9. MODALS ========== */
  function initModals() {
    // Open modal buttons (can be triggered from anywhere)
    document.querySelectorAll('[data-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var modal = document.getElementById(btn.getAttribute('data-modal'));
        if (modal) { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); }
      });
    });
    // Close buttons
    document.querySelectorAll('.modal__close').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var overlay = btn.closest('.modal-overlay');
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
      });
    });
    // Close on overlay click
    document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          overlay.classList.remove('open');
          overlay.setAttribute('aria-hidden', 'true');
        }
      });
    });
  }

  /* ========== INIT ========== */
  /* ========== STICKY PRODUCT BAR ========== */
  function initProductBar() {
    var bar = document.getElementById('product-bar');
    var hero = document.querySelector('.hero');
    if (!bar || !hero) return;

    function checkBar() {
      var heroBottom = hero.getBoundingClientRect().bottom;
      if (heroBottom <= 77) {
        bar.classList.add('visible');
      } else {
        bar.classList.remove('visible');
      }
    }

    window.addEventListener('scroll', checkBar);
    checkBar();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initActiveNav();
    initMobileNav();
    initDropdown();
    initCarousel();
    initZoom();
    initTabs();
    initHorizontalCarousels();
    initSmoothScroll();
    initModals();
    initProductBar();
  });

})();
