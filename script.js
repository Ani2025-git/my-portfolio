/* ==========================================================================
   UNFOLD THEME — JAVASCRIPT LOGIC & INTERACTIONS (ANIMESH MISHRA)
   Smooth scroll, sticky header, mobile menu, modals, and clipboard triggers
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // 1. Sticky Header Background Transition on Scroll
  const header = document.getElementById("unfoldHeader");
  window.addEventListener("scroll", () => {
    if (header) {
      if (window.scrollY > 40) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }
  });

  // 2. Pure Pitch-Black Dark Theme Enforced (Only Dark Mode)
  document.documentElement.setAttribute("data-theme", "dark");
  try {
    localStorage.removeItem("animesh-unfold-theme");
  } catch (e) {}

  // 3. Mobile Navigation Menu Toggle with Outside Click & Escape Close
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileNavMenu = document.getElementById("mobileNavMenu");

  function closeMobileMenu() {
    if (mobileNavMenu && mobileNavMenu.classList.contains("open")) {
      mobileNavMenu.classList.remove("open");
      if (mobileBtn) {
        const icon = mobileBtn.querySelector("i");
        if (icon) {
          icon.classList.add("fa-bars");
          icon.classList.remove("fa-times");
        }
      }
    }
  }

  if (mobileBtn && mobileNavMenu) {
    mobileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = mobileNavMenu.classList.toggle("open");
      const icon = mobileBtn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars", !isOpen);
        icon.classList.toggle("fa-times", isOpen);
      }
    });

    mobileNavMenu.querySelectorAll(".unfold-link").forEach(link => {
      link.addEventListener("click", () => {
        closeMobileMenu();
      });
    });

    // Close when tapping outside the menu
    document.addEventListener("click", (e) => {
      if (!mobileNavMenu.contains(e.target) && !mobileBtn.contains(e.target)) {
        closeMobileMenu();
      }
    });

    // Close on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMobileMenu();
      }
    });
  }

  // 4. Navigation Active State on Scroll (Scroll Spy)
  const sections = document.querySelectorAll("section[id]");
  const navItems = document.querySelectorAll(".unfold-link");

  window.addEventListener("scroll", () => {
    let currentId = "hero";
    const scrollPos = window.scrollY;
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;

    // Check if scrolled to bottom of document
    if (scrollPos + winHeight >= docHeight - 60) {
      currentId = "contact";
    } else {
      sections.forEach(sec => {
        const top = sec.offsetTop - 130;
        const height = sec.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentId = sec.getAttribute("id");
        }
      });
    }

    navItems.forEach(item => {
      item.classList.remove("active");
      const href = item.getAttribute("href");
      if (href === `#${currentId}`) {
        item.classList.add("active");
      }
    });
  }, { passive: true });

  // 5. Skill Progress Meters Animation on Scroll
  const skillBars = document.querySelectorAll(".skill-bar-fill");
  const skillsSection = document.getElementById("skills") || document.getElementById("skillsSection");

  if (skillsSection && skillBars.length > 0) {
    const skillObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          skillBars.forEach(bar => {
            const level = bar.getAttribute("data-level");
            if (level) {
              bar.style.width = level;
            }
          });
        }
      });
    }, { threshold: 0.25 });

    skillObserver.observe(skillsSection);
  }

  // 6. Project Category Filtering
  const filterBtns = document.querySelectorAll(".filter-tab-btn");
  const projectCards = document.querySelectorAll(".project-card-elem");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-filter");

      projectCards.forEach((card, idx) => {
        const cat = card.getAttribute("data-category");
        if (filter === "all" || cat === filter) {
          card.style.display = "flex";
          card.classList.remove("card-filter-enter");
          void card.offsetWidth; // restart CSS animation cleanly
          card.style.animationDelay = `${Math.min(idx, 5) * 45}ms`;
          card.classList.add("card-filter-enter", "is-visible");
        } else {
          card.style.display = "none";
          card.classList.remove("card-filter-enter");
        }
      });
    });
  });

  // 7. Project Details Modal Data & Handlers (Verified Case Studies)
  const projectDetailsMap = {
    sevasetu: {
      title: "Seva Setu — Citizen Assistance Platform",
      tag: "Full-Stack Web App",
      screenshot: "screenshots/sevasetu.png",
      desc: "Seva Setu is an independent, citizen-centric public assistance and government welfare guide platform built for West Bengal, India. It provides a unified gateway for citizens to navigate welfare schemes, calculate document readiness, and find authorized government service counters.",
      problem: "Citizens struggle with scattered eligibility guidelines across dozens of departmental websites, experience anxiety over missing documents leading to repeated block office visits, and risk exploitation by unauthorized middlemen charging fees for free public services.",
      solution: "Engineered a centralized, verified directory of flagship welfare schemes (Kanyashree, Lakshmir Bhandar, Swasthya Sathi, etc.) paired with interactive client-side document checklists, an authentic BSK counter locator, and safety redirect warnings.",
      techStack: ["React.js", "Vite", "Tailwind CSS", "Neon PostgreSQL", "Flask API", "Vercel"],
      features: [
        "Trilingual localization supporting Bengali (বাংলা), English, and Hindi (हिन्दी)",
        "Interactive document readiness checklist with completion meter saved in localStorage",
        "Directory of 7+ flagship welfare schemes with categorized eligibility rules",
        "Authorized physical Bangla Sahayata Kendra (BSK) locator with operating hours",
        "External safe redirect guard ensuring citizens access authentic .gov.in portals"
      ],
      challenge: "Providing instant checklist persistence for diverse non-technical citizens without imposing account creation barriers.",
      challengeSolution: "Implemented a client-side localStorage state engine calculating completion scores in real time with zero latency and zero data leakage.",
      demoLink: "https://sevasetu-flax-kappa.vercel.app/",
      githubLink: "https://github.com/Ani2025-git/internship"
    },
    smritighar: {
      title: "SmritiGhar — Museum of Forgotten Things",
      tag: "Digital Museum & Archive",
      screenshot: "screenshots/smritighar.png",
      desc: "SmritiGhar is an interactive educational digital museum and cultural knowledge repository built to preserve everyday objects, heirloom tools, and vintage technologies from past generations through immersive digital storytelling.",
      problem: "Rapid technological advancement has caused everyday historical artifacts, ancestral household items, and cultural craftsmanship to fade from collective memory without structured digital archiving.",
      solution: "Created an immersive digital museum featuring categorized exhibition galleries, historical era timelines, and dual-language archive guides built on modern component architecture.",
      techStack: ["React 18", "Vite 6", "Tailwind CSS", "Framer Motion", "i18next", "Vercel"],
      features: [
        "Themed exhibition galleries categorized by era, cultural significance, and utility",
        "Fluid Framer Motion micro-interactions mimicking museum gallery exploration",
        "Dual-language translation engine powered by i18next & react-i18next",
        "Detailed memory archives documenting lost technologies and heirloom artifacts",
        "Responsive, mobile-optimized digital exhibition rooms"
      ],
      challenge: "Maintaining high-performance 60fps animations and rapid initial load times with detailed typographic and graphic assets.",
      challengeSolution: "Employed Vite dynamic route splitting, asset lazy loading, and hardware-accelerated CSS transforms.",
      demoLink: "https://smritighar-zzia.vercel.app/",
      githubLink: "https://github.com/Ani2025-git/smritighar"
    },
    flipquiz: {
      title: "FlipQuiz Platform",
      tag: "Full-Stack Assessment Platform",
      screenshot: "screenshots/flipquiz.png",
      desc: "FlipQuiz is an interactive web platform designed for rapid concept testing, card-flip memory training, and dynamic quiz evaluations.",
      problem: "Standard web quizzes are flat and unengaging, lacking physical tactile feedback to reinforce question retention.",
      solution: "Developed an interactive card mechanic with 3D flip physics, dynamic score calculation, and real-time category filtering.",
      techStack: ["JavaScript ES6+", "DOM Engine", "CSS3 3D Transforms", "Render Cloud"],
      features: [
        "Tactile 3D card-flip physics on answer review",
        "Dynamic score calculation algorithm with live visual meters",
        "Category and topic filter bar for targeted practice",
        "Mobile-first responsive architecture tested across device viewports"
      ],
      challenge: "Preventing layout redraws and visual stutter during rapid 3D card flips on mobile browsers.",
      challengeSolution: "Used CSS transform-style: preserve-3d with backface-visibility: hidden and will-change: transform for dedicated GPU layering.",
      demoLink: "https://flipquiz.onrender.com",
      githubLink: "https://github.com/Ani2025-git"
    },
    medilife: {
      title: "MediLife Pharmacy Storefront",
      tag: "E-Commerce Medicine Store",
      screenshot: "screenshots/medilife.png",
      desc: "A feature-complete online pharmacy storefront featuring medicine category filtering, dynamic shopping cart state with live subtotal calculation, and client-side checkout simulation.",
      problem: "Online medical stores require clear, instant categorization and accurate cart calculations without disruptive page reloads.",
      solution: "Engineered a clean storefront catalog with instant search filtering, real-time quantity counters, dynamic price calculation, and account access views.",
      techStack: ["Vanilla JavaScript", "HTML5 Semantics", "CSS3 Flexbox/Grid", "GitHub Pages"],
      features: [
        "Live interactive shopping cart with real-time quantity increment/decrement",
        "Instant category search and query filtering",
        "Integrated user login and registration interface flows",
        "Clean, responsive product catalog cards with status badges"
      ],
      challenge: "Synchronizing cart item counts and subtotal state reliably without external library dependencies.",
      challengeSolution: "Structured a centralized vanilla JavaScript state store using structured DOM event dispatching and browser storage.",
      demoLink: "https://ani2025-git.github.io/e-commerce/",
      githubLink: "https://github.com/Ani2025-git/e-commerce"
    },
    tictactoe: {
      title: "Tic-Tac-Toe Arena",
      tag: "Interactive Web Game",
      screenshot: "screenshots/tictactoe.png",
      desc: "A 2D matrix turn-based web game with smart mathematical win-line strike algorithms, player round histories, dynamic turn indicators, and responsive controls.",
      problem: "Delivering a classic game that feels modern and prevents race conditions or invalid move states.",
      solution: "Implemented an O(1) matrix win-line validator, turn indicator transitions, round history tracking, and clear audio-visual cues.",
      techStack: ["JavaScript ES6+", "Matrix Math", "DOM Animation", "Render Cloud"],
      features: [
        "Mathematical 8-vector win-line detection and draw state validation",
        "Player score tracking and round history across matches",
        "Dynamic turn indicator and smooth win highlight animations",
        "Instant board reset and zero-lag move updates"
      ],
      challenge: "Detecting winning configurations efficiently on every turn without redundant multi-pass array scanning.",
      challengeSolution: "Pre-computed 8 winning vector combinations for constant-time evaluation on every cell click.",
      demoLink: "https://tic-tac-toe-uwu9.onrender.com",
      githubLink: "https://github.com/Ani2025-git"
    },
    analytics: {
      title: "Analytics Dashboard Hub",
      tag: "Data Visualization & Metrics",
      screenshot: "screenshots/analytics-placeholder.svg",
      desc: "An interactive data console showcasing real-time metric graphs, KPI status indicators, and modular widget layouts designed for data clarity.",
      problem: "Complex metric streams often overwhelm users without structured visual hierarchy and high-contrast styling.",
      solution: "Engineered a dark-mode data dashboard featuring KPI summary tiles, vector charts, and customizable widget sections.",
      techStack: ["JavaScript ES6+", "Modular CSS Grid", "SVG Data Graphs", "Staging Environment"],
      features: [
        "Modular dashboard cards with customizable layout views",
        "High-contrast dark mode tailored for low eye strain and data clarity",
        "Live KPI status monitors and performance gauge indicators",
        "Fluid vector-based metric graphs"
      ],
      challenge: "Rendering clean data charts across different screen sizes without distortion or blurry rendering.",
      challengeSolution: "Designed responsive SVG containers utilizing viewBox scaling and CSS grid layouts.",
      demoLink: "#",
      githubLink: "https://github.com/Ani2025-git"
    }
  };

  document.querySelectorAll(".btn-info-pop").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-key");
      const data = projectDetailsMap[key];
      const modalContent = document.getElementById("projectModalContent");
      if (data && modalContent) {
        modalContent.innerHTML = `
          <div style="margin-bottom: 16px;">
            <span class="project-category-tag" style="margin-bottom: 8px; display:inline-block;">${data.tag}</span>
            <h2 style="font-family: var(--font-heading); font-size: 24px; color:var(--text-primary); margin-top: 4px; font-weight: 700; letter-spacing: -0.02em;">${data.title}</h2>
          </div>

          <!-- Actual Live Deployment Screenshot Preview -->
          <div style="margin-bottom: 20px; border-radius: var(--radius-sm); overflow: hidden; border: 1px solid var(--border-subtle); background: var(--bg-surface);">
            <div class="browser-frame-header" style="border-radius: 0; background: var(--bg-surface); padding: 8px 12px;">
              <div class="browser-dots">
                <span class="dot dot-close"></span>
                <span class="dot dot-minimize"></span>
                <span class="dot dot-expand"></span>
              </div>
              <div class="browser-address-bar" style="font-size: 11px;">
                <i class="fas fa-lock" style="font-size: 9px;"></i> ${data.demoLink !== '#' ? data.demoLink.replace('https://', '').replace(/\/$/, '') : 'staging.animesh.dev'}
              </div>
              <span class="browser-live-badge" style="font-size: 9px; padding: 2px 6px;">
                <span class="live-dot" style="width: 5px; height: 5px;"></span> ${data.demoLink !== '#' ? 'VERIFIED DEPLOYMENT' : 'STAGING PREVIEW'}
              </span>
            </div>
            <img src="${data.screenshot}" alt="${data.title} Interface Preview" loading="lazy" decoding="async" style="width: 100%; height: auto; max-height: 280px; object-fit: cover; object-position: top; display: block;">
          </div>

          <!-- Overview -->
          <p style="color: var(--text-secondary); font-size: 14px; line-height: 1.7; margin-bottom: 20px;">${data.desc}</p>
          
          <!-- Problem & Solution Split -->
          <div style="display: grid; grid-template-columns: 1fr; gap: 12px; margin-bottom: 20px;">
            <div style="background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 16px;">
              <h4 style="color:var(--text-primary); font-size: 13.5px; font-weight:600; margin-bottom: 6px; display:flex; align-items:center; gap:8px;">
                <i class="fas fa-exclamation-triangle" style="font-size:12px; color:#e11d48;"></i> Problem Statement
              </h4>
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin: 0;">${data.problem}</p>
            </div>
            <div style="background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 16px;">
              <h4 style="color:var(--text-primary); font-size: 13.5px; font-weight:600; margin-bottom: 6px; display:flex; align-items:center; gap:8px;">
                <i class="fas fa-lightbulb" style="font-size:12px; color:#60a5fa;"></i> Engineered Solution
              </h4>
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin: 0;">${data.solution}</p>
            </div>
          </div>

          <!-- Key Features -->
          <div style="background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 18px; margin-bottom: 20px;">
            <h4 style="color:var(--text-primary); font-size: 14px; font-weight:600; margin-bottom: 12px; display:flex; align-items:center; gap:8px;">
              <i class="fas fa-check-circle" style="color:var(--text-primary);"></i> Key Capabilities
            </h4>
            <ul style="list-style: none; font-size: 13px; color: var(--text-secondary); line-height: 1.8; padding: 0; margin: 0;">
              ${data.features.map(f => `<li style="display:flex; align-items:flex-start; gap:8px; margin-bottom:6px;"><i class="fas fa-chevron-right" style="font-size:10px; margin-top:5px; color:var(--text-muted);"></i><span>${f}</span></li>`).join("")}
            </ul>
          </div>

          <!-- Tech Stack Pills -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); margin-bottom: 8px;">Technologies Used</div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              ${data.techStack.map(t => `<span class="tech-pill">${t}</span>`).join("")}
            </div>
          </div>

          <!-- Technical Challenge & Solution -->
          <div style="background: var(--bg-surface); border: 1px solid var(--border-subtle); border-left: 3px solid var(--text-primary); border-radius: var(--radius-sm); padding: 16px; margin-bottom: 24px;">
            <div style="font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px;">Engineering Challenge &amp; Optimization</div>
            <p style="font-size: 12.5px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 6px;"><strong>Challenge:</strong> ${data.challenge}</p>
            <p style="font-size: 12.5px; color: var(--text-secondary); line-height: 1.6; margin: 0;"><strong>Resolution:</strong> ${data.challengeSolution}</p>
          </div>

          <!-- Action Buttons -->
          <div style="display:flex; gap:12px; justify-content: flex-end; flex-wrap: wrap;">
            ${data.githubLink ? `
              <a href="${data.githubLink}" target="_blank" rel="noopener noreferrer" class="btn-github-code" style="padding:10px 18px; font-size:13px; text-decoration:none;">
                <i class="fab fa-github"></i> View Code
              </a>
            ` : ''}
            ${data.demoLink && data.demoLink !== '#' ? `
              <a href="${data.demoLink}" target="_blank" rel="noopener noreferrer" class="btn-unfold-pill-white" style="padding:10px 22px; font-size:13px; text-decoration:none;">
                <i class="fas fa-arrow-up-right-from-square"></i> Open Live App
              </a>
            ` : `
              <button class="btn-unfold-pill-trans" onclick="closeModal('projectModal')" style="padding:10px 22px; font-size:13px;">
                Close
              </button>
            `}
          </div>
        `;
        openModal("projectModal");
      }
    });
  });

  // 8. Close Modals on Backdrop Click or Escape Key
  document.querySelectorAll(".modal-overlay-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove("active");
      }
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay-backdrop.active").forEach(m => m.classList.remove("active"));
    }
  });

  // 9. Hero Dynamic Role Rotator
  const roleRotator = document.getElementById("roleRotator");
  if (roleRotator) {
    const roles = [
      "Frontend Developer",
      "React.js Engineer",
      "UI/UX Architect",
      "JavaScript Specialist"
    ];
    let roleIdx = 0;
    setInterval(() => {
      roleRotator.style.opacity = "0";
      roleRotator.style.transform = "translateY(5px)";
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleRotator.textContent = roles[roleIdx];
        roleRotator.style.opacity = "1";
        roleRotator.style.transform = "translateY(0)";
      }, 300);
    }, 3200);
  }

  // 10. Ambient Cursor Spotlight Tracking
  const spotlight = document.getElementById("cursorSpotlight");
  if (spotlight && window.matchMedia("(pointer: fine)").matches) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let posX = targetX;
    let posY = targetY;
    let active = false;

    window.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        spotlight.style.opacity = "1";
        active = true;
      }
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
      spotlight.style.opacity = "0";
      active = false;
    });

    function renderSpotlight() {
      posX += (targetX - posX) * 0.12;
      posY += (targetY - posY) * 0.12;
      spotlight.style.left = `${posX}px`;
      spotlight.style.top = `${posY}px`;
      requestAnimationFrame(renderSpotlight);
    }
    requestAnimationFrame(renderSpotlight);
  }

  // 11. Subtle 3D Card Tilt on Hover
  if (window.matchMedia("(pointer: fine)").matches) {
    const tiltCards = document.querySelectorAll(".project-card-elem, .timeline-content-box");
    tiltCards.forEach(card => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotX = ((y - centerY) / centerY) * -4.5;
        const rotY = ((x - centerX) / centerX) * 4.5;
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }
});

// Modal Helpers
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add("active");
    if (id === "githubModal") {
      renderGitHubModal();
    }
    if (id === "terminalModal") {
      setTimeout(() => {
        const inp = document.getElementById("terminalInput");
        if (inp) inp.focus();
      }, 120);
    }
  }
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("active");
}

// Minimalist Toast
function showToast(message) {
  const toast = document.getElementById("toastAlert");
  const msg = document.getElementById("toastMsg");
  if (!toast || !msg) return;
  msg.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

// 1-Click Clipboard Copy
function copyContact(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast("📋 Copied " + text + " to clipboard!");
  }).catch(() => {
    showToast("Copied: " + text);
  });
}

// Contact Form Handler with Validation, Spam Protection & Web3Forms Delivery
// SETUP: Get your free Access Key at https://web3forms.com (delivered to your email in 10s)
// Paste it below to enable automated in-browser background delivery:
const WEB3FORMS_ACCESS_KEY = "YOUR_WEB3FORMS_ACCESS_KEY";

let lastSubmissionTime = 0;

async function handleFormSubmit(e) {
  e.preventDefault();
  const nameInput = document.getElementById("senderName");
  const emailInput = document.getElementById("senderEmail");
  const subjectInput = document.getElementById("senderSubject");
  const msgInput = document.getElementById("senderMsg");
  const honeypot = document.getElementById("honeypot");
  const btn = document.getElementById("submitBtn");
  const fallbackBox = document.getElementById("contactFallbackAlert");
  const fallbackLink = document.getElementById("contactFallbackLink");

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const subject = subjectInput.value.trim();
  const message = msgInput.value.trim();

  // 1. Anti-spam honeypot check
  if (honeypot && honeypot.value.trim() !== "") {
    showToast("✨ Message received. Thank you!");
    document.getElementById("contactForm").reset();
    if (fallbackBox) fallbackBox.style.display = "none";
    return;
  }

  // 2. Strict Input Validation
  if (name.length < 2) {
    showToast("⚠️ Please enter a valid name (at least 2 characters).");
    nameInput.focus();
    return;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showToast("⚠️ Please enter a valid email address.");
    emailInput.focus();
    return;
  }
  if (subject.length < 3) {
    showToast("⚠️ Please enter a subject (at least 3 characters).");
    subjectInput.focus();
    return;
  }
  if (message.length < 10) {
    showToast("⚠️ Message is too short (at least 10 characters).");
    msgInput.focus();
    return;
  }

  // 3. Rate-limiting Cooldown (30 seconds)
  const now = Date.now();
  if (now - lastSubmissionTime < 30000) {
    const waitSec = Math.ceil((30000 - (now - lastSubmissionTime)) / 1000);
    showToast(`⏳ Please wait ${waitSec}s before sending another message.`);
    return;
  }

  // Reliable mailto fallback URL
  const mailtoUrl = `mailto:animeshmishra4123@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent("From: " + name + " (" + email + ")\n\n" + message)}`;

  // Helper to trigger clickable mailto fallback while PRESERVING user input
  const triggerMailtoFallback = (noticeText) => {
    if (fallbackBox && fallbackLink) {
      fallbackLink.href = mailtoUrl;
      fallbackBox.style.display = "block";
    }
    showToast(noticeText || "⚠️ Opening email client. A direct fallback link is ready below.");
    try {
      window.location.href = mailtoUrl;
    } catch (err) {
      console.warn("Direct mailto navigation prevented by browser:", err);
    }
  };

  // 4. Submission Loading State
  const originalHtml = btn.innerHTML;
  btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sending...`;
  btn.disabled = true;

  // 5. If Web3Forms access key is unconfigured, trigger reliable mailto fallback
  if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === "YOUR_WEB3FORMS_ACCESS_KEY") {
    setTimeout(() => {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
      triggerMailtoFallback("📬 Access key unconfigured. Direct mail link prepared below.");
    }, 400);
    return;
  }

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        name: name,
        email: email,
        subject: `[Portfolio Inquiry] ${subject}`,
        message: message,
        from_name: "Animesh Mishra Portfolio"
      })
    });

    const result = await res.json().catch(() => ({}));

    // 6. Strict Provider Confirmation: Never show success notification unless Web3Forms confirms success
    if (res.ok && result.success === true) {
      lastSubmissionTime = Date.now();
      btn.innerHTML = `<i class="fas fa-check"></i> Message Sent!`;
      showToast(`✨ Thank you, ${name}! Your message has been delivered.`);
      document.getElementById("contactForm").reset();
      if (fallbackBox) fallbackBox.style.display = "none";

      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.disabled = false;
      }, 3500);
    } else {
      throw new Error(result.message || "Delivery provider rejected submission");
    }
  } catch (err) {
    console.warn("Contact delivery error, activating mailto fallback:", err);
    btn.innerHTML = originalHtml;
    btn.disabled = false;
    // Preserve entered message: DO NOT call reset() here
    triggerMailtoFallback("⚠️ Service unreachable. Direct email link ready below.");
  }
}

// Security sanitizers: XSS prevention & URL validation
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeGitHubUrl(url) {
  if (!url || typeof url !== "string") return "#";
  try {
    const parsed = new URL(url);
    if ((parsed.protocol === "https:" || parsed.protocol === "http:") &&
        (parsed.hostname === "github.com" || parsed.hostname.endsWith(".github.com"))) {
      return parsed.href;
    }
  } catch (e) {
    // Malformed URL
  }
  return "#";
}

// GitHub Live API Service
const GITHUB_USERNAME = "Ani2025-git";
const GITHUB_CACHE_KEY = "ani2025_github_data";
const GITHUB_CACHE_TTL = 30 * 60 * 1000; // 30 minutes

function getGitHubOfflineArchive() {
  return {
    source: "offline_archive",
    publicRepos: null, // Never hardcode fake repo counts
    followers: null,
    repos: [
      { name: "internship", desc: "Seva Setu — Citizen welfare & government schemes assistance platform (Flask & React)", lang: "HTML", stars: 0, updated: "Oct 16, 2026", url: "https://github.com/Ani2025-git/internship" },
      { name: "smritighar", desc: "SmritiGhar — Digital museum and cultural knowledge repository preserving heritage items", lang: "JavaScript", stars: 0, updated: "Oct 7, 2026", url: "https://github.com/Ani2025-git/smritighar" },
      { name: "e-commerce", desc: "MediLife digital medicine storefront with real-time shopping cart calculation", lang: "HTML", stars: 0, updated: "Jun 13, 2026", url: "https://github.com/Ani2025-git/e-commerce" },
      { name: "my-portfolio", desc: "Personal developer portfolio and interactive showcase built with modern architecture", lang: "HTML", stars: 0, updated: "Nov 3, 2026", url: "https://github.com/Ani2025-git/my-portfolio" },
      { name: "COD_SOFT_TASK-1", desc: "Full-stack job board web platform with client-server architecture", lang: "JavaScript", stars: 0, updated: "Jul 19, 2026", url: "https://github.com/Ani2025-git/COD_SOFT_TASK-1" },
      { name: "Abha", desc: "Offline-first AI assistive web platform", lang: "JavaScript", stars: 0, updated: "Oct 8, 2026", url: "https://github.com/Ani2025-git/Abha" }
    ]
  };
}

async function fetchGitHubData(forceRefresh = false) {
  let cachedPayload = null;
  try {
    const cached = localStorage.getItem(GITHUB_CACHE_KEY);
    if (cached) {
      cachedPayload = JSON.parse(cached);
      if (!forceRefresh && (Date.now() - cachedPayload.timestamp < GITHUB_CACHE_TTL)) {
        return { ...cachedPayload.data, source: "cache" };
      }
    }
  } catch (e) {}

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { headers: { "Accept": "application/vnd.github.v3+json" } }),
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=8`, { headers: { "Accept": "application/vnd.github.v3+json" } })
    ]);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API HTTP ${userRes.status || reposRes.status}`);
    }

    const user = await userRes.json();
    const repos = await reposRes.json();

    const data = {
      source: "live",
      publicRepos: typeof user.public_repos === "number" ? user.public_repos : null,
      followers: typeof user.followers === "number" ? user.followers : 0,
      repos: (Array.isArray(repos) ? repos : []).map(r => ({
        name: r.name,
        desc: r.description || "Active software development repository",
        lang: r.language || "Code",
        stars: r.stargazers_count || 0,
        updated: new Date(r.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        url: r.html_url
      }))
    };

    try {
      localStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
    } catch (e) {}

    return data;
  } catch (err) {
    console.warn("GitHub API offline/rate-limited. Checking cache or offline archive:", err.message);
    // Preserve last valid cached data when available, even if expired
    if (cachedPayload && cachedPayload.data) {
      return { ...cachedPayload.data, source: "expired_cache" };
    }
    return getGitHubOfflineArchive();
  }
}

async function renderGitHubModal() {
  const container = document.getElementById("githubReposList");
  if (!container) return;

  container.innerHTML = `<div style="text-align:center; padding:28px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin" style="margin-right:8px;"></i> Loading repository data...</div>`;

  const data = await fetchGitHubData();
  if (!data || !data.repos || data.repos.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:20px; color:var(--text-muted);">No public repositories found.</div>`;
    return;
  }

  // Clear, non-deceptive status indicator
  let statusBadge = "";
  if (data.source === "live") {
    statusBadge = `<span style="font-size:12px; color:var(--text-muted);"><i class="fas fa-circle" style="font-size:8px; color:#10b981; margin-right:4px;"></i> Live Sync</span>`;
  } else if (data.source === "cache") {
    statusBadge = `<span style="font-size:12px; color:var(--text-muted);"><i class="fas fa-history" style="font-size:10px; color:#38bdf8; margin-right:4px;"></i> Cached Snapshot</span>`;
  } else if (data.source === "expired_cache") {
    statusBadge = `<span style="font-size:12px; color:var(--text-muted);"><i class="fas fa-history" style="font-size:10px; color:#f59e0b; margin-right:4px;"></i> Stale Cache (Offline)</span>`;
  } else {
    statusBadge = `<span style="font-size:12px; color:var(--text-muted);"><i class="fas fa-triangle-exclamation" style="font-size:10px; color:#ef4444; margin-right:4px;"></i> Offline Archive (API Unavailable)</span>`;
  }

  // Repository count display: never fake live counts
  const repoCountText = (data.publicRepos !== null && data.publicRepos !== undefined)
    ? `<strong style="color:var(--text-primary);">${Number(data.publicRepos)}</strong>`
    : `<span style="color:var(--text-muted); font-size:12px;">Unavailable (Offline Archive)</span>`;

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; padding:12px 16px; background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-sm);">
      <span style="font-size:13.5px; color:var(--text-secondary);"><i class="fas fa-book-bookmark" style="margin-right:6px;"></i> Public Repositories: ${repoCountText}</span>
      ${statusBadge}
    </div>
    <div style="display:grid; grid-template-columns:1fr; gap:12px; max-height:48vh; overflow-y:auto; padding-right:4px;">
      ${data.repos.map(r => {
        const safeName = escapeHtml(r.name);
        const safeLang = escapeHtml(r.lang);
        const safeDesc = escapeHtml(r.desc);
        const safeStars = Number(r.stars) || 0;
        const safeUpdated = escapeHtml(r.updated);
        const safeUrl = sanitizeGitHubUrl(r.url);
        return `
        <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); padding:14px 16px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="font-size:14px; font-weight:600; color:var(--text-primary); text-decoration:none; display:flex; align-items:center; gap:6px;">
              <i class="fab fa-github" style="font-size:14px;"></i> ${safeName}
              <i class="fas fa-arrow-up-right-from-square" style="font-size:10px; color:var(--text-muted);"></i>
            </a>
            <span style="font-size:11px; background:var(--accent-subtle-bg); border:1px solid var(--border-subtle); border-radius:var(--radius-pill); padding:2px 8px; color:var(--text-secondary); font-family:monospace;">${safeLang}</span>
          </div>
          <p style="font-size:12.5px; color:var(--text-secondary); line-height:1.5; margin:0 0 8px 0;">${safeDesc}</p>
          <div style="display:flex; gap:14px; font-size:11.5px; color:var(--text-muted);">
            <span><i class="far fa-star"></i> ${safeStars}</span>
            <span><i class="far fa-clock"></i> ${safeUpdated}</span>
          </div>
        </div>
      `;
      }).join("")}
    </div>
  `;
}

// Developer Interactive Terminal Controller
function initTerminal() {
  const terminalModal = document.getElementById("terminalModal");
  const terminalInput = document.getElementById("terminalInput");
  const terminalOutput = document.getElementById("terminalOutput");
  const terminalBody = document.getElementById("terminalBody");

  if (!terminalModal || !terminalInput || !terminalOutput) return;

  // Toggle on ` (backtick) or Ctrl+K
  window.addEventListener("keydown", (e) => {
    const isInputActive = ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);
    if ((e.key === "`" || (e.ctrlKey && e.key.toLowerCase() === "k")) && !isInputActive) {
      e.preventDefault();
      if (terminalModal.classList.contains("active")) {
        closeModal("terminalModal");
      } else {
        openModal("terminalModal");
      }
    }
  });

  const commands = {
    help: () => `Available Commands:
  about     - Professional background and profile summary
  projects  - List of featured live applications & case studies
  skills    - Technical proficiencies & engineering toolkit
  github    - Live repository statistics from GitHub API
  contact   - Direct contact channels & verified social links
  clear     - Clear terminal history
  exit      - Close developer terminal session`,

    about: () => `Animesh Mishra — Frontend Developer & UI Engineer based in India.
Specializing in modern JavaScript (ES6+), React.js, and high-performance,
accessible web applications. 2+ years of hands-on experience delivering
production web systems like SevaSetu and FlipQuiz.`,

    projects: () => `Featured Works:
  1. SevaSetu Platform     [https://sevasetu-flax-kappa.vercel.app/]
  2. SmritiGhar            [https://smritighar-zzia.vercel.app/]
  3. FlipQuiz Platform     [https://flipquiz.onrender.com]
  4. MediLife Pharmacy     [https://ani2025-git.github.io/e-commerce/]
  5. Tic-Tac-Toe Arena     [https://tic-tac-toe-uwu9.onrender.com]
  6. Analytics Dashboard   [Staging Preview]`,

    skills: () => `Core Competencies:
  • Languages: JavaScript (ES6+), HTML5, CSS3, Python (basics)
  • Frameworks & Libraries: React.js, Vite, Tailwind CSS, Framer Motion
  • Systems & APIs: RESTful APIs, Fetch, DOM Architecture, State Stores
  • Tooling & Cloud: Git, GitHub Pages, Vercel, Render Cloud`,

    contact: () => `Direct Contact Channels:
  • Email:    animeshmishra4123@gmail.com
  • Phone:    +91 7029849318
  • WhatsApp: https://wa.me/917029849318
  • LinkedIn: https://www.linkedin.com/in/animesh-mishra-665010294
  • GitHub:   https://github.com/Ani2025-git`,

    github: async () => {
      const data = await fetchGitHubData();
      let statusLabel = "Live API Sync";
      if (data.source === "cache") statusLabel = "Cached Snapshot";
      else if (data.source === "expired_cache") statusLabel = "Stale Cache (Offline)";
      else if (data.source === "offline_archive") statusLabel = "Offline Archive (API Unavailable)";

      const repoCount = (data.publicRepos !== null && data.publicRepos !== undefined) ? data.publicRepos : "Unavailable (Offline Archive)";
      const followerCount = (data.followers !== null && data.followers !== undefined) ? data.followers : "Unavailable";
      return `GitHub Repositories (@${GITHUB_USERNAME}) [Status: ${statusLabel}]:
  • Public Repositories: ${repoCount}
  • Follower Count:      ${followerCount}
  • Latest Public Repos:
${data.repos.map(r => `    - ${(r.name || "").padEnd(20)} [${r.lang || "Code"}] (Updated: ${r.updated})\n      ${sanitizeGitHubUrl(r.url)}`).join("\n")}`;
    },

    clear: () => {
      terminalOutput.innerHTML = "";
      return "";
    },

    exit: () => {
      closeModal("terminalModal");
      return "Closing session...";
    }
  };

  terminalInput.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
      const val = terminalInput.value.trim();
      terminalInput.value = "";
      if (!val) return;

      const userLine = document.createElement("div");
      userLine.innerHTML = `<span style="color:#10b981;">➜ ~</span> <span style="color:var(--text-primary); font-weight:600;">${escapeHtml(val)}</span>`;
      terminalOutput.appendChild(userLine);

      const cmd = val.toLowerCase();
      if (commands[cmd]) {
        if (cmd === "clear") {
          commands[cmd]();
        } else {
          const res = await commands[cmd]();
          if (res) {
            const respLine = document.createElement("div");
            respLine.style.color = "var(--text-secondary)";
            respLine.style.margin = "4px 0 12px 0";
            respLine.textContent = res;
            terminalOutput.appendChild(respLine);
          }
        }
      } else {
        const errLine = document.createElement("div");
        errLine.style.color = "#f87171";
        errLine.style.margin = "4px 0 12px 0";
        errLine.textContent = `command not found: ${val}. Type 'help' for available commands.`;
        terminalOutput.appendChild(errLine);
      }

      if (terminalBody) {
        terminalBody.scrollTop = terminalBody.scrollHeight;
      }
    }
  });
}

// Initialize Terminal on DOM load
document.addEventListener("DOMContentLoaded", () => {
  initTerminal();
});

/* ==========================================================================
   CERTIFICATIONS & ACHIEVEMENTS DATA & LOGIC (8 VERIFIED CREDENTIALS)
   ========================================================================== */
