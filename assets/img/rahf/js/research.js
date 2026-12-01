const menuButton = document.querySelector(".navbar-toggler");
const menu = document.getElementById("navbarNav");
menuButton.addEventListener("click", () => {
  const open = menu.classList.toggle("show");
  menuButton.classList.toggle("collapsed", !open);
  menuButton.setAttribute("aria-expanded", String(open));
});

const themeButton = document.getElementById("light-toggle");
const root = document.documentElement;
themeButton.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
themeButton.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  themeButton.setAttribute("aria-pressed", String(dark));
  try { localStorage.setItem("rahf-theme", root.dataset.theme); } catch {}
});

const progress = document.getElementById("progress");
function updateProgress() {
  progress.max = Math.max(1, root.scrollHeight - window.innerHeight);
  progress.value = window.scrollY;
}
function updateLayout() {
  const headerHeight = document.getElementById("navbar").offsetHeight + "px";
  document.body.style.paddingTop = headerHeight;
  progress.style.top = headerHeight;
  updateProgress();
}
const navObserver = new ResizeObserver(updateLayout);
navObserver.observe(document.getElementById("navbar"));
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateLayout);
window.addEventListener("load", updateLayout);
updateLayout();

const teaser = document.querySelector(".teaser-player video");
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  teaser.play().catch(() => {});
}

const copyButton = document.querySelector(".copy");
const citation = document.getElementById("citation");
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent.trim());
    copyButton.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = "Selected";
  }
  setTimeout(() => { copyButton.textContent = "Copy"; }, 1800);
});
