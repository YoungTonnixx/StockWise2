export function initNavigation() {
  const links = [...document.querySelectorAll(".nav-link")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);

  function updateActiveLink() {
    const marker = window.scrollY + 140;
    let current = sections[0];
    for (const section of sections) if (section.offsetTop <= marker) current = section;

    links.forEach((link) => {
      const active = link.getAttribute("href") === `#${current?.id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  links.forEach((link) => link.addEventListener("click", () => {
    links.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  }));
  updateActiveLink();
}