const certificatesData = [
  {
    id: "ibm-future-in-data",
    title: "Your Future in Data: The Job Landscape",
    issuer: "IBM SkillsBuild",
    categoryLabel: "IBM SkillsBuild",
    categoryIcon: "fab fa-ibm",
    categories: ["all", "ibm", "data"],
    dateOrDuration: "04 July 2025",
    credentialId: "MDL-218",
    courseCode: "MDL-218",
    verificationRecord: "According to the Moodle system of record",
    learningHours: "50 mins",
    fileUrl: "public/assets/certificates/ibm-future-in-data.png",
    isPdf: false,
    verificationUrl: null,
    skills: ["Data Careers", "Data Landscape", "Big Data", "Analytics Foundation"]
  },
  {
    id: "ibm-big-data-101",
    title: "Big Data 101",
    issuer: "IBM SkillsBuild",
    categoryLabel: "IBM SkillsBuild",
    categoryIcon: "fab fa-ibm",
    categories: ["all", "ibm", "data"],
    dateOrDuration: "July 8, 2025",
    credentialId: "BDOI01EN",
    courseCode: "BDOI01EN",
    fileUrl: "public/assets/certificates/ibm-big-data-101.png",
    isPdf: false,
    verificationUrl: "https://courses.skillsbuild.skillsnetwork.site/certificates/7800e15cfadb44b2be3f9a9995efc8e6",
    skills: ["Big Data Architecture", "Hadoop & Ecosystem", "Data Mining", "Data Science Fundamentals"]
  },
  {
    id: "ibm-data-analysis-python",
    title: "Data Analysis with Python",
    issuer: "IBM SkillsBuild",
    categoryLabel: "IBM SkillsBuild",
    categoryIcon: "fab fa-ibm",
    categories: ["all", "ibm", "data"],
    dateOrDuration: "July 7, 2025",
    credentialId: "DAOI01EN",
    courseCode: "DAOI01EN",
    fileUrl: "public/assets/certificates/ibm-data-analysis-python.png",
    isPdf: false,
    verificationUrl: "https://courses.skillsbuild.skillsnetwork.site/certificates/71b9d269518045dcb92ae8dcba6d47ce",
    skills: ["Python", "Pandas & NumPy", "Data Wrangling", "Statistical Modeling"]
  },
  {
    id: "aicte-ibm-genai-cloud",
    title: "AICTE | IBM SkillsBuild Gen AI & Cloud Computing Internship",
    issuer: "IBM SkillsBuild & BharatCares with AICTE",
    categoryLabel: "Dual-Program Internship",
    categoryIcon: "fas fa-cloud",
    categories: ["all", "ibm", "internship", "ai-cloud"],
    dateOrDuration: "28 June 2026 (Completion) / 22 June – 31 July 2026 (Training)",
    credentialId: "PLAN-0E0A390A619F / BHIBMAC03035",
    fileUrl: "public/assets/certificates/ibm-genai-cloud-completion.pdf",
    isPdf: true,
    isDualProgram: true,
    verificationUrl: null,
    skills: ["Generative AI", "Cloud Computing", "AICTE Internship", "Prompt Engineering", "Cloud Infrastructure"],
    dualDocs: [
      {
        num: 1,
        title: "IBM SkillsBuild Completion Certificate",
        issuer: "IBM SkillsBuild / BharatCares",
        date: "28 June 2026",
        id: "PLAN-0E0A390A619F",
        fileUrl: "public/assets/certificates/ibm-genai-cloud-completion.pdf",
        type: "pdf"
      },
      {
        num: 2,
        title: "Certificate of Training (BharatCares)",
        issuer: "BharatCares (CSRBOX) in collaboration with AICTE & IBM SkillsBuild",
        date: "22 June 2026 – 31 July 2026",
        id: "BHIBMAC03035",
        fileUrl: null,
        type: "blueprint"
      }
    ]
  },
  {
    id: "maincrafts-cybersecurity",
    title: "Cyber Security & Ethical Hacking Internship",
    issuer: "Maincrafts Technology",
    categoryLabel: "Internship",
    categoryIcon: "fas fa-shield-alt",
    categories: ["all", "internship"],
    dateOrDuration: "07 May 2026 – 07 June 2026",
    credentialId: "MT4444",
    fileUrl: "public/assets/certificates/maincrafts-cybersecurity-internship.png",
    isPdf: false,
    verificationUrl: null,
    skills: ["Cyber Security", "Ethical Hacking", "Vulnerability Analysis", "Network Security"]
  },
  {
    id: "codsoft-webdev",
    title: "Web Development Internship",
    issuer: "CodSoft",
    categoryLabel: "Internship",
    categoryIcon: "fas fa-code",
    categories: ["all", "internship"],
    dateOrDuration: "05 July 2026 – 05 August 2026",
    credentialId: "7e12121",
    fileUrl: null,
    isPdf: false,
    isBlueprint: true,
    verificationUrl: null,
    skills: ["Web Development", "HTML/CSS/JS", "Responsive Design", "Frontend Implementation"]
  },
  {
    id: "maincrafts-lor",
    title: "Letter of Recommendation",
    issuer: "Maincrafts Technology",
    categoryLabel: "Recommendation",
    categoryIcon: "fas fa-award",
    categories: ["all", "recommendation"],
    dateOrDuration: "Verified Credential",
    credentialId: "MT4444",
    fileUrl: "public/assets/certificates/maincrafts-letter-of-recommendation.png",
    isPdf: false,
    verificationUrl: null,
    skills: ["Professional Excellence", "Technical Dedication", "Ethical Hacking Domain", "Team Collaboration"]
  }
];

