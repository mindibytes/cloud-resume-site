// Ink reveal and "How it works" for the project frame.
(() => {
  const card = document.querySelector("#projects article");
  const detail = card.querySelector(".detail");
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const style = document.createElement("style");
  style.textContent = `
    #projects article{position:relative;cursor:pointer;transition:border-color .4s 1s,outline-color .8s 1.1s}
    #projects article.waiting{border-color:transparent;outline-color:transparent}
    .edge{position:absolute;background:#d8bd7e;pointer-events:none;transition:transform .7s ease}
    .edge.h{left:0;right:0;height:1px}.edge.v{top:0;bottom:0;width:1px}
    .e1{top:-1px;transform-origin:left}.e2{right:-1px;transform-origin:top;transition-delay:.3s}
    .e3{bottom:-1px;transform-origin:right;transition-delay:.6s}.e4{left:-1px;transform-origin:bottom;transition-delay:.9s}
    .waiting .edge.h{transform:scaleX(0)}.waiting .edge.v{transform:scaleY(0)}
    article>:not(.edge){transition:opacity 1.2s .7s,filter 1.4s .7s}
    article.waiting>:not(.edge){opacity:0;filter:blur(7px)}

    .how-button{font:inherit;color:#d8bd7e;background:none;border:0;border-bottom:1px solid;padding:10px 0;cursor:pointer}
    .how-button:focus-visible{outline:2px solid #f0dca8;outline-offset:6px}
    .how{padding-top:20px;cursor:auto}
    .how h4{margin:16px 0 8px;font-size:22px;font-weight:500;color:#d8bd7e}
    .path{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;list-style:none;margin:0;padding:0}
    .path li{position:relative;padding:22px 16px 0 0;font-size:19px;line-height:1.4}
    .path strong{display:block;font-size:22px;font-weight:500;color:#f4ecd8}
    .path li::before{content:"";position:absolute;top:4px;left:0;width:8px;height:8px;background:#d8bd7e;transform:rotate(45deg)}
    .path li:not(:last-child)::after{content:"";position:absolute;top:8px;left:14px;right:6px;height:1px;background:#6d5c37}
    .spark{position:absolute;top:4px;left:0;width:9px;height:9px;border-radius:50%;background:#fff3cf;box-shadow:0 0 14px 5px #d8bd7e;opacity:0}
    .how.play .spark{animation:travel .9s linear var(--delay) forwards}
    @media (max-width:600px){
      .path{grid-auto-flow:row}
      .path li{padding:0 0 18px 26px}
      .path li::before{top:10px}
      .path li:not(:last-child)::after{top:22px;bottom:-6px;left:4px;right:auto;width:1px;height:auto}
      .spark{top:10px}
      .how.play .spark{animation-name:descend}
    }
    @keyframes descend{0%{top:10px;opacity:1}90%{opacity:1}100%{top:calc(100% + 10px);opacity:0}}
    @keyframes travel{0%{left:0;opacity:1}90%{opacity:1}100%{left:100%;opacity:0}}
    @media (prefers-reduced-motion:reduce){#projects article,article>*,.edge{transition:none!important}.how.play .spark{animation:none}}`;
  document.head.append(style);

  // "How it works"
  // Set to true once GitHub Actions really deploys your site.
  const SHIPPING_IS_LIVE = true;

  const paths = [
    ["Loading the page", [["DNS", "finds mindibytes.com"], ["CloudFront", "serves it over HTTPS"], ["S3", "stores the site files"]]],
    ["Counting your visit", [["JavaScript", "calls the API"], ["API Gateway", "receives the request"], ["Lambda", "runs the Python code"], ["DynamoDB", "keeps the total"]]]
  ];
  if (SHIPPING_IS_LIVE) {
    paths.push(["Shipping a change", [["GitHub", "holds the code"], ["GitHub Actions", "deploys each push"], ["AWS", "runs the new version"]]]);
  }
  let step = 0;
  const how = document.createElement("div");
  how.className = "how";
  how.id = "how";
  how.hidden = true;
  how.innerHTML = paths.map(([title, nodes]) => `<h4>${title}</h4><ol class="path">` +
    nodes.map(([name, job], i) => `<li><strong>${name}</strong>${job}` +
      (i < nodes.length - 1 ? `<span class="spark" aria-hidden="true" style="--delay:${step++ * 0.9}s"></span>` : "") +
      `</li>`).join("") + `</ol>`).join("");

  const button = document.createElement("button");
  button.type = "button";
  button.className = "how-button";
  button.textContent = "How it works";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "how");

  const stack = detail.querySelector(".stack");
  if (stack) stack.hidden = true;
  detail.append(button, how);

  function toggle() {
    how.hidden = !how.hidden;
    button.textContent = how.hidden ? "How it works" : "Close";
    button.setAttribute("aria-expanded", String(!how.hidden));
    how.classList.toggle("play", !how.hidden);
  }
  card.addEventListener("click", (e) => {
    if (e.target.closest(".how, a") || String(getSelection())) return;
    toggle();
  });

  // Ink reveal, once, when the frame scrolls into view.
  if (still.matches) return;
  for (const c of ["h e1", "v e2", "h e3", "v e4"]) {
    const edge = document.createElement("span");
    edge.className = `edge ${c}`;
    edge.setAttribute("aria-hidden", "true");
    card.append(edge);
  }
  card.classList.add("waiting");
  const watcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    card.classList.remove("waiting");
    watcher.disconnect();
  }, { threshold: 0.35 });
  watcher.observe(card);
  // Keyboard users who tab to the button see it straight away.
  card.addEventListener("focusin", () => card.classList.remove("waiting"));
})();
