(() => {
    "use strict";

    const $ = (selector, parent = document) => parent.querySelector(selector);
    const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    /* ======================================================================
       1. CINEMA SHUTTER PRELOADER (Fast & Crisp)
       ====================================================================== */
    const preloader = $("#preloader");
    const preloaderCounter = $("#preloader-counter");
    const preloaderBar = $("#preloader-bar-fill");

    if (preloader) {
        let progress = 0;
        const duration = prefersReducedMotion ? 120 : 950;
        const start = performance.now();

        const stepPreloader = (now) => {
            const elapsed = now - start;
            progress = Math.min(100, Math.round((elapsed / duration) * 100));
            if (preloaderCounter) preloaderCounter.textContent = `${String(progress).padStart(2, "0")}%`;
            if (preloaderBar) preloaderBar.style.width = `${progress}%`;

            if (progress < 100) {
                requestAnimationFrame(stepPreloader);
            } else {
                setTimeout(() => preloader.classList.add("hidden"), 140);
            }
        };

        if (document.readyState === "complete") {
            requestAnimationFrame(stepPreloader);
        } else {
            window.addEventListener("load", () => requestAnimationFrame(stepPreloader), { once: true });
            setTimeout(() => preloader.classList.add("hidden"), 2200);
        }
    }

    /* ======================================================================
       2. THEME SWITCHER
       ====================================================================== */
    const themeToggle = $("#theme-toggle");
    const themeMeta = $('meta[name="theme-color"]');
    const savedTheme = localStorage.getItem("theme");

    const setTheme = (theme) => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
        themeToggle?.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
        if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#060608" : "#f5f1e8");
    };

    setTheme(savedTheme || "dark");
    themeToggle?.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        setTheme(next);
        showToast(`Switched to ${next} theme`);
    });

    /* ======================================================================
       3. LIVE IST CLOCK (KERALA, INDIA)
       ====================================================================== */
    const istClock = $("#ist-clock");
    const updateClock = () => {
        if (!istClock) return;
        try {
            const formatted = new Intl.DateTimeFormat("en-IN", {
                timeZone: "Asia/Kolkata",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }).format(new Date());
            istClock.textContent = `${formatted} IST`;
        } catch {
            istClock.textContent = "IST";
        }
    };
    updateClock();
    setInterval(updateClock, 1000);

    /* ======================================================================
       4. TOAST NOTIFICATIONS & COPY EMAIL
       ====================================================================== */
    const toastBanner = $("#toast-banner");
    const toastText = $("#toast-text");
    let toastTimer;

    function showToast(message) {
        if (!toastBanner || !toastText) return;
        toastText.textContent = message;
        toastBanner.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastBanner.classList.remove("show"), 3200);
    }

    const copyEmail = async () => {
        const email = "ajmalnt4@gmail.com";
        try {
            await navigator.clipboard.writeText(email);
            showToast("Email copied: ajmalnt4@gmail.com");
        } catch {
            showToast("Email: ajmalnt4@gmail.com");
        }
    };

    $("#hero-copy-email")?.addEventListener("click", copyEmail);
    $("#connect-copy-email")?.addEventListener("click", copyEmail);

    /* ======================================================================
       5. NAVIGATION, MOBILE DRAWER & SCROLL PROGRESS
       ====================================================================== */
    const navbar = $("#navbar");
    const menuButton = $("#menu-icon");
    const navList = $("#nav-list");
    const navLinks = $$("#nav-list a");
    const chapterPips = $$(".chapter-pip");
    const scrollProgressBar = $("#scroll-progress-bar");
    const sections = $$("main section[id]");

    const setMenuState = (open) => {
        navList?.classList.toggle("active", open);
        menuButton?.classList.toggle("active", open);
        menuButton?.setAttribute("aria-expanded", String(open));
        document.body.classList.toggle("menu-open", open);
    };

    menuButton?.addEventListener("click", () => setMenuState(!navList?.classList.contains("active")));
    navLinks.forEach((link) => link.addEventListener("click", () => setMenuState(false)));

    document.addEventListener("click", (event) => {
        if (navList?.classList.contains("active") && !navbar?.contains(event.target)) {
            setMenuState(false);
        }
    });

    const updateScrollState = () => {
        const scrollTop = window.scrollY;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(100, (scrollTop / maxScroll) * 100);
        if (scrollProgressBar) scrollProgressBar.style.width = `${pct}%`;

        navbar?.classList.toggle("scrolled", scrollTop > 40);

        let activeId = "home";
        const triggerOffset = window.innerHeight * 0.36;
        sections.forEach((sec) => {
            if (scrollTop >= sec.offsetTop - triggerOffset) activeId = sec.id;
        });

        navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
        });
        chapterPips.forEach((pip) => {
            pip.classList.toggle("active", pip.dataset.section === activeId);
        });
    };

    let scrollTicking = false;
    window.addEventListener("scroll", () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
            updateScrollState();
            scrollTicking = false;
        });
    }, { passive: true });
    updateScrollState();

    /* ======================================================================
       6. REVEAL OBSERVER & ANIMATED COUNTERS
       ====================================================================== */
    const revealEls = $$(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealEls.forEach((el) => el.classList.add("visible"));
    } else {
        revealEls.forEach((el) => {
            const delay = Number(el.dataset.delay || 0);
            if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);
        });

        const revealObs = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });

        revealEls.forEach((el) => revealObs.observe(el));
    }

    const counters = $$("[data-count]");
    const animateCounter = (el) => {
        const target = Number(el.dataset.count || 0);
        const duration = target > 500 ? 1500 : 1100;
        const start = performance.now();

        const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.round(target * eased);
            el.textContent = target >= 1000 ? value.toLocaleString("en-IN") : String(value);
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        const counterObs = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.65 });
        counters.forEach((c) => counterObs.observe(c));
    } else {
        counters.forEach((c) => {
            const val = Number(c.dataset.count || 0);
            c.textContent = val >= 1000 ? val.toLocaleString("en-IN") : String(val);
        });
    }

    /* ======================================================================
       7. AMBIENT SPOTLIGHT, CARD GLOW, 3D TILT & MAGNETIC CURSOR
       ====================================================================== */
    if (!prefersReducedMotion && isFinePointer) {
        window.addEventListener("pointermove", (e) => {
            document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
            document.documentElement.style.setProperty("--my", `${e.clientY}px`);
        }, { passive: true });

        $$(".spotlight-card").forEach((card) => {
            card.addEventListener("pointermove", (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--card-x", `${e.clientX - rect.left}px`);
                card.style.setProperty("--card-y", `${e.clientY - rect.top}px`);
            });
        });

        const portraitStage = $("#portrait-stage");
        if (portraitStage) {
            portraitStage.addEventListener("mousemove", (e) => {
                const rect = portraitStage.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                portraitStage.style.transform = `perspective(1000px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
            });
            portraitStage.addEventListener("mouseleave", () => {
                portraitStage.style.transform = "perspective(1000px) rotateY(0) rotateX(0)";
            });
        }

        $$(".tilt-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(1200px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
            });
            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        });

        $$(".magnetic").forEach((el) => {
            el.addEventListener("mousemove", (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                el.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
            });
            el.addEventListener("mouseleave", () => {
                el.style.transform = "";
            });
        });

        const dot = $(".cursor-dot");
        const ring = $(".cursor-ring");
        if (dot && ring) {
            let mx = window.innerWidth / 2;
            let my = window.innerHeight / 2;
            let rx = mx;
            let ry = my;

            window.addEventListener("mousemove", (e) => {
                mx = e.clientX;
                my = e.clientY;
                dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
            }, { passive: true });

            const animateCursor = () => {
                rx += (mx - rx) * 0.16;
                ry += (my - ry) * 0.16;
                ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
                requestAnimationFrame(animateCursor);
            };
            animateCursor();

            $$("a, button, input, textarea, .tilt-card").forEach((el) => {
                el.addEventListener("mouseenter", () => ring.classList.add("hovering"));
                el.addEventListener("mouseleave", () => ring.classList.remove("hovering"));
            });
        }
    }

    /* ======================================================================
       8. SKILL & PROJECT FILTERING
       ====================================================================== */
    const skillFilters = $$("#skill-filters .filter-pill");
    const skillCards = $$("#arsenal-grid .arsenal-card");

    skillFilters.forEach((btn) => {
        btn.addEventListener("click", () => {
            const cat = btn.dataset.skillFilter;
            skillFilters.forEach((b) => b.classList.toggle("active", b === btn));
            skillCards.forEach((card) => {
                const cats = (card.dataset.skillCat || "").split(" ");
                const show = cat === "all" || cats.includes(cat);
                card.classList.toggle("is-hidden", !show);
            });
        });
    });

    const projectFilters = $$("#project-filters .filter-pill");
    const featuredProject = $(".featured-project");
    const projectCards = $$("#projects-grid .project-card");
    const projectCounter = $("#project-count-indicator");

    projectFilters.forEach((btn) => {
        btn.addEventListener("click", () => {
            const cat = btn.dataset.projectFilter;
            projectFilters.forEach((b) => b.classList.toggle("active", b === btn));

            let visibleCount = 0;
            const allProjectNodes = featuredProject ? [featuredProject, ...projectCards] : projectCards;
            allProjectNodes.forEach((node) => {
                const show = cat === "all" || node.dataset.category === cat;
                node.classList.toggle("is-hidden", !show);
                if (show) visibleCount++;
            });

            if (projectCounter) {
                projectCounter.textContent = `Showing ${String(visibleCount).padStart(2, "0")} of 07 builds`;
            }
        });
    });

    /* ======================================================================
       9. INTERACTIVE 4-ACT WORKFLOW PROCESS
       ====================================================================== */
    const processSteps = [
        {
            act: "ACT 01 // FOUNDATION",
            icon: "fa-compass-drafting",
            title: "Domain & Data Modeling",
            desc: "Every project begins with real-world utility — structuring diagnostic test catalogs, student portal permissions, or storefront order flows so the logic stays effortless for the end user.",
            checks: [
                "Map core user tasks and edge cases first",
                "Structure clean JSON, Firebase, or MySQL schemas",
                "Keep navigation intuitive across mobile & desktop"
            ]
        },
        {
            act: "ACT 02 // VISUAL CRAFT",
            icon: "fa-wand-magic-sparkles",
            title: "Cinema-Grade Interface",
            desc: "Crafting distinct visual systems with intentional typography, layered surfaces, dual light/dark themes, and hardware-accelerated motion that feels crisp rather than heavy.",
            checks: [
                "Editorial hierarchy with CSS Grid, Clamp & Custom Properties",
                "Accessible contrast in both Obsidian Dark & Paper Light modes",
                "Reduced-motion fallbacks & mobile-first responsiveness"
            ]
        },
        {
            act: "ACT 03 // STATE & LOGIC",
            icon: "fa-code-branch",
            title: "Interactive State & Logic",
            desc: "Engineering dependable client-side and cloud-backed workflows — from 1,417-item search & discount calculators to Firebase Auth, Realtime DB, and LocalStorage persistence.",
            checks: [
                "Instant search, filtering & cart state recalculation",
                "Verified email auth & WhatsApp order routing",
                "Client-side custom rate overrides with reset safeguards"
            ]
        },
        {
            act: "ACT 04 // SHIP & SCALE",
            icon: "fa-rocket",
            title: "Hardening, SEO & Ship",
            desc: "Polishing production details before shipping to Vercel, Netlify, or GitHub Pages — including XSS protection, Google Search indexing, sitemaps, and PWA support.",
            checks: [
                "Google Search Console indexing, meta tags & Analytics",
                "XSS sanitization and Firebase security rules",
                "Fast static asset delivery & continuous Git deployments"
            ]
        }
    ];

    const processTabs = $$(".process-tab");
    const processActBadge = $("#process-act-badge");
    const processIconBox = $("#process-icon-box");
    const processTitle = $("#process-title");
    const processDesc = $("#process-desc");
    const processChecklist = $("#process-checklist");

    processTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const idx = Number(tab.dataset.step || 0);
            const data = processSteps[idx];
            if (!data) return;

            processTabs.forEach((t) => t.classList.toggle("active", t === tab));
            if (processActBadge) processActBadge.textContent = data.act;
            if (processIconBox) processIconBox.innerHTML = `<i class="fa-solid ${data.icon}"></i>`;
            if (processTitle) processTitle.textContent = data.title;
            if (processDesc) processDesc.textContent = data.desc;
            if (processChecklist) {
                processChecklist.innerHTML = data.checks
                    .map((item) => `<li><i class="fa-solid fa-check"></i><span>${item}</span></li>`)
                    .join("");
            }
        });
    });

    /* ======================================================================
       10. CASE STUDY & DEVELOPER DOSSIER MODALS
       ====================================================================== */
    const caseData = {
        "thyrocare": {
            num: "07",
            category: "Healthcare Diagnostics • Billing Engine",
            title: "Thyrocare Quick Test Billing & Amount Calculator",
            img: "assets/project-7.png",
            summary: "A fast, single-page diagnostic billing and quotation workspace covering 1,417 Thyrocare tests & packages across Packages (291), Profiles (87), Single Tests (595), and Outlab Tests (444). Built for rapid counter billing and instant customer quotes.",
            features: [
                "Search across 1,417 tests by name or Thyrocare code",
                "Category tabs: All, Packages, Profiles, Single Tests, Outlab Tests",
                "Live cart with quantity controls, Fixed (₹) & Percentage (%) discounts",
                "Custom unlisted test modal & Manage Rates editor saved to localStorage",
                "One-click Copy Amount button & instant Reset to defaults"
            ],
            tags: ["Healthcare Billing", "1,417 Tests", "HTML5", "CSS3", "JavaScript", "LocalStorage", "Apple-Style UI"],
            live: "https://thyrocare-bill.vercel.app/",
            repo: "https://github.com/ajmal-blit/thyrocare"
        },
        "medical-lab": {
            num: "01",
            category: "Healthcare • Clinical Web Presence",
            title: "Medical Lab Website (Bridge for Better Health)",
            img: "assets/project-1.png",
            summary: "A modern laboratory website built with service catalogs, package pricing pages, patient-focused navigation, doctor listings, appointment scheduling flows, and email automation.",
            features: [
                "Dedicated multi-page architecture (services, packages, price list, doctors, appointments)",
                "Patient-first navigation with clear diagnostic category discovery",
                "Automated email inquiry & appointment submission workflow",
                "Responsive layout tuned for mobile and desktop visitors"
            ],
            tags: ["Healthcare", "Responsive UI", "HTML5", "CSS3", "JavaScript", "Email Automation"],
            live: "https://bridge-for-better-health.netlify.app/",
            repo: "https://github.com/ajmal-blit/bridge-for-better-health"
        },
        "student-portal": {
            num: "02",
            category: "EdTech • Realtime Academic Platform",
            title: "Department Student Portal",
            img: "assets/project-2.png",
            summary: "A full-featured Computer Science department platform unifying student dashboards, curated C-program & study resources, announcements, events, insights, and community forums.",
            features: [
                "Firebase Authentication & Realtime Database synchronization",
                "XSS-hardened security layer & protected student dashboards",
                "PWA manifest & Service Worker support for resilient loading",
                "Google Search indexed with Analytics, robots.txt & XML sitemap"
            ],
            tags: ["Education", "Firebase Auth", "Realtime DB", "XSS Proof", "SEO Indexed", "Google Analytics", "PWA"],
            live: "https://computer-science-main.vercel.app/",
            repo: "https://github.com/ajmal-blit/computer-science-main"
        },
        "portfolio-1": {
            num: "03",
            category: "Portfolio • Motion & Identity",
            title: "Personal Portfolio — I",
            img: "assets/project-3.png",
            summary: "An earlier dark, minimal personal portfolio exploring smooth movement, responsive typographic hierarchy, and clean personal branding.",
            features: [
                "Dark minimal visual system with smooth CSS transitions",
                "Adaptive responsive layouts across screen sizes",
                "Clear project & academic hierarchy hosted on GitHub Pages"
            ],
            tags: ["Portfolio", "Motion Design", "Responsive UI", "HTML5", "CSS3", "JavaScript", "Adaptive Design"],
            live: "https://ajmalkx-bit.github.io/Personal-Portfolio-x/",
            repo: "https://github.com/Ajmalkx-bit/Personal-Portfolio-x"
        },
        "anime-verse": {
            num: "04",
            category: "Entertainment • Discovery Interface",
            title: "Anime Recommendation System",
            img: "assets/project-4.png",
            summary: "A vibrant anime discovery portal designed for exploring titles, genres, ratings, popular characters, and curated recommendations in an engaging layout.",
            features: [
                "Genre and rating-based anime browsing experience",
                "Character showcases and curated recommendation flows",
                "Responsive, media-rich interface deployed on Vercel"
            ],
            tags: ["Entertainment", "Discovery UI", "Responsive UI", "HTML5", "CSS3", "JavaScript", "Adaptive Design"],
            live: "https://anime-verse-home.vercel.app/",
            repo: "https://github.com/ajmal-blit/anime-verse"
        },
        "lorenza": {
            num: "05",
            category: "E-Commerce • Startup Storefront",
            title: "Lorenza Store Website",
            img: "assets/project-5.png",
            summary: "An e-commerce storefront engineered for Lorenza Startup with an online ordering flow, verified-email admin product management, and direct WhatsApp checkout routing.",
            features: [
                "Password-protected login restricted to verified emails",
                "Dynamic product adding & catalog management section",
                "Order Now redirects customers to WhatsApp pre-filled with product info",
                "Responsive storefront built for mobile shoppers"
            ],
            tags: ["E-Commerce", "Startup", "Verified Login", "WhatsApp Order", "HTML5", "CSS3", "JavaScript"],
            live: "https://lorenza-store.vercel.app/",
            repo: "https://github.com/ajmal-blit/lorenza-store"
        },
        "utility-tracker": {
            num: "06",
            category: "Productivity • Personal Assistant",
            title: "Web Based Utility Tracker",
            img: "assets/project-6.png",
            summary: "A structured personal productivity assistant combining todo management, daily expense tracking, upcoming task scheduling, focus timer sessions, and a quick scratchpad.",
            features: [
                "Integrated Todo List & upcoming task scheduler",
                "Daily expense tracker for personal financial awareness",
                "Built-in Focus Time timer & instant Scratchpad notes",
                "Self-improvement tracking inside one lightweight web app"
            ],
            tags: ["Utility", "Expense Tracker", "Todo List", "Focus Timer", "Self Improvement", "JavaScript"],
            live: "https://encore-flex.vercel.app/",
            repo: "https://github.com/ajmal-blit/Daily-Utility"
        }
    };

    const caseModal = $("#case-modal");
    const dossierModal = $("#dossier-modal");

    const openModal = (modal) => {
        if (!modal) return;
        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
    };

    const closeModal = (modal) => {
        if (!modal) return;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
    };

    const openCaseStudy = (id) => {
        const data = caseData[id];
        if (!data || !caseModal) return;
        $("#case-modal-img").src = data.img;
        $("#case-modal-img").alt = `${data.title} preview`;
        $("#case-modal-num").textContent = data.num;
        $("#case-modal-category").textContent = data.category;
        $("#case-modal-title").textContent = data.title;
        $("#case-modal-summary").textContent = data.summary;
        $("#case-modal-features").innerHTML = data.features.map((f) => `<li>${f}</li>`).join("");
        $("#case-modal-tags").innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");
        $("#case-modal-live").href = data.live;
        $("#case-modal-repo").href = data.repo;
        openModal(caseModal);
    };

    $$(".inspect-case-btn").forEach((btn) => {
        btn.addEventListener("click", () => openCaseStudy(btn.dataset.case));
    });

    $("#open-dossier-btn")?.addEventListener("click", () => openModal(dossierModal));
    $("#about-dossier-trigger")?.addEventListener("click", () => openModal(dossierModal));

    $$("[data-close-modal]").forEach((el) => {
        el.addEventListener("click", () => {
            const target = document.getElementById(el.dataset.closeModal);
            closeModal(target);
        });
    });

    /* ======================================================================
       11. COMMAND PALETTE (⌘K / Ctrl+K)
       ====================================================================== */
    const cmdPalette = $("#cmd-palette");
    const cmdInput = $("#cmd-input");
    const cmdResults = $("#cmd-results");

    const commands = [
        { label: "Jump to Home", type: "Section", icon: "fa-house", action: () => location.hash = "#home" },
        { label: "Jump to Developer Dossier (About)", type: "Section", icon: "fa-user", action: () => location.hash = "#about" },
        { label: "Jump to Technical Arsenal", type: "Section", icon: "fa-layer-group", action: () => location.hash = "#skills" },
        { label: "Jump to Projects (07 Releases)", type: "Section", icon: "fa-film", action: () => location.hash = "#projects" },
        { label: "Jump to Telemetry & Benchmarks", type: "Section", icon: "fa-chart-simple", action: () => location.hash = "#benchmarks" },
        { label: "Jump to Experience & Education", type: "Section", icon: "fa-graduation-cap", action: () => location.hash = "#experience" },
        { label: "Jump to Connect / Contact Form", type: "Section", icon: "fa-paper-plane", action: () => location.hash = "#connect" },
        { label: "Inspect Thyrocare Billing Case Study", type: "Project 07", icon: "fa-calculator", action: () => openCaseStudy("thyrocare") },
        { label: "Launch Thyrocare Quick Test Billing App", type: "Live Site", icon: "fa-arrow-up-right-from-square", action: () => window.open("https://thyrocare-bill.vercel.app/", "_blank", "noreferrer") },
        { label: "Inspect Department Student Portal", type: "Project 02", icon: "fa-graduation-cap", action: () => openCaseStudy("student-portal") },
        { label: "Inspect Medical Lab Website", type: "Project 01", icon: "fa-heart-pulse", action: () => openCaseStudy("medical-lab") },
        { label: "Inspect Lorenza Store Website", type: "Project 05", icon: "fa-bag-shopping", action: () => openCaseStudy("lorenza") },
        { label: "Open Developer Spec Sheet", type: "Modal", icon: "fa-id-card", action: () => openModal(dossierModal) },
        { label: "Toggle Dark / Light Theme", type: "Action", icon: "fa-circle-half-stroke", action: () => themeToggle?.click() },
        { label: "Copy Email (ajmalnt4@gmail.com)", type: "Action", icon: "fa-copy", action: copyEmail }
    ];

    let selectedCmdIdx = 0;
    let filteredCmds = [...commands];

    const renderCommands = (query = "") => {
        if (!cmdResults) return;
        const q = query.trim().toLowerCase();
        filteredCmds = commands.filter((c) => c.label.toLowerCase().includes(q) || c.type.toLowerCase().includes(q));
        selectedCmdIdx = 0;

        if (!filteredCmds.length) {
            cmdResults.innerHTML = `<li class="cmd-item"><span class="cmd-item-left"><i class="fa-regular fa-circle-question"></i> No matching commands</span></li>`;
            return;
        }

        cmdResults.innerHTML = filteredCmds.map((c, idx) => `
            <li class="cmd-item ${idx === 0 ? "selected" : ""}" data-cmd-idx="${idx}">
                <span class="cmd-item-left"><i class="fa-solid ${c.icon}"></i><span>${c.label}</span></span>
                <span class="cmd-item-type">${c.type}</span>
            </li>
        `).join("");

        $$(".cmd-item", cmdResults).forEach((item) => {
            item.addEventListener("click", () => {
                const idx = Number(item.dataset.cmdIdx);
                executeCommand(idx);
            });
        });
    };

    const executeCommand = (idx) => {
        const cmd = filteredCmds[idx];
        if (!cmd) return;
        closeCmdPalette();
        cmd.action();
    };

    const openCmdPalette = () => {
        if (!cmdPalette) return;
        cmdPalette.classList.add("open");
        cmdPalette.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        renderCommands("");
        if (cmdInput) {
            cmdInput.value = "";
            setTimeout(() => cmdInput.focus(), 40);
        }
    };

    const closeCmdPalette = () => {
        if (!cmdPalette) return;
        cmdPalette.classList.remove("open");
        cmdPalette.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
    };

    $("#cmd-trigger")?.addEventListener("click", openCmdPalette);
    $("#cmd-backdrop")?.addEventListener("click", closeCmdPalette);

    cmdInput?.addEventListener("input", (e) => renderCommands(e.target.value));
    cmdInput?.addEventListener("keydown", (e) => {
        if (!filteredCmds.length) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            selectedCmdIdx = (selectedCmdIdx + 1) % filteredCmds.length;
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            selectedCmdIdx = (selectedCmdIdx - 1 + filteredCmds.length) % filteredCmds.length;
        } else if (e.key === "Enter") {
            e.preventDefault();
            executeCommand(selectedCmdIdx);
            return;
        } else {
            return;
        }
        $$(".cmd-item", cmdResults).forEach((el, i) => el.classList.toggle("selected", i === selectedCmdIdx));
        $$(".cmd-item", cmdResults)[selectedCmdIdx]?.scrollIntoView({ block: "nearest" });
    });

    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            cmdPalette?.classList.contains("open") ? closeCmdPalette() : openCmdPalette();
        } else if (e.key === "Escape") {
            setMenuState(false);
            closeCmdPalette();
            closeModal(caseModal);
            closeModal(dossierModal);
        }
    });

    /* ======================================================================
       12. CONTACT FORM INTENT CHIPS & FORMSPREE SUBMISSION
       ====================================================================== */
    const intentChips = $$("#intent-chips .intent-chip");
    const contactMessage = $("#contact-message");

    intentChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            intentChips.forEach((c) => c.classList.toggle("active", c === chip));
            const intent = chip.dataset.intent;
            if (contactMessage && !contactMessage.value.trim()) {
                contactMessage.value = `Hi Ajmal, I'd like to discuss a ${intent} project...`;
                contactMessage.focus();
            }
        });
    });

    const form = $("#contact-form");
    form?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const formStatus = $(".form-status", form);
        const submitBtn = $('button[type="submit"]', form);
        if (submitBtn) submitBtn.disabled = true;
        if (formStatus) formStatus.textContent = "Dispatching message...";

        try {
            const response = await fetch(form.action, {
                method: form.method,
                body: new FormData(form),
                headers: { "Accept": "application/json" }
            });

            if (response.ok) {
                if (formStatus) formStatus.textContent = "Thank you! Your message has been sent.";
                showToast("Message delivered to Ajmal!");
                form.reset();
                intentChips.forEach((c) => c.classList.remove("active"));
            } else {
                if (formStatus) formStatus.textContent = "Oops! There was a problem submitting your form.";
            }
        } catch {
            if (formStatus) formStatus.textContent = "Oops! There was a network error.";
        } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (formStatus) setTimeout(() => { formStatus.textContent = ""; }, 5500);
        }
    });

    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    /* ======================================================================
       13. AMBIENT GOLDEN STARFIELD CANVAS
       ====================================================================== */
    const canvas = $("#scene-canvas");
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext("2d", { alpha: true });
        let width = 0;
        let height = 0;
        let particles = [];
        let pointerX = 0;
        let pointerY = 0;
        let scrollY = window.scrollY;
        let resizeTimeout;

        const resizeCanvas = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * ratio);
            canvas.height = Math.floor(height * ratio);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

            const count = Math.min(78, Math.floor((width * height) / 22000));
            particles = Array.from({ length: count }, (_, idx) => ({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.35 + 0.3,
                speed: Math.random() * 0.16 + 0.04,
                alpha: Math.random() * 0.45 + 0.12,
                gold: idx % 3 === 0
            }));
        };

        window.addEventListener("scroll", () => { scrollY = window.scrollY; }, { passive: true });
        window.addEventListener("pointermove", (e) => { pointerX = e.clientX; pointerY = e.clientY; }, { passive: true });

        const renderCanvas = () => {
            ctx.clearRect(0, 0, width, height);
            const isLight = document.documentElement.getAttribute("data-theme") === "light";
            const isMobile = width < 768;
            const px = isMobile ? 0 : (pointerX / width - 0.5) * 24;
            const py = isMobile ? 0 : (pointerY / height - 0.5) * 24;

            particles.forEach((p) => {
                p.y += isLight ? p.speed : -p.speed;
                if (p.y < -6) { p.y = height + 6; p.x = Math.random() * width; }
                if (p.y > height + 6) { p.y = -6; p.x = Math.random() * width; }

                const ox = px * p.radius * 0.55;
                const oy = (py + (isMobile ? 0 : scrollY * 0.04)) * p.radius * 0.55;
                const rgb = isLight
                    ? (p.gold ? "179, 115, 24" : "120, 113, 102")
                    : (p.gold ? "232, 184, 109" : "244, 241, 234");

                ctx.beginPath();
                ctx.arc(p.x + ox, p.y + oy, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
                ctx.fill();
            });

            requestAnimationFrame(renderCanvas);
        };

        resizeCanvas();
        renderCanvas();
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(resizeCanvas, 150);
        });
    }
})();
