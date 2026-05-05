document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("header");
  const hamburger = document.querySelector(".hamburger");
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  const navLinks = document.querySelectorAll("nav a");
  const sections = document.querySelectorAll("section[id]");

  // 1. Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        // Close mobile menu if an anchor link is clicked
        if (header) header.classList.remove("nav-open");
      }
    });
  });

  // 2, 5, 6. Handle scroll-based logic (Sticky, Active Link, Scroll-to-top visibility)
  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;

    // 2. Sticky header: add class after 50px
    if (header) {
      header.classList.toggle("scrolled", scrollY > 50);
    }

    // 6. Scroll-to-top button: show after 500px
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle("show", scrollY > 500);
    }

    // 5. Active nav link highlighting
    let currentSectionId = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      // Offset of 150px to trigger link change before reaching section top
      if (scrollY >= sectionTop - 150) {
        currentSectionId = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentSectionId}`) {
        link.classList.add("active");
      }
    });
  });

  // 3. Mobile hamburger menu toggle
  if (hamburger && header) {
    hamburger.addEventListener("click", () => {
      header.classList.toggle("nav-open");
    });
  }

  // 4. Scroll reveal using IntersectionObserver
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    },
  );

  document.querySelectorAll(".reveal-section").forEach((el) => revealObserver.observe(el));

  // 6. Scroll-to-top click event
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
