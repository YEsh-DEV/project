import { ref, computed, onMounted, onUnmounted } from "vue";
import { isTransitioning } from "./useProjectTransition";

// -----------------------------------------------------------------------------
// GLOBAL REACTIVE PATH
// -----------------------------------------------------------------------------

const normalizePath = (rawPath: string) => {
  const trimmed = rawPath.length > 1 && rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath;
  if (trimmed === "/project/streakon") return "/resume";
  return trimmed || "/";
};

if (typeof window !== "undefined" && window.location.pathname.replace(/\/$/, "") === "/project/streakon") {
  window.history.replaceState(null, "", "/resume");
}

export const path = ref(typeof window !== "undefined" ? normalizePath(window.location.pathname) : "/");

// -----------------------------------------------------------------------------
// COMPUTED HELPERS
// -----------------------------------------------------------------------------

export const isResumeRoute = (currentPath: string) => currentPath === "/resume";

export const isProjectRoute = (currentPath: string) => {
  return currentPath.match(/^\/project\/([^/]+)$/);
};

export const isResume = computed(() => isResumeRoute(path.value));

export const isNotFound = computed(
  () => path.value !== "/" && !isResume.value && isProjectRoute(path.value) === null,
);

export const projectId = computed(() => {
  if (isResume.value) return "resume";
  if (isNotFound.value) return "not-found";
  const match = isProjectRoute(path.value);
  return match ? match[1] : null;
});

export const projectVisible = computed(() => {
  return projectId.value !== null && !isTransitioning.value;
});

export const recentProject = ref<string | null>(null);
export const recentIsResume = ref(false);
export const recentIsNotFound = ref(false);

export const recentProjectId = computed(() => {
  if (projectId.value) {
    recentProject.value = projectId.value;
    recentIsResume.value = isResume.value;
    recentIsNotFound.value = isNotFound.value;
  }
  return recentProject.value;
});

// -----------------------------------------------------------------------------
// HISTORY PATCH (safe & minimal)
// -----------------------------------------------------------------------------

let historyPatched = false;

function patchHistory() {
  if (historyPatched || typeof window === "undefined") return;
  historyPatched = true;

  const wrap = (key: "pushState" | "replaceState") => {
    const original = history[key];
    history[key] = function (...args) {
      // @ts-ignore
      original.apply(this, args);

      // IMPORTANT FIX: delay events to avoid reactivity collisions
      queueMicrotask(() => {
        window.dispatchEvent(new Event("route-change"));
      });
    };
  };

  wrap("pushState");
  wrap("replaceState");
}

// -----------------------------------------------------------------------------
// COMPOSABLE
// -----------------------------------------------------------------------------

export function useRouteObserver() {
  const update = () => {
    const rawPath = window.location.pathname;
    const normalized = normalizePath(rawPath);
    if (normalized !== rawPath && rawPath.replace(/\/$/, "") === "/project/streakon") {
      window.history.replaceState(null, "", normalized);
    }
    if (normalized !== path.value) {
      path.value = normalized;
    }
  };
  onMounted(() => {
    patchHistory();
    update();

    window.addEventListener("popstate", update);
    window.addEventListener("route-change", update);
  });

  onUnmounted(() => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("route-change", update);
  });

  return {
    path,
    isResume,
    isNotFound,
    projectId,
    recentProjectId,
    recentIsResume,
    recentIsNotFound,
  };
}
