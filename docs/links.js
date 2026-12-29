// Links to other websites open in a new tab. Links within this site open in the same tab.
document.addEventListener("click", (e) => {
  const a = e.composedPath().find((x) => x.tagName === "A" && x.href), site = "https://ic-mage.github.io/IC-MAGE-HCA-calibration-docs/";
  if (!a || !/^https?:/.test(a.href) || a.hasAttribute("download")) return;
  const inside = a.href.startsWith(site) || (a.origin === location.origin && location.host !== "ic-mage.github.io");
  a.target = inside ? "_self" : "_blank";
  if (!inside) a.rel = "noopener noreferrer";
}, true);
