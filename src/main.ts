import { createApp } from "vue";
import "./assets/styles/index.scss";

const routePath = window.location.pathname.replace(/\/$/, "");

if (routePath === "/testing" || routePath === "/contact") {
  document.body.classList.remove("is-loading");
  document.querySelector(".preloader")?.classList.add("preloader-hidden");
  const loadPage =
    routePath === "/testing"
      ? import("./features/testing/TestingPage.vue")
      : import("./features/contact/ContactPage.vue");
  loadPage.then(({ default: Page }) => {
    createApp(Page).mount("#app");
  });
} else {
  Promise.all([import("./App.vue"), import("gsap"), import("gsap/ScrollTrigger")]).then(
    ([{ default: App }, { default: gsap }, { default: ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      createApp(App).mount("#app");
    },
  );
}
