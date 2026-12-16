import { createApp } from "vue";

const routePath = window.location.pathname.replace(/\/$/, "");

if (routePath === "/resume" || routePath === "/project/streakon") {
  if (routePath === "/project/streakon") {
    window.history.replaceState(null, "", "/resume");
  }
  document.body.classList.remove("is-loading");
  document.querySelector(".preloader")?.classList.add("preloader-hidden");
  Promise.all([
    import("./features/resume/resume.css"),
    import("./features/resume/ResumePage.vue"),
  ]).then(([, { default: ResumePage }]) => {
    createApp(ResumePage).mount("#app");
  });
} else if (routePath === "/testing" || routePath === "/contact") {
  document.body.classList.remove("is-loading");
  document.querySelector(".preloader")?.classList.add("preloader-hidden");
  const loadPage =
    routePath === "/testing"
      ? import("./features/testing/TestingPage.vue")
      : import("./features/contact/ContactPage.vue");
  Promise.all([import("./assets/styles/index.scss"), loadPage]).then(([, { default: Page }]) => {
    createApp(Page).mount("#app");
  });
} else {
  Promise.all([
    import("./assets/styles/index.scss"),
    import("./App.vue"),
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]).then(([, { default: App }, { default: gsap }, { default: ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    createApp(App).mount("#app");
  });
}
