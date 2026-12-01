try {
  const preference = localStorage.getItem("rahf-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = preference || (prefersDark ? "dark" : "light");
} catch {
  document.documentElement.dataset.theme = "light";
}
