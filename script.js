const header = document.querySelector("header");
const button = document.querySelector(".menu-btn");
const links = document.querySelectorAll("nav a");

// Open or close the menu (used by tap/click, mainly on phones)
function setMenu(open) {
  header.classList.toggle("open", open);
  button.setAttribute("aria-expanded", open);
}

button.addEventListener("click", () => {
  setMenu(!header.classList.contains("open"));
});

// Close after choosing a link, clicking elsewhere, or pressing Escape
links.forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

// Highlight the link of the section you are viewing
const sections = document.querySelectorAll("main section");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  },
  { threshold: 0.5 }
);
sections.forEach((section) => observer.observe(section));