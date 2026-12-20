// Formula playground: each .wk-formula[data-expr] card gets one row per variable and the live result.
// Variables with a value in design/registry/entities.yaml get a slider from 0 to twice that value;
// the others get a free number box. Nothing here is saved: the registry stays the source.
(function () {
  const helpers = {
    exp: Math.exp, min: Math.min, max: Math.max, cos: Math.cos, sin: Math.sin, sqrt: Math.sqrt, abs: Math.abs,
    pow: Math.pow, floor: Math.floor, ceil: Math.ceil, round: Math.round, log: Math.log, pi: Math.PI,
    clamp: (v, lo, hi) => Math.min(Math.max(v, lo), hi),
  };

  function fmt(n) {
    if (!isFinite(n)) return "—";
    const a = Math.abs(n);
    return a >= 100 ? n.toFixed(0) : a >= 10 ? n.toFixed(1) : n.toFixed(2);
  }

  function step(v) {
    if (!v) return 0.01;
    const s = Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 1);
    return Number.isInteger(v) && s < 1 ? 1 : s;
  }

  function setup(card) {
    const vars = JSON.parse(card.dataset.vars || "[]");
    const range = JSON.parse(card.dataset.range || "[]");
    const names = vars.map((v) => v.name);
    let fn;
    try {
      fn = new Function("h", ...names, "with (h) { return (" + card.dataset.expr + "); }");
    } catch (e) {
      return;
    }
    const box = card.querySelector(".wk-play");
    const inputs = {};
    vars.forEach((v) => {
      const row = document.createElement("div");
      row.className = "wk-var" + (v.value === null ? " wk-var-free" : "");
      const label = document.createElement("label");
      label.textContent = v.name;
      label.title = v.value === null ? v.name + ": chưa có trong registry, tự nhập" : v.src + " = " + v.value + " " + v.unit;
      const num = document.createElement("input");
      num.type = "number";
      num.value = v.value === null ? 1 : v.value;
      num.step = "any";
      let slider = document.createElement("span");
      if (v.value !== null) {
        slider = document.createElement("input");
        slider.type = "range";
        slider.min = 0;
        slider.max = v.value ? Math.abs(v.value) * 2 : 1;
        slider.step = step(v.value);
        slider.value = v.value;
        slider.addEventListener("input", () => { num.value = slider.value; update(); });
        num.addEventListener("input", () => { slider.value = num.value; update(); });
      } else {
        num.addEventListener("input", update);
      }
      row.append(label, slider, num);
      box.append(row);
      inputs[v.name] = num;
    });
    const out = document.createElement("div");
    out.className = "wk-out";
    out.innerHTML = '<span class="wk-note">Kết quả</span><b></b>';
    box.append(out);

    function update() {
      let r;
      try {
        r = fn(helpers, ...names.map((n) => parseFloat(inputs[n].value) || 0));
      } catch (e) {
        r = NaN;
      }
      out.querySelector("b").textContent = fmt(r);
      const bad = range.length === 2 && isFinite(r) && (r < range[0] - 1e-9 || r > range[1] + 1e-9);
      out.classList.toggle("wk-out-bad", bad);
      out.title = bad ? "Nằm ngoài khoảng thiết kế" : "";
    }
    update();
  }

  document.querySelectorAll(".wk-formula[data-expr]").forEach(setup);
})();
