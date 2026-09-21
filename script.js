const menuBtn = document.getElementById("menuBtn");
const navInner = document.querySelector(".nav-inner");

menuBtn.addEventListener("click", () => {
    navInner.classList.toggle("menu-open");
});


/* Close mobile menu after clicking a link */

const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        navInner.classList.remove("menu-open");
    });
});


/* Small reveal animation */

const sections = document.querySelectorAll(".section");

const observer = new IntersectionObserver(
    (entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

            }

        });

    },
    {
        threshold: 0.12
    }
);

sections.forEach((section) => {
    observer.observe(section);
});