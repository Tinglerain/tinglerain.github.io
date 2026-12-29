/* Material instant navigation keeps the homepage renderer alive between pages. */
(() => {
  if (window.tinglerainInitialized) return;
  window.tinglerainInitialized = true;
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const modelUrl = new URL("yanran.js", document.currentScript.src).href;
  const isHome = (value) => {
    const pathname = new URL(value, location.href).pathname;
    return (
      /\/(?:index\.html)?$/.test(pathname) && !/^\/(courses|tech)\//.test(pathname)
    );
  };
  let scene,
    canvas,
    animate,
    frameId,
    modelPromise,
    modelLoaded = false,
    transition,
    documents,
    replaying = false;

  function syncTheme() {
    document.body.classList.toggle(
      "dark",
      document.body.dataset.mdColorScheme === "slate",
    );
  }

  function updateHero() {
    if (!scene?.isConnected) return;
    const progress = Math.max(0, Math.min(1, scrollY / scene.offsetHeight));
    scene.style.setProperty("--scroll", progress);
    document.body.classList.toggle("hero-scrolled", progress >= 0.8);
    if (
      animate &&
      progress < 1 &&
      frameId == null &&
      !motion.matches &&
      !transition
    )
      frameId = requestAnimationFrame(frame);
  }

  function frame(time) {
    frameId = null;
    if (
      !scene?.isConnected ||
      scene.getBoundingClientRect().bottom <= 0 ||
      !animate
    )
      return;
    animate(motion.matches ? 0 : time);
    if (!motion.matches) frameId = requestAnimationFrame(frame);
  }

  function loadModel() {
    if (!modelPromise) {
      modelPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = modelUrl;
        script.onload = () => window.Yanran.ready.then(resolve);
        script.onerror = reject;
        document.head.append(script);
      });
    }
    return modelPromise;
  }

  async function mountModel(current) {
    // Only the first initialization needs to wait until after the reveal.
    if (!modelLoaded) {
      if (transition) await transition.finished.catch(() => {});
      if (!current.isConnected || scene !== current) return;
      try {
        await loadModel();
        modelLoaded = true;
      } catch {
        return;
      }
      if (transition) await transition.finished.catch(() => {});
    }
    if (!current.isConnected || scene !== current) return;
    canvas = window.Yanran.mount(current.querySelector("#character"));
    animate = window.Yanran.animateYanran(canvas);
    // Reusing an already initialized renderer is cheap. Paint it before the
    // new-page snapshot and resume motion after the reveal.
    animate(motion.matches ? 0 : performance.now());
    if (transition) await transition.finished.catch(() => {});
    if (
      current.isConnected &&
      scene === current &&
      frameId == null &&
      !motion.matches
    )
      frameId = requestAnimationFrame(frame);
  }

  function refresh() {
    const next = document.querySelector(".scene");
    syncTheme();
    if (next === scene) {
      updateHero();
      return;
    }
    cancelAnimationFrame(frameId);
    frameId = null;
    animate = null;
    canvas = null;
    scene = next;
    document.body.classList.remove("hero-scrolled");
    if (!scene) return;
    updateHero();
    const current = scene;
    current.addEventListener("pointerdown", (event) => {
      if (!animate || motion.matches || event.target.closest("a,button"))
        return;
      const rect = canvas.getBoundingClientRect();
      if (event.clientX > rect.left + rect.width * 0.55) animate.react();
    });
    mountModel(current);
  }

  function setOrigin(event) {
    root.style.setProperty(
      "--reveal-x",
      (event.detail ? (event.clientX / innerWidth) * 100 : 50) + "%",
    );
    root.style.setProperty(
      "--reveal-y",
      (event.detail ? (event.clientY / innerHeight) * 100 : 50) + "%",
    );
    root.classList.add("home-reveal");
  }

  function activateMapLink(event) {
    const node = event.target.closest("[data-note-href]");
    if (
      !node ||
      (event.type === "keydown" && event.key !== "Enter" && event.key !== " ")
    )
      return;
    event.preventDefault();
    const anchor = document.createElement("a");
    anchor.href = node.dataset.noteHref;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
  }
  document.addEventListener("click", activateMapLink);
  document.addEventListener("keydown", activateMapLink);

  document.addEventListener(
    "click",
    (event) => {
      const anchor = event.target.closest("a[href]");
      if (
        replaying ||
        !documents ||
        !document.startViewTransition ||
        motion.matches ||
        !anchor ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        anchor.target === "_blank" ||
        anchor.origin !== location.origin ||
        isHome(location.href) === isHome(anchor.href) ||
        transition
      )
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const destination = anchor.href;
      setOrigin(event);
      transition = document.startViewTransition(
        () =>
          new Promise((resolve) => {
            let subscription, timer;
            const complete = () => {
              clearTimeout(timer);
              subscription?.unsubscribe();
              resolve();
            };
            subscription = documents.subscribe(() => {
              if (
                location.href === destination ||
                isHome(location.href) === isHome(destination)
              )
                complete();
            });
            timer = setTimeout(complete, 1600);
            replaying = true;
            anchor.click();
            replaying = false;
          }),
      );
      transition.ready
        .then(() => {
          root.dataset.revealAnimation = getComputedStyle(
            root,
            "::view-transition-new(root)",
          ).animationName;
        })
        .catch(() => {});
      transition.finished.finally(() => {
        root.classList.remove("home-reveal");
        transition = null;
      });
    },
    true,
  );

  // Native cross-document navigation is still available in other browsers and reloads.
  addEventListener("pageswap", (event) => {
    if (event.viewTransition) event.viewTransition.skipTransition();
  });

  function initialize() {
    if (typeof document$ !== "undefined") {
      documents = document$;
      documents.subscribe(() => {
        refresh();
      });
    } else refresh();
    new MutationObserver(syncTheme).observe(document.body, {
      attributes: true,
      attributeFilter: ["data-md-color-scheme"],
    });
    addEventListener("scroll", updateHero, { passive: true });
    motion.addEventListener("change", () => {
      cancelAnimationFrame(frameId);
      frameId = null;
      if (scene && animate) frameId = requestAnimationFrame(frame);
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
})();
