function setupMenu() {
  const menuButton = document.querySelector("[data-menu-toggle]");
  const navigation = document.querySelector("[data-nav]");

  if (!menuButton || !navigation) {
    return;
  }

  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

const htmlElement = document.documentElement;

function getTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    return savedTheme;
  }
  return "dark";
}

function setTheme(theme) {
  if (theme === "light") {
    htmlElement.setAttribute("data-theme", "light");
  } else {
    htmlElement.removeAttribute("data-theme");
  }
  localStorage.setItem("theme", theme);
}

function toggleTheme() {
  const currentTheme = htmlElement.getAttribute("data-theme");
  setTheme(currentTheme === "light" ? "dark" : "light");
}

function setupThemeToggle() {
  const themeToggle = document.querySelector("[data-theme-toggle]");
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }
}

function updateCodeYears() {
  const element = document.querySelector("[data-code-since]");
  if (!element) {
    return;
  }

  const start = new Date(element.dataset.codeSince);
  if (Number.isNaN(start.getTime())) {
    return;
  }

  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();

  const anniversaryPassed =
    now.getMonth() > start.getMonth() ||
    (now.getMonth() === start.getMonth() && now.getDate() >= start.getDate());
  if (!anniversaryPassed) {
    years -= 1;
  }

  if (years < 1) {
    return;
  }

  element.textContent = years + (years === 1 ? " an de code" : " ans de code");
}

function supportsViewTransitions() {
  return "startViewTransition" in document;
}

function navigateWithTransition(url) {
  if (!supportsViewTransitions()) {
    window.location.href = url;
    return;
  }

  document.startViewTransition(async () => {
    const response = await fetch(url);
    const html = await response.text();

    const parser = new DOMParser();
    const newDocument = parser.parseFromString(html, "text/html");

    document.body.innerHTML = newDocument.body.innerHTML;
    document.title = newDocument.title;

    window.history.pushState({}, "", url);

    initializeScripts();
  });
}

function attachNavigationListeners() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a");

    const estInterne =
      link &&
      link.href &&
      link.origin === window.location.origin &&
      !link.hasAttribute("target") &&
      !link.hasAttribute("download");

    if (!estInterne) {
      return;
    }

    const href = link.getAttribute("href");
    const url = new URL(link.href);
    const estUneAncre =
      href.startsWith("#") || (url.pathname === window.location.pathname && url.hash);

    if (estUneAncre) {
      return;
    }

    event.preventDefault();
    navigateWithTransition(link.href);
  });
}

function initializeScripts() {
  setupMenu();
  setupThemeToggle();
  setTheme(getTheme());
  updateCodeYears();
}

initializeScripts();

if (supportsViewTransitions()) {
  attachNavigationListeners();

  window.addEventListener("popstate", () => {
    document.startViewTransition(() => {
      window.location.reload();
    });
  });
}
