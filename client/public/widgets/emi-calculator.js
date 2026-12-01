/* =====================================================================
   Shilakshya Griha Nirman — Home Loan EMI Calculator
   Standalone; mounted by the React app at /emi-calculator
   =====================================================================

   >>> THE ONLY THING YOU NEED TO EDIT IS THE BLOCK DIRECTLY BELOW. <<<

   Nepali banks revise home-loan rates EVERY Nepali month (base rate +
   premium), so these MUST be checked against each bank's published
   interest-rate sheet before you rely on them.

   The date in RATES_AS_OF is printed on the page. Update it whenever you
   update the numbers, so visitors always see how fresh the data is.

   min / max = the published home-loan band (premium varies by borrower
   profile, loan-to-value and whether the rate is fixed or floating).
   ===================================================================== */

var RATES_AS_OF = "Shrawan 2082 (August 2025)"; // <-- update when you update rates

var BANKS = [
  // name                              min    max   official website
  { name: "Nabil Bank",                min: 8.99, max: 12.49, url: "https://www.nabilbank.com" },
  { name: "Global IME Bank",           min: 8.99, max: 12.99, url: "https://www.globalimebank.com" },
  { name: "NIC Asia Bank",             min: 9.49, max: 13.49, url: "https://www.nicasiabank.com" },
  { name: "Nepal Investment Mega Bank",min: 9.25, max: 12.75, url: "https://www.nimb.com.np" },
  { name: "NMB Bank",                  min: 9.20, max: 12.90, url: "https://www.nmb.com.np" },
  { name: "Himalayan Bank",            min: 8.95, max: 12.45, url: "https://www.himalayanbank.com" },
  { name: "Everest Bank",              min: 8.75, max: 12.25, url: "https://www.everestbankltd.com" },
  { name: "Nepal SBI Bank",            min: 8.90, max: 12.40, url: "https://www.nepalsbi.com.np" },
  { name: "Standard Chartered Nepal",  min: 8.50, max: 11.50, url: "https://www.sc.com/np" },
  { name: "Kumari Bank",               min: 9.49, max: 13.49, url: "https://www.kumaribank.com" },
  { name: "Prabhu Bank",               min: 9.50, max: 13.50, url: "https://www.prabhubank.com" },
  { name: "Siddhartha Bank",           min: 9.30, max: 12.99, url: "https://www.siddharthabank.com" },
  { name: "Sanima Bank",               min: 9.15, max: 12.75, url: "https://www.sanimabank.com" },
  { name: "Machhapuchchhre Bank",      min: 9.40, max: 13.20, url: "https://www.machbank.com" },
  { name: "Laxmi Sunrise Bank",        min: 9.35, max: 13.10, url: "https://www.laxmisunrise.com" },
  { name: "Citizens Bank International",min:9.45, max: 13.25, url: "https://www.ctznbank.com" },
  { name: "Agricultural Development Bank", min: 9.00, max: 12.50, url: "https://www.adbl.gov.np" }
];

/* ===================== nothing below needs editing ===================== */

