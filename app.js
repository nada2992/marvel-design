let isCollapsed = false;

// Set active navigation item based on current page
function setActiveNavigation() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const currentPage = currentPath.replace(".html", "");

  // Remove active classes from all nav items
  document
    .querySelectorAll("#sidebarNav a, #sidebarNav button")
    .forEach((item) => {
      item.classList.remove("bg-blue-600", "bg-blue-500");
    });

  // Add active class to current page
  const navLinks = {
    index: "index.html",
    dashboard: "index.html",
    lines: "lines.html",
    mag: "mag.html",
    resellers: "resellers.html",
    logs: "logs.html",
    tools: "tools.html",
  };

  const activeLink = navLinks[currentPage];
  if (activeLink) {
    const activeElement = document.querySelector(
      `#sidebarNav a[href="${activeLink}"]`
    );
    if (activeElement) {
      activeElement.classList.add("bg-blue-600");
    }
  }
}

function initUI() {
  // Initialize lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Set active navigation
  setActiveNavigation();

  // Sidebar toggle
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  const openBtn = document.getElementById("openSidebarBtn");
  const closeBtn = document.getElementById("closeSidebarBtn");

  function toggleMenu(id) {
    const menu = document.getElementById(id);
    const icon = document.getElementById(id + "Icon");

    // close all menus
    document.querySelectorAll(".dropdown").forEach((m) => {
      if (m.id !== id) m.classList.remove("open", "opacity-100");
      if (m.id !== id) m.classList.add("opacity-0");
    });

    // reset all chevrons
    document
      .querySelectorAll('[id$="Icon"]')
      .forEach((ic) => ic.classList.remove("rotate-180"));

    // toggle current one
    const isOpen = menu.classList.contains("open");

    if (!isOpen) {
      menu.classList.add("open", "opacity-100");
      menu.classList.remove("opacity-0");
      icon.classList.add("rotate-180");
    } else {
      menu.classList.remove("open", "opacity-100");
      menu.classList.add("opacity-0");
    }

    lucide.createIcons();
  }

  function toggleDesktopSidebar() {
    sidebar.classList.toggle("collapsed");
  }

  function updateChevronVisibility() {
    document
      .querySelectorAll('i[data-lucide="chevron-down"]')
      .forEach((icon) => {
        icon.style.display = isCollapsed ? "none" : "inline-block";
      });
  }

  function openSidebar() {
    // mobile mode
    if (window.innerWidth < 1024) {
      sidebar.classList.remove("-translate-x-full");
      overlay.classList.remove("hidden");
    }

    // desktop collapse mode
    else {
      sidebar.classList.toggle("collapsed");
      isCollapsed = sidebar.classList.contains("collapsed");

      updateChevronVisibility();
    }
  }

  function closeSidebar() {
    sidebar.classList.add("-translate-x-full");
    overlay.classList.add("hidden");
  }

  if (openBtn) openBtn.addEventListener("click", openSidebar);
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);
  if (overlay) overlay.addEventListener("click", closeSidebar);

  // Bind sidebar dropdowns (open on click)
  document.querySelectorAll("[data-menu-target]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (isCollapsed) return; // <-- flag check

      e.stopPropagation();
      const id = btn.getAttribute("data-menu-target");
      if (id) toggleMenu(id);
    });
  });

  // Header controls: Apps, Settings, Dark mode, Fullscreen
  const btnApps = document.getElementById("btnApps");
  const btnSettings = document.getElementById("btnSettings");
  const btnDark = document.getElementById("btnDark");
  const btnFull = document.getElementById("btnFull");
  const appsPanel = document.getElementById("appsPanel");
  const settingsPanel = document.getElementById("settingsPanel");

  const closePanels = () => {
    if (appsPanel) appsPanel.classList.add("hidden");
    if (settingsPanel) settingsPanel.classList.add("hidden");
    if (btnApps) btnApps.setAttribute("aria-expanded", "false");
    if (btnSettings) btnSettings.setAttribute("aria-expanded", "false");
  };

  const togglePanel = (panel, button) => {
    if (!panel || !button) return;
    const isHidden = panel.classList.contains("hidden");
    closePanels();
    if (isHidden) {
      panel.classList.remove("hidden");
      button.setAttribute("aria-expanded", "true");
    } else {
      panel.classList.add("hidden");
      button.setAttribute("aria-expanded", "false");
    }
    lucide.createIcons();
  };

  if (btnApps) {
    btnApps.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePanel(appsPanel, btnApps);
    });
  }

  if (btnSettings) {
    btnSettings.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePanel(settingsPanel, btnSettings);
    });
  }

  document.addEventListener("click", (e) => {
    if (
      appsPanel &&
      !appsPanel.contains(e.target) &&
      e.target !== btnApps &&
      settingsPanel &&
      !settingsPanel.contains(e.target) &&
      e.target !== btnSettings
    ) {
      closePanels();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePanels();
  });

  const setDarkIcon = (icon) => {
    btnDark.innerHTML = `<i data-lucide="${icon}"></i>`;
    lucide.createIcons();
  };

  // Dark mode
  const applyTheme = (theme) => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      setDarkIcon("sun");
    } else {
      document.documentElement.classList.remove("dark");
      setDarkIcon("moon");
    }

    // Redraw map when theme changes
    if (typeof redrawMap === "function") {
      setTimeout(redrawMap, 100);
    }
  };

  const stored = localStorage.getItem("theme");
  if (stored) applyTheme(stored);
  else {
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  if (btnDark) {
    btnDark.addEventListener("click", () => {
      const isDark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
      applyTheme(isDark ? "dark" : "light");
    });
  }

  // Fullscreen toggle
  const fsIcon = btnFull && btnFull.querySelector("i");
  const updateFsIcon = () => {
    if (document.fullscreenElement) {
      fsIcon && fsIcon.setAttribute("data-lucide", "minimize-2");
    } else {
      fsIcon && fsIcon.setAttribute("data-lucide", "maximize");
    }
    lucide.createIcons();
  };

  if (btnFull) {
    btnFull.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch (err) {
        console.warn(err);
      }
      updateFsIcon();
    });
  }

  document.addEventListener("fullscreenchange", updateFsIcon);

  const notifToggle = document.getElementById("notifToggle");
  const densityToggle = document.getElementById("densityToggle");
  if (notifToggle) {
    notifToggle.checked = localStorage.getItem("notif") === "1";
    notifToggle.addEventListener("change", () => {
      localStorage.setItem("notif", notifToggle.checked ? "1" : "0");
    });
  }
  if (densityToggle) {
    densityToggle.checked = localStorage.getItem("density") === "1";
    densityToggle.addEventListener("change", () => {
      localStorage.setItem("density", densityToggle.checked ? "1" : "0");
    });
  }

  updateChevronVisibility();
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  initUI();
});