function renderCertificates(activeFilter = "all") {
  const grid = document.getElementById("certGrid");
  if (!grid) return;

  const filtered = certificatesData.filter(cert => {
    if (activeFilter === "all") return true;
    return cert.categories.includes(activeFilter);
  });

  const allCountEl = document.getElementById("certCountAll");
  if (allCountEl) {
    allCountEl.textContent = certificatesData.length;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; color: var(--text-muted); font-size: 14px;">
        <i class="fas fa-folder-open" style="font-size: 32px; margin-bottom: 12px; display: block; opacity: 0.4;"></i>
        No certificates found matching this filter.
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((cert, index) => {
    let thumbHtml = "";
    if (cert.fileUrl && !cert.isPdf) {
      thumbHtml = `
        <div class="cert-thumb-frame" onclick="openCertificateModal('${cert.id}')">
          <img src="${cert.fileUrl}" alt="${escapeHtml(cert.title)}" class="cert-thumb-img" loading="lazy" decoding="async">
          <div class="cert-thumb-overlay">
            <span class="cert-thumb-badge-preview"><i class="fas fa-search-plus"></i> View Credential</span>
          </div>
        </div>
      `;
    } else {
      thumbHtml = `
        <div class="cert-thumb-frame" onclick="openCertificateModal('${cert.id}')">
          <div class="cert-blueprint-frame">
            <div class="cert-blueprint-top">
              <div class="cert-blueprint-icon">
                <i class="${cert.isDualProgram ? 'fas fa-graduation-cap' : cert.isPdf ? 'fas fa-file-pdf' : 'fas fa-award'}"></i>
              </div>
              <span class="cert-blueprint-tag">${cert.isDualProgram ? 'DUAL PROGRAM' : cert.isPdf ? 'VERIFIED PDF' : 'VERIFIED RECORD'}</span>
            </div>
            <div class="cert-blueprint-mid">
              <div class="cert-blueprint-title">${escapeHtml(cert.title)}</div>
              <div class="cert-blueprint-sub">${escapeHtml(cert.issuer)}</div>
            </div>
            <div class="cert-blueprint-bottom">
              <span>${escapeHtml(cert.dateOrDuration)}</span>
              <span><i class="fas fa-fingerprint"></i> ${escapeHtml(cert.credentialId || cert.courseCode || '')}</span>
            </div>
          </div>
          <div class="cert-thumb-overlay">
            <span class="cert-thumb-badge-preview"><i class="fas fa-search-plus"></i> View Credential</span>
          </div>
        </div>
      `;
    }

    return `
      <div class="cert-card card-filter-enter" style="animation-delay: ${Math.min(index, 5) * 45}ms;">
        ${thumbHtml}
        <div class="cert-card-body">
          <div class="cert-card-meta-top">
            <span class="cert-category-badge"><i class="${cert.categoryIcon}"></i> ${escapeHtml(cert.categoryLabel)}</span>
            <span style="font-size: 11px; color: #10b981; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
              <i class="fas fa-check-circle"></i> Verified
            </span>
          </div>
          <h3 class="cert-title" onclick="openCertificateModal('${cert.id}')" style="cursor: pointer;">
            ${escapeHtml(cert.title)}
          </h3>
          <div class="cert-issuer">
            <i class="fas fa-building" style="opacity: 0.6;"></i>
            <span>${escapeHtml(cert.issuer)}</span>
          </div>
          <div class="cert-meta-row">
            <span><i class="far fa-calendar-alt"></i> ${escapeHtml(cert.dateOrDuration)}</span>
            <span><i class="fas fa-hashtag"></i> ${escapeHtml(cert.credentialId || cert.courseCode || 'Verified')}</span>
          </div>
          <div class="cert-skills-wrap">
            ${cert.skills.map(s => `<span class="cert-skill-tag">${escapeHtml(s)}</span>`).join("")}
          </div>
          <div class="cert-card-footer">
            <button class="btn-cert-primary" onclick="openCertificateModal('${cert.id}')">
              <i class="fas fa-eye"></i> View Certificate
            </button>
            ${cert.fileUrl ? `
              <a href="${cert.fileUrl}" download class="btn-cert-secondary" title="Download Document">
                <i class="fas fa-download"></i>
              </a>
            ` : cert.verificationUrl ? `
              <a href="${cert.verificationUrl}" target="_blank" rel="noopener noreferrer" class="btn-cert-secondary" title="Verify Online">
                <i class="fas fa-external-link-alt"></i>
              </a>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function initCertificates() {
  const filterBtns = document.querySelectorAll(".cert-filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-cert-filter");
      renderCertificates(filter);

      if (filter === "recommendation") {
        const recoShowcase = document.getElementById("recommendationShowcase");
        if (recoShowcase) {
          recoShowcase.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  });

  renderCertificates("all");
}

function renderCertModalContent(cert, activeDocNum = 1) {
  const modalBody = document.getElementById("certModalBody");
  if (!modalBody) return;

  let stageHtml = "";

  if (cert.isDualProgram) {
    const isDoc1 = (activeDocNum === 1);
    const activeDoc = cert.dualDocs.find(d => d.num === activeDocNum) || cert.dualDocs[0];

    stageHtml = `
      <!-- Dual Document Tabs -->
      <div style="display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap; background:rgba(255,255,255,0.03); padding:8px; border-radius:var(--radius-pill); border:1px solid var(--border-subtle);">
        <button onclick="switchDualDoc(1)" class="cert-filter-btn ${isDoc1 ? 'active' : ''}" style="flex:1; justify-content:center; padding:7px 14px; font-size:12px;">
          <i class="fas fa-file-pdf"></i> 1. IBM SkillsBuild Completion (PDF)
        </button>
        <button onclick="switchDualDoc(2)" class="cert-filter-btn ${!isDoc1 ? 'active' : ''}" style="flex:1; justify-content:center; padding:7px 14px; font-size:12px;">
          <i class="fas fa-certificate"></i> 2. BharatCares Training Record
        </button>
      </div>

      <!-- Stage Display -->
      <div style="background:#000000; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); overflow:hidden; min-height:360px; display:flex; align-items:center; justify-content:center; margin-bottom:16px; position:relative;">
        ${isDoc1 ? `
          <div style="padding:28px; text-align:center; max-width:480px;">
            <div style="font-size:48px; color:#ef4444; margin-bottom:14px;"><i class="fas fa-file-pdf"></i></div>
            <h4 style="font-size:16px; color:var(--text-primary); margin-bottom:6px;">IBM SkillsBuild Completion Document</h4>
            <p style="font-size:12.5px; color:var(--text-secondary); margin-bottom:18px;">
              Completion certificate issued under Plan ID <code>PLAN-0E0A390A619F</code> on <strong>28 June 2026</strong>.
            </p>
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <a href="public/assets/certificates/ibm-genai-cloud-completion.pdf" target="_blank" rel="noopener noreferrer" class="btn-cert-primary">
                <i class="fas fa-external-link-alt"></i> Open Full PDF Document
              </a>
              <a href="public/assets/certificates/ibm-genai-cloud-completion.pdf" download="IBM_SkillsBuild_Completion_Animesh_Mishra.pdf" class="btn-cert-secondary">
                <i class="fas fa-download"></i> Download PDF
              </a>
            </div>
          </div>
        ` : `
          <div style="padding:28px; text-align:center; max-width:500px;">
            <div style="font-size:48px; color:#60a5fa; margin-bottom:14px;"><i class="fas fa-award"></i></div>
            <h4 style="font-size:16px; color:var(--text-primary); margin-bottom:6px;">BharatCares Certificate of Training</h4>
            <p style="font-size:12.5px; color:var(--text-secondary); margin-bottom:10px;">
              Joint Training in collaboration with AICTE &amp; IBM SkillsBuild.
            </p>
            <div style="background:rgba(255,255,255,0.04); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); padding:12px; margin-bottom:16px; text-align:left; font-size:12px; font-family:monospace;">
              <div><strong>Certificate ID:</strong> BHIBMAC03035</div>
              <div><strong>Training Period:</strong> 22 June 2026 – 31 July 2026</div>
              <div><strong>Partner Bodies:</strong> AICTE &amp; CSRBOX / BharatCares</div>
            </div>
          </div>
        `}
      </div>

      <!-- Verification Audit Notice -->
      <div style="background:rgba(59,130,246,0.06); border:1px solid rgba(59,130,246,0.25); border-left:3px solid #3b82f6; border-radius:var(--radius-sm); padding:12px 14px; margin-bottom:18px; font-size:12px; line-height:1.6; color:var(--text-secondary);">
        <strong style="color:var(--text-primary); display:block; margin-bottom:3px;"><i class="fas fa-info-circle" style="color:#60a5fa;"></i> Credential Reconciliation Record</strong>
        Both documents represent the joint industry internship program. IBM SkillsBuild completion date is recorded as <strong>28 June 2026</strong> (Plan ID: PLAN-0E0A390A619F); BharatCares training period is recorded as <strong>22 June 2026 – 31 July 2026</strong> (Certificate ID: BHIBMAC03035).
      </div>
    `;
  } else if (cert.fileUrl && !cert.isPdf) {
    stageHtml = `
      <div style="background:#050507; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); overflow:hidden; display:flex; align-items:center; justify-content:center; margin-bottom:18px; position:relative;">
        <img src="${cert.fileUrl}" alt="${escapeHtml(cert.title)}" style="max-width:100%; height:auto; max-height:480px; object-fit:contain; display:block;" loading="lazy">
      </div>
    `;
  } else {
    // Verified record blueprint
    stageHtml = `
      <div style="background:radial-gradient(circle at 50% 50%, rgba(96,165,250,0.08) 0%, #050507 80%); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); padding:36px 24px; text-align:center; margin-bottom:18px;">
        <div style="width:60px; height:60px; border-radius:50%; background:rgba(255,255,255,0.05); border:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:center; margin:0 auto 16px; font-size:24px; color:#10b981;">
          <i class="fas fa-check-double"></i>
        </div>
        <h4 style="font-size:17px; font-weight:700; color:var(--text-primary); margin-bottom:6px;">${escapeHtml(cert.title)}</h4>
        <div style="font-size:13px; color:var(--text-muted); margin-bottom:16px;">${escapeHtml(cert.issuer)}</div>
        <div style="display:inline-flex; align-items:center; gap:8px; padding:6px 14px; background:rgba(255,255,255,0.04); border:1px solid var(--border-subtle); border-radius:var(--radius-pill); font-family:monospace; font-size:12px; color:var(--text-secondary);">
          <i class="fas fa-fingerprint" style="color:#10b981;"></i> Credential ID: ${escapeHtml(cert.credentialId || cert.courseCode || 'Verified')}
        </div>
      </div>
    `;
  }

  modalBody.innerHTML = `
    <!-- Modal Header -->
    <div style="margin-bottom:18px;">
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
        <span class="cert-category-badge"><i class="${cert.categoryIcon}"></i> ${escapeHtml(cert.categoryLabel)}</span>
        <span style="font-size:11px; color:#10b981; font-weight:600; display:inline-flex; align-items:center; gap:4px;">
          <i class="fas fa-check-circle"></i> Authenticated Credential
        </span>
      </div>
      <h3 style="font-size:20px; font-weight:700; color:var(--text-primary); margin:0 0 6px 0; font-family:var(--font-heading);">
        ${escapeHtml(cert.title)}
      </h3>
      <div style="font-size:13px; color:var(--text-muted);">
        Issued by <strong style="color:var(--text-secondary);">${escapeHtml(cert.issuer)}</strong>
      </div>
    </div>

    <!-- Stage Content -->
    ${stageHtml}

    <!-- Metadata Details Table -->
    <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); padding:16px; margin-bottom:20px; display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; font-size:12.5px;">
      <div>
        <span style="display:block; font-size:11px; text-transform:uppercase; color:var(--text-muted); margin-bottom:2px;">Issuing Organization</span>
        <strong style="color:var(--text-primary);">${escapeHtml(cert.issuer)}</strong>
      </div>
      <div>
        <span style="display:block; font-size:11px; text-transform:uppercase; color:var(--text-muted); margin-bottom:2px;">Date / Duration</span>
        <strong style="color:var(--text-primary);">${escapeHtml(cert.dateOrDuration)}</strong>
      </div>
      <div>
        <span style="display:block; font-size:11px; text-transform:uppercase; color:var(--text-muted); margin-bottom:2px;">Credential Code / ID</span>
        <strong style="color:var(--text-primary); font-family:monospace;">${escapeHtml(cert.credentialId || cert.courseCode || 'N/A')}</strong>
      </div>
      <div>
        <span style="display:block; font-size:11px; text-transform:uppercase; color:var(--text-muted); margin-bottom:2px;">Verification Status</span>
        <strong style="color:#10b981;"><i class="fas fa-shield-alt"></i> Verified Document</strong>
      </div>
    </div>

    <!-- Skills List -->
    <div style="margin-bottom:24px;">
      <div style="font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; color:var(--text-muted); margin-bottom:8px;">Competencies &amp; Skills Covered</div>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${cert.skills.map(s => `<span class="tech-pill">${escapeHtml(s)}</span>`).join("")}
      </div>
    </div>

    <!-- Action Buttons -->
    <div style="display:flex; gap:12px; justify-content:flex-end; flex-wrap:wrap;">
      ${cert.verificationUrl ? `
        <a href="${cert.verificationUrl}" target="_blank" rel="noopener noreferrer" class="btn-cert-secondary" style="text-decoration:none;">
          <i class="fas fa-external-link-alt"></i> Verify on Official Portal
        </a>
      ` : ''}
      ${cert.fileUrl ? `
        <a href="${cert.fileUrl}" target="_blank" rel="noopener noreferrer" class="btn-cert-secondary" style="text-decoration:none;">
          <i class="fas fa-search-plus"></i> Open Full Document
        </a>
        <a href="${cert.fileUrl}" download class="btn-cert-primary" style="text-decoration:none;">
          <i class="fas fa-download"></i> Download File
        </a>
      ` : ''}
      <button class="btn-unfold-pill-trans" onclick="closeModal('certificateModal')" style="padding:10px 22px; font-size:13px;">
        Close
      </button>
    </div>
  `;
}

function openCertificateModal(certId) {
  const cert = certificatesData.find(c => c.id === certId);
  if (!cert) return;

  window.currentViewingCert = cert;
  window.currentDualDocIndex = 1;

  renderCertModalContent(cert, 1);
  openModal("certificateModal");
}

function switchDualDoc(docNum) {
  const cert = window.currentViewingCert;
  if (!cert) return;
  window.currentDualDocIndex = docNum;
  renderCertModalContent(cert, docNum);
}

window.openCertificateModal = openCertificateModal;
window.switchDualDoc = switchDualDoc;

// Premium 4-Stage Cinematic Entry Animation Controller
function initCinematicEntry() {
  const root = document.documentElement;
  const intro = document.getElementById("cinematicIntro");
  if (!intro) {
    root.classList.remove("intro-pending");
    root.classList.add("intro-done");
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || root.classList.contains("intro-skipped")) {
    intro.classList.add("is-done");
    intro.setAttribute("aria-hidden", "true");
    root.classList.remove("intro-pending");
    root.classList.add("intro-done");
    return;
  }

  // Stage 2: Split "ANIMESH MISHRA" into individual masked character spans
  const nameTitle = document.getElementById("introNameTitle");
  const subtitleEl = document.getElementById("introSubtitleText");
  const charSpans = [];
  const revealTimers = [];

  const CHAR_START_DELAY = 140;
  const CHAR_STAGGER_MS = 85; // True sequential 85ms stagger per letter
  let lastCharDelay = CHAR_START_DELAY;

  if (nameTitle) {
    const words = ["ANIMESH", "MISHRA"];
    let step = 0;

    nameTitle.innerHTML = "";
    words.forEach((word, wordIdx) => {
      const wordSpan = document.createElement("span");
      wordSpan.className = "intro-word";

      word.split("").forEach((ch) => {
        const mask = document.createElement("span");
        mask.className = "intro-char-mask";

        const charEl = document.createElement("span");
        charEl.className = "intro-char";
        charEl.textContent = ch;

        const delay = CHAR_START_DELAY + step * CHAR_STAGGER_MS;
        lastCharDelay = delay;
        step++;

        mask.appendChild(charEl);
        wordSpan.appendChild(mask);
        charSpans.push({ el: charEl, delay });
      });

      nameTitle.appendChild(wordSpan);

      // Natural pause beat between "ANIMESH" and "MISHRA"
      if (wordIdx === 0) {
        step += 1;
      }
    });

    // Force initial layout paint (translateY(110%), opacity: 0, blur(6px)) before starting sequential rise
    void nameTitle.offsetHeight;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        charSpans.forEach(({ el, delay }) => {
          const t = setTimeout(() => {
            el.classList.add("is-revealed");
          }, delay);
          revealTimers.push(t);
        });

        // Reveal subtitle separately ONLY after the final letter ('A') finishes rising
        if (subtitleEl) {
          const subtitleDelay = lastCharDelay + 540;
          const st = setTimeout(() => {
            subtitleEl.classList.add("is-revealed");
          }, subtitleDelay);
          revealTimers.push(st);
        }
      });
    });
  }

  const percentEl = document.getElementById("introPercentCounter");
  const fillEl = document.getElementById("introProgressFill");
  const statusEl = document.getElementById("introStatusText");
  const skipBtn = document.getElementById("introSkipBtn");

  // Track real page & asset readiness while respecting full sequential letter reveal
  let readinessTarget = 38;
  let isWindowLoaded = document.readyState === "complete";
  let isExited = false;
  let rafId = null;

  const startTime = performance.now();
  const minChoreographyMs = lastCharDelay + 1150; // Complete name + subtitle cleanly visible before exit
  const maxSafetyMs = 3400;

  function updateReadiness(val) {
    if (val > readinessTarget) readinessTarget = val;
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateReadiness(65)).catch(() => updateReadiness(65));
  } else {
    updateReadiness(65);
  }

  const heroImg = document.querySelector(".hero-portrait-img");
  if (heroImg) {
    if (heroImg.complete) {
      updateReadiness(88);
    } else {
      heroImg.addEventListener("load", () => updateReadiness(88), { once: true });
      heroImg.addEventListener("error", () => updateReadiness(88), { once: true });
      setTimeout(() => updateReadiness(88), 1400);
    }
  } else {
    updateReadiness(88);
  }

  if (isWindowLoaded) {
    updateReadiness(100);
  } else {
    window.addEventListener("load", () => {
      isWindowLoaded = true;
      updateReadiness(100);
    }, { once: true });
  }

  const safetyTimer = setTimeout(() => {
    isWindowLoaded = true;
    updateReadiness(100);
  }, maxSafetyMs);

  let currentPercent = 0;

  function updateStatusText(pct) {
    if (!statusEl) return;
    if (pct >= 100) {
      statusEl.textContent = "EXPERIENCE READY";
      statusEl.style.color = "#ffffff";
    } else if (pct >= 88) {
      statusEl.textContent = "CALIBRATING MOTION";
    } else if (pct >= 48) {
      statusEl.textContent = "LOADING INTERFACE";
    } else {
      statusEl.textContent = "INITIALIZING EXPERIENCE";
    }
  }

  function handleIntroEscape(e) {
    if (e.key === "Escape" && !isExited) {
      triggerStage4Exit(true);
    }
  }
  window.addEventListener("keydown", handleIntroEscape);

  function triggerStage4Exit(immediate = false) {
    if (isExited) return;
    isExited = true;
    clearTimeout(safetyTimer);
    revealTimers.forEach(t => clearTimeout(t));
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("keydown", handleIntroEscape);

    if (immediate) {
      charSpans.forEach(({ el }) => el.classList.add("is-revealed"));
      if (subtitleEl) subtitleEl.classList.add("is-revealed");
    }

    if (percentEl) percentEl.textContent = "100%";
    if (fillEl) fillEl.style.width = "100%";
    updateStatusText(100);

    const beatDelay = immediate ? 0 : 160;
    setTimeout(() => {
      // Begin continuous handoff to Hero while lifting clip-path curtain
      root.classList.add("intro-revealing");
      intro.classList.add("is-exiting");

      // Restore scrolling and clean up intro node right as curtain clears
      setTimeout(() => {
        root.classList.add("intro-done");
        root.classList.remove("intro-pending");
        intro.classList.add("is-done");
        intro.setAttribute("aria-hidden", "true");
      }, 860);
    }, beatDelay);
  }

  function tickProgress(now) {
    if (isExited) return;

    const elapsed = now - startTime;
    const minGateProgress = Math.min((elapsed / minChoreographyMs) * 100, 100);

    const target = isWindowLoaded && elapsed >= minChoreographyMs
      ? 100
      : Math.min(readinessTarget, Math.max(minGateProgress, 10));

    currentPercent += (target - currentPercent) * 0.14;
    if (target === 100 && currentPercent > 99.2) {
      currentPercent = 100;
    }

    const displayPct = Math.min(100, Math.round(currentPercent));
    if (percentEl) percentEl.textContent = `${String(displayPct).padStart(2, "0")}%`;
    if (fillEl) fillEl.style.width = `${currentPercent.toFixed(2)}%`;
    updateStatusText(displayPct);

    if (displayPct >= 100 && elapsed >= minChoreographyMs) {
      triggerStage4Exit(false);
      return;
    }

    rafId = requestAnimationFrame(tickProgress);
  }

  rafId = requestAnimationFrame(tickProgress);

  // Accessible Skip via Button
  if (skipBtn) {
    skipBtn.addEventListener("click", () => triggerStage4Exit(true));
  }

  // Prevent intro trap when browser restores page from bfcache
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && !isExited) {
      triggerStage4Exit(true);
    }
  });
}