(function () {
  "use strict";

  var MIN_P = 500000, MAX_P = 100000000;   // Rs 5 lakh – Rs 10 crore
  var MIN_Y = 1,      MAX_Y = 30;
  var MIN_R = 5,      MAX_R = 20;

  var state = { p: 5000000, y: 15, r: 9.5, bank: null, showAmort: false };

  /* ---------- helpers ---------- */

  // Nepali/Indian digit grouping: 1,23,45,678
  function group(n) {
    var s = Math.round(n).toString();
    if (s.length <= 3) return s;
    var last3 = s.slice(-3), rest = s.slice(0, -3);
    return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
  }

  // 5000000 -> "50 Lakh" ; 120000000 -> "12 Crore"
  function words(n) {
    if (n >= 10000000) return trim(n / 10000000) + " Crore";
    if (n >= 100000)   return trim(n / 100000)   + " Lakh";
    return group(n);
  }
  function trim(x) { return (Math.round(x * 100) / 100).toString(); }

  function emiOf(p, annualRate, months) {
    var r = annualRate / 12 / 100;
    if (r === 0) return p / months;
    var f = Math.pow(1 + r, months);
    return (p * r * f) / (f - 1);
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------- yearly amortisation ---------- */
  function schedule() {
    var months = state.y * 12,
        r = state.r / 12 / 100,
        emi = emiOf(state.p, state.r, months),
        bal = state.p,
        rows = [], yi = 0, yp = 0, m = 0;

    for (var i = 1; i <= months; i++) {
      var interest = bal * r,
          principal = emi - interest;
      if (principal > bal) principal = bal;
      bal -= principal; yi += interest; yp += principal; m++;
      if (m === 12 || i === months) {
        rows.push({
          year: rows.length + 1,
          principal: yp,
          interest: yi,
          balance: bal < 0.5 ? 0 : bal
        });
        yi = 0; yp = 0; m = 0;
      }
    }
    return rows;
  }

  /* ---------- donut ---------- */
  function donut(principal, interest) {
    var total = principal + interest,
        pct = total > 0 ? principal / total : 1,
        R = 54, C = 2 * Math.PI * R,
        svgns = "http://www.w3.org/2000/svg";

    var svg = document.createElementNS(svgns, "svg");
    svg.setAttribute("viewBox", "0 0 140 140");
    svg.setAttribute("width", "150");
    svg.setAttribute("height", "150");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label",
      "Principal " + Math.round(pct * 100) + "%, interest " + Math.round((1 - pct) * 100) + "%");

    function ring(color, dash, offset) {
      var c = document.createElementNS(svgns, "circle");
      c.setAttribute("cx", "70"); c.setAttribute("cy", "70"); c.setAttribute("r", R);
      c.setAttribute("fill", "none");
      c.setAttribute("stroke", color);
      c.setAttribute("stroke-width", "18");
      if (dash != null) {
        c.setAttribute("stroke-dasharray", dash + " " + C);
        c.setAttribute("stroke-dashoffset", offset);
        c.setAttribute("transform", "rotate(-90 70 70)");
        c.setAttribute("stroke-linecap", "butt");
      }
      return c;
    }
    svg.appendChild(ring("#c9a227", null, 0));            // interest = full ring
    svg.appendChild(ring("#041e42", C * pct, 0));         // principal overlay

    var t = document.createElementNS(svgns, "text");
    t.setAttribute("x", "70"); t.setAttribute("y", "66");
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("font-size", "21");
    t.setAttribute("font-weight", "700");
    t.setAttribute("fill", "#041e42");
    t.setAttribute("font-family", "Montserrat, sans-serif");
    t.textContent = Math.round(pct * 100) + "%";
    svg.appendChild(t);

    var t2 = document.createElementNS(svgns, "text");
    t2.setAttribute("x", "70"); t2.setAttribute("y", "84");
    t2.setAttribute("text-anchor", "middle");
    t2.setAttribute("font-size", "10.5");
    t2.setAttribute("fill", "#5b7ba8");
    t2.setAttribute("font-family", "Nunito Sans, sans-serif");
    t2.textContent = "principal";
    svg.appendChild(t2);
    return svg;
  }

  /* ---------- a slider + numeric input row ---------- */
  function field(opts) {
    var wrap = el("div", "shl-emi__field");
    var row  = el("div", "shl-emi__labrow");
    var lab  = el("label", null, opts.label);
    lab.setAttribute("for", opts.id);
    var box  = el("div", "shl-emi__val");
    if (opts.prefix) box.appendChild(el("span", null, opts.prefix));

    var num = document.createElement("input");
    num.type = "number"; num.id = opts.id;
    num.min = opts.min; num.max = opts.max; num.step = opts.step;
    if (opts.small) num.className = "w-sm";
    box.appendChild(num);
    if (opts.suffix) box.appendChild(el("span", null, opts.suffix));
    row.appendChild(lab); row.appendChild(box); wrap.appendChild(row);

    var rng = document.createElement("input");
    rng.type = "range";
    rng.min = opts.min; rng.max = opts.max; rng.step = opts.step;
    rng.setAttribute("aria-label", opts.label);
    wrap.appendChild(rng);

    var hint = el("div", "shl-emi__hint");
    wrap.appendChild(hint);

    function commit(v, fromRange) {
      v = clamp(parseFloat(v), opts.min, opts.max);
      if (isNaN(v)) v = opts.min;
      opts.onChange(v);
      // don't fight the user's cursor while they type in the number box
      if (fromRange) num.value = v;
      rng.value = v;
      hint.textContent = opts.hint(v);
    }
    rng.addEventListener("input", function () { commit(rng.value, true); });
    num.addEventListener("input",  function () { commit(num.value, false); });
    num.addEventListener("blur",   function () { num.value = clamp(parseFloat(num.value) || opts.min, opts.min, opts.max); });

    return {
      node: wrap,
      set: function (v) { num.value = v; rng.value = v; hint.textContent = opts.hint(v); }
    };
  }

  /* ---------- main ---------- */
  function mount(root) {
    if (!root || root.getAttribute("data-shl-emi") === "on") return;
    root.setAttribute("data-shl-emi", "on");
    root.className = "shl-emi";
    root.innerHTML = "";

    /* header */
    var head = el("div", "shl-emi__head");
    head.appendChild(el("h1", null, "Home Loan EMI Calculator"));
    head.appendChild(el("div", "shl-emi__rule"));
    head.appendChild(el("p", null,
      "Planning to build or buy in Nepal? Work out your monthly instalment, compare published home-loan rates from " +
      BANKS.length + " Nepali banks, and see exactly how much of every rupee goes to interest."));
    root.appendChild(head);

    /* two-column grid */
    var grid = el("div", "shl-emi__grid");

    /* -- left: inputs -- */
    var left = el("div", "shl-emi__card");
    left.appendChild(el("h2", null, "Your loan"));
    left.appendChild(el("p", "sub", "Drag the sliders or type an exact figure."));

    var fP = field({
      id: "shl-emi-p", label: "Loan amount", prefix: "Rs", min: MIN_P, max: MAX_P, step: 50000,
      hint: function (v) { return words(v) + " — Rs " + group(v); },
      onChange: function (v) { state.p = v; render(); }
    });
    var fY = field({
      id: "shl-emi-y", label: "Loan tenure", suffix: "yrs", small: true, min: MIN_Y, max: MAX_Y, step: 1,
      hint: function (v) { return (v * 12) + " monthly instalments"; },
      onChange: function (v) { state.y = v; render(); }
    });
    var fR = field({
      id: "shl-emi-r", label: "Interest rate (per year)", suffix: "%", small: true, min: MIN_R, max: MAX_R, step: 0.01,
      hint: function () {
        return state.bank
          ? "Using " + state.bank.name + " — adjust if you have been quoted a different rate."
          : "Pick a bank below to load its published range.";
      },
      onChange: function (v) { state.r = v; render(); }
    });
    left.appendChild(fP.node); left.appendChild(fY.node); left.appendChild(fR.node);

    /* bank dropdown */
    var bf = el("div", "shl-emi__field");
    var brow = el("div", "shl-emi__labrow");
    var blab = el("label", null, "Bank");
    blab.setAttribute("for", "shl-emi-bank");
    brow.appendChild(blab); bf.appendChild(brow);

    var sel = document.createElement("select");
    sel.id = "shl-emi-bank";
    sel.appendChild(new Option("Custom rate — type your own", ""));
    BANKS.forEach(function (b, i) {
      sel.appendChild(new Option(b.name + "  (" + b.min.toFixed(2) + "% – " + b.max.toFixed(2) + "%)", i));
    });
    sel.addEventListener("change", function () {
      if (sel.value === "") { state.bank = null; }
      else { state.bank = BANKS[+sel.value]; state.r = state.bank.min; fR.set(state.r); }
      render();
    });
    bf.appendChild(sel);
    bf.appendChild(el("div", "shl-emi__hint",
      "Selecting a bank loads the <strong>lowest</strong> published rate in its band. Your actual rate depends on your income, the property and the loan-to-value ratio."));
    left.appendChild(bf);
    grid.appendChild(left);

    /* -- right: results -- */
    var right = el("div", "shl-emi__card");
    right.appendChild(el("h2", null, "Your monthly payment"));
    right.appendChild(el("p", "sub", "Based on a standard reducing-balance EMI."));
    var out = el("div");
    right.appendChild(out);
    grid.appendChild(right);
    root.appendChild(grid);

    /* -- rates section -- */
    var sec = el("div", "shl-emi__sec");
    sec.appendChild(el("h2", null, "Home loan rates — " + BANKS.length + " Nepali banks"));
    sec.appendChild(el("p", "sub",
      "Published home-loan bands as of <strong>" + RATES_AS_OF + "</strong>. " +
      "Tap <em>Use rate</em> to run any bank's lowest rate through the calculator above."));

    var scroll = el("div", "shl-emi__scroll");
    var tbl = document.createElement("table");
    tbl.innerHTML =
      "<thead><tr><th>Bank</th><th>Published rate</th><th>EMI at lowest rate</th><th></th></tr></thead>";
    var tb = document.createElement("tbody");
    tbl.appendChild(tb);
    scroll.appendChild(tbl); sec.appendChild(scroll);

    var note = el("div", "shl-emi__note");
    note.innerHTML =
      "<h3>How these numbers are worked out</h3>" +
      "<p>Every figure on this page comes from the standard reducing-balance EMI formula — nothing is hidden or rounded in our favour:</p>" +
      "<div class='shl-emi__formula'>EMI = P × r × (1+r)<sup>n</sup> ÷ [(1+r)<sup>n</sup> − 1]</div>" +
      "<ul>" +
        "<li><strong>P</strong> = loan amount &nbsp;·&nbsp; <strong>r</strong> = yearly rate ÷ 12 ÷ 100 &nbsp;·&nbsp; <strong>n</strong> = tenure in months</li>" +
        "<li>Rates shown are the banks' published home-loan bands as of <strong>" + RATES_AS_OF + "</strong>. Nepali banks revise rates every month, so <strong>confirm the current rate with the bank before deciding</strong>.</li>" +
        "<li>The calculation excludes service/processing charges, insurance, valuation and legal fees, and any government charges. Ask each bank for its full schedule of fees.</li>" +
        "<li>Most Nepali home loans are <em>floating rate</em> — tied to the bank's base rate. If the base rate moves, your EMI moves with it.</li>" +
        "<li>Shilakshya Griha Nirman is a construction company, not a lender or financial adviser. This tool is for planning only.</li>" +
      "</ul>";
    sec.appendChild(note);

    var togg = el("button", "shl-emi__toggle", "Show year-by-year repayment schedule");
    togg.type = "button";
    var amortWrap = el("div");
    amortWrap.style.display = "none";
    amortWrap.style.marginTop = "18px";
    togg.addEventListener("click", function () {
      state.showAmort = !state.showAmort;
      amortWrap.style.display = state.showAmort ? "block" : "none";
      togg.textContent = state.showAmort
        ? "Hide year-by-year repayment schedule"
        : "Show year-by-year repayment schedule";
      if (state.showAmort) renderAmort();
    });
    sec.appendChild(togg);
    sec.appendChild(amortWrap);
    root.appendChild(sec);

    /* -- CTA -- */
    var cta = el("div", "shl-emi__cta");
    cta.innerHTML =
      "<h2>Know your budget. Now build it.</h2>" +
      "<p>Once you know what you can comfortably repay each month, we will help you plan a home that fits it — design, costing and construction, all under one roof.</p>" +
      "<a href='/contactUs'>Talk to our team</a>";
    root.appendChild(cta);

    /* ---------- renderers ---------- */
    function renderAmort() {
      amortWrap.innerHTML = "";
      var s = el("div", "shl-emi__scroll");
      var t = document.createElement("table");
      t.innerHTML = "<thead><tr><th>Year</th><th>Principal paid</th><th>Interest paid</th><th>Balance</th></tr></thead>";
      var b = document.createElement("tbody");
      schedule().forEach(function (r) {
        var tr = document.createElement("tr");
        tr.innerHTML =
          "<td class='num'><strong>" + r.year + "</strong></td>" +
          "<td class='num'>Rs " + group(r.principal) + "</td>" +
          "<td class='num'>Rs " + group(r.interest) + "</td>" +
          "<td class='num'>Rs " + group(r.balance) + "</td>";
        b.appendChild(tr);
      });
      t.appendChild(b); s.appendChild(t); amortWrap.appendChild(s);
    }

    function renderTable() {
      tb.innerHTML = "";
      BANKS.forEach(function (bk, i) {
        var e = emiOf(state.p, bk.min, state.y * 12);
        var tr = document.createElement("tr");
        if (state.bank === bk) tr.className = "is-sel";

        var c1 = el("td", "shl-emi__bank");
        c1.innerHTML = bk.name +
          "<a href='" + bk.url + "' target='_blank' rel='noopener noreferrer'>Check current rate ↗</a>";

        var c2 = el("td", "shl-emi__rate", bk.min.toFixed(2) + "% – " + bk.max.toFixed(2) + "%");
        var c3 = el("td", "num", "Rs " + group(e));

        var c4 = document.createElement("td");
        var btn = el("button", "shl-emi__pick" + (state.bank === bk ? " is-sel" : ""),
                     state.bank === bk ? "Selected" : "Use rate");
        btn.type = "button";
        btn.addEventListener("click", function () {
          state.bank = bk; state.r = bk.min;
          fR.set(state.r); sel.value = i;
          render();
          left.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        c4.appendChild(btn);

        tr.appendChild(c1); tr.appendChild(c2); tr.appendChild(c3); tr.appendChild(c4);
        tb.appendChild(tr);
      });
    }

    function render() {
      var months = state.y * 12,
          emi = emiOf(state.p, state.r, months),
          total = emi * months,
          interest = total - state.p;

      out.innerHTML = "";

      var card = el("div", "shl-emi__emi");
      card.innerHTML =
        "<div class='lab'>Monthly EMI</div>" +
        "<div class='amt'><small>Rs</small>" + group(emi) + "</div>" +
        "<div class='per'>for " + months + " months at " + state.r.toFixed(2) + "% p.a." +
        (state.bank ? " · " + state.bank.name : "") + "</div>";
      out.appendChild(card);

      var split = el("div", "shl-emi__split");
      split.appendChild(donut(state.p, interest));

      var lg = el("div", "shl-emi__legend");
      [["#041e42", "Principal amount", state.p],
       ["#c9a227", "Total interest", interest]].forEach(function (x) {
        var r = el("div", "shl-emi__leg");
        var d = el("span", "shl-emi__dot"); d.style.background = x[0];
        var tx = el("div");
        tx.appendChild(el("div", "t", x[1]));
        tx.appendChild(el("div", "v", "Rs " + group(x[2])));
        r.appendChild(d); r.appendChild(tx); lg.appendChild(r);
      });
      split.appendChild(lg);
      out.appendChild(split);

      var tot = el("div", "shl-emi__total");
      tot.innerHTML = "<span class='t'>Total amount payable</span>" +
                      "<span class='v'>Rs " + group(total) + "</span>";
      out.appendChild(tot);

      renderTable();
      if (state.showAmort) renderAmort();
    }

    fP.set(state.p); fY.set(state.y); fR.set(state.r);
    render();
  }

  window.ShlEMI = { mount: mount };
})();
