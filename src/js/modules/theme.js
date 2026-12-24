/**
 * Theme Toggle Module
 * Light / Dark mode toggle with session persistence
 */

export function initThemeToggle() {
  const btn = document.getElementById("themeToggle");
  const icon = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");
  const html = document.documentElement;

  // Always start in light mode by default
  localStorage.removeItem("portfolio-theme");
  html.setAttribute("data-theme", "light");
  updateThemeIcon("light");

  btn?.addEventListener("click", (event) => {
    const current = html.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";

    const applyTheme = () => {
      html.setAttribute("data-theme", next);
      updateThemeIcon(next);
    };

    if (icon) {
      icon.classList.remove("theme-icon-spin");
      void icon.offsetWidth;
      icon.classList.add("theme-icon-spin");
    }

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.startViewTransition || prefersReducedMotion) {
      applyTheme();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    html.classList.add("theme-transitioning");
    const transition = document.startViewTransition(() => {
      applyTheme();
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 550,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Theme state is already applied
      });

    transition.finished.finally(() => {
      html.classList.remove("theme-transitioning");
    });
  });

  function updateThemeIcon(theme) {
    if (!icon) return;
    icon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
    if (label) {
      label.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    }
    btn?.setAttribute("title", theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode");
  }
}