// Scroll-Triggered Reveal Animations (Individual Elements Only — Never Hiding Whole Sections)
function initScrollAnimations() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const revealSelectors = [
    ".section-header-wrap",
    ".project-card-elem",
    ".about-photo-wrap",
    ".about-bio-col",
    ".timeline-item",
    ".recommendation-showcase-box",
    ".service-card",
    ".skill-meter-item",
    ".contact-card-box",
    ".contact-form-card"
  ];

  const targets = Array.from(document.querySelectorAll(revealSelectors.join(", ")));
  if (targets.length === 0) return;

  // Assign subtle stagger within sibling grids/lists
  const parentCounter = new WeakMap();
  function markVisible(el) {
    el.classList.add("is-visible");
    const delayMs = parseInt(el.style.getPropertyValue("--anim-delay"), 10) || 0;
    setTimeout(() => {
      el.classList.add("anim-settled");
    }, 620 + delayMs);
  }

  targets.forEach(el => {
    el.classList.add("anim-reveal");
    const parent = el.parentElement;
    if (parent) {
      const count = parentCounter.get(parent) || 0;
      parentCounter.set(parent, count + 1);
      el.style.setProperty("--anim-delay", `${Math.min(count, 4) * 65}ms`);
    }

    // Immediately reveal anything already in or above current viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add("is-visible", "anim-settled");
    }
  });

  document.documentElement.classList.add("js-motion-ready");

  if (!("IntersectionObserver" in window)) {
    targets.forEach(el => el.classList.add("is-visible", "anim-settled"));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        markVisible(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.03,
    rootMargin: "0px 0px 40px 0px"
  });

  targets.forEach(el => {
    if (!el.classList.contains("is-visible")) {
      observer.observe(el);
    }
  });

  // Safety: Immediately reveal target section elements on anchor navigation
  function revealSectionByHash(hash) {
    if (!hash || !hash.startsWith("#")) return;
    const sec = document.querySelector(hash);
    if (!sec) return;
    sec.querySelectorAll(".anim-reveal").forEach(el => {
      el.classList.add("is-visible", "anim-settled");
      observer.unobserve(el);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", () => {
      revealSectionByHash(link.getAttribute("href"));
    });
  });

  window.addEventListener("hashchange", () => {
    revealSectionByHash(window.location.hash);
  });
}

