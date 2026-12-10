/** Remonte toujours en haut de page (fenêtre + conteneurs connus). */
export function scrollPageToTop() {
  if (typeof window === "undefined") return;

  const jump = () => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    document.getElementById("admin-scroll")?.scrollTo(0, 0);
  };

  jump();
  requestAnimationFrame(() => {
    jump();
    requestAnimationFrame(jump);
  });
}