// Smooth Count-Up Animation for About Section Statistics
function initStatCounters() {
  const statsRow = document.querySelector(".about-stats-row");
  if (!statsRow) return;

  const statNumbers = Array.from(statsRow.querySelectorAll(".stat-number"));
  if (statNumbers.length === 0) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) return;

  let animated = false;

  function runCountUp() {
    if (animated) return;
    animated = true;

    statNumbers.forEach(el => {
      const raw = el.textContent.trim();
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;

      const target = parseInt(match[1], 10);
      const suffix = match[2] || "";
      const duration = 850;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = raw;
        }
      }

      requestAnimationFrame(tick);
    });
  }

  const statObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        runCountUp();
        obs.disconnect();
      }
    });
  }, { threshold: 0.25 });

  statObserver.observe(statsRow);
}

// Subtle GPU Parallax on Hero Portrait Background While Hero Is In View
function initHeroParallax() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const heroBg = document.querySelector(".hero-bg-media");
  const heroSection = document.getElementById("hero");
  if (!heroBg || !heroSection) return;

  let ticking = false;

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const heroHeight = heroSection.offsetHeight;
        if (scrollY <= heroHeight) {
          const shift = Math.round(scrollY * 0.14);
          heroBg.style.transform = `translate3d(0, ${shift}px, 0)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// Global Listener for Certificates Initialization, Cinematic Entry & Portfolio Animations
document.addEventListener("DOMContentLoaded", () => {
  initCinematicEntry();
  initCertificates();
  initScrollAnimations();
  initStatCounters();
  initHeroParallax();
});
