(() => {
  "use strict";
  const archive = JSON.parse(document.getElementById("catalogue").textContent);
  // Hugo serializes JSON object keys in alphabetical order. Keep the original radar axes.
  const axes = ["sweet", "smoky", "fruity", "spicy", "woody", "floral"];
  function asEntry(row, moment = false) {
    const sub = row.flavors
      ? [row.category, row.region || row.country, row.abv != null ? row.abv + "% ABV" : ""]
          .filter(Boolean)
          .join(" · ")
      : row.caption || "";
    return {
      id: row.id,
      title: row.title.replace("—", "·"),
      category: moment ? "Moments" : row.group,
      sub,
      date: row.photoMonth,
      images: [row.image, ...(row.additionalImages || [])].filter(Boolean).map((pic) => ({ pic })),
      comment: row.comment,
      profile: row.flavors,
      note: row.notes,
      rare: row.rarity,
      url: row.link,
      keywords: [row.keywords, row.country, row.brand, row.bottler].filter(Boolean).join(" "),
    };
  }
  const entries = [
    ...archive.collection.filter((r) => !r.flavors).map((r) => asEntry(r)),
    ...archive.collection.filter((r) => r.flavors).map((r) => asEntry(r)),
    ...archive.moments.map((r) => asEntry(r, true)),
  ];
  const $ = (id) => document.getElementById(id);
  const esc = (x) =>
    String(x || "").replace(
      /[&<>"']/g,
      (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[k],
    );
  const find = (id) => entries.find((e) => e.id === id);
  const fmt = (d) =>
    new Date(d + "-02T12:00:00Z").toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  const sections = ["Collection", "Moments", "Statistics"];
  const groups = ["Whisky", "Wine", "Beer", "Baijiu", "Other spirits", "Mixed"];
  const library = entries.filter((x) => x.category !== "Moments"),
    moments = entries.filter((x) => x.category === "Moments");
  const featured = [
    "A04",
    "A09",
    "A01",
    "A10",
    "R01",
    "A03",
    "A11",
    "A06",
    "A07",
    "tobermory-12",
    "A02",
    "A08",
    "B09",
    "A05",
    "B15",
    "B18",
    "B28",
    "santis-legend-barry-2",
    "A12",
    "B04",
    "M02",
    "M01",
    "M08",
    "M03",
    "M09",
    "M05",
    "M10",
  ];
  const sets = [
    [
      "R01",
      "pub1",
      "pub2",
      "pub4",
      "glenfarclas-25",
      "blair-athol-12-tnt",
      "arran-17",
      "ardbeg-spectacular",
    ],
    ["A10", "B10", "B11", "B12", "B13"],
    ["A02", "A03", "B03", "B38"],
    ["A05", "A06", "M12"],
    ["B36", "B05", "B07", "B04"],
    ["A01", "M01"],
    ["A07", "M10"],
    ["A04", "B19", "clynelish-14"],
    ["gourmet-berner-absinth", "B20"],
    ["B37", "T02", "B24"],
    ["T05", "B31", "singleton-12-sumptuous-delight", "singleton-golden-autumn-orchard"],
    ["T01", "B17"],
    ["tobermory-12", "tobermory-hebridean-gin-1798"],
  ];
  const rank = (r) => (featured.includes(r.id) ? featured.indexOf(r.id) : 500);
  let section = "Collection",
    category = "All",
    display = [],
    detailList = [],
    current,
    curpic = 0;

  $("cover").innerHTML =
    '<img alt="Johnnie Walker Green Label at sunset" src="' +
    find("A07").images[0].pic +
    '"><span class="figurelabel"><span>Green Label by the lake</span><span>Apr 2022 ↗</span></span>';
  function tabs() {
    $("tabs").innerHTML = sections
      .map(
        (t, i) =>
          '<button data-tab="' +
          t +
          '" class="' +
          (section === t ? "active" : "") +
          '" aria-pressed="' +
          (section === t) +
          '">' +
          t +
          (i === 2 ? "" : "<sup>" + (i ? moments : library).length + "</sup>") +
          "</button>",
      )
      .join("");
  }
  const ticket =
    '<span class="ticket"><span class="micro">Munich · Jun 2025</span><b>The bill</b><span>Irish pub</span></span>';
  function card(r) {
    let im = r.images[0],
      multi = r.images.length > 1;
    return (
      '<button class="record" data-id="' +
      esc(r.id) +
      '"><span class="frame">' +
      (im
        ? '<img loading="lazy" class="ambient" alt="" src="' +
          im.pic +
          '"><img loading="lazy" class="front" alt="' +
          esc(r.title) +
          '" src="' +
          im.pic +
          '">'
        : ticket) +
      (multi ? '<span class="badge">1 / ' + r.images.length + "</span>" : "") +
      '</span><span class="row"><span class="kind">' +
      esc(r.category === "Moments" ? "Moment" : r.category) +
      '</span><span class="date">' +
      fmt(r.date) +
      "</span></span><h3>" +
      esc(r.title) +
      "</h3>" +
      (r.comment
        ? '<p class="cmt">' + esc(r.comment) + "</p>"
        : r.sub
          ? "<p>" + esc(r.sub) + "</p>"
          : "") +
      "</button>"
    );
  }
  function bars(pairs, by) {
    const max = Math.max(...pairs.map((x) => x[1]));
    return pairs
      .map(
        ([k, n]) =>
          '<button class="bar" data-by="' +
          by +
          '" data-key="' +
          esc(k) +
          '"><span>' +
          esc(k) +
          '</span><span class="track"><i style="width:' +
          (n / max) * 100 +
          '%"></i></span><b>' +
          n +
          "</b></button>",
      )
      .join("");
  }
  function stats() {
    let counts = groups
      .map((g) => [g, library.filter((x) => x.category === g).length])
      .filter((x) => x[1])
      .sort((a, b) => b[1] - a[1]);
    let years = [...new Set(library.map((x) => x.date.slice(0, 4)))]
      .sort()
      .reverse()
      .map((y) => [y, library.filter((x) => x.date.startsWith(y)).length]);
    return (
      '<div class="stat"><div><h2>By category</h2><p>' +
      library.length +
      " collection entries, including " +
      library.filter((x) => x.category === "Whisky").length +
      " for whisky. Select a row to see the photographs.</p>" +
      bars(counts, "cat") +
      "</div><div><h2>By photo year</h2><p>Each entry is counted once, in the year of its cover photograph.</p>" +
      bars(years, "year") +
      '</div></div><p class="explain">The ' +
      moments.length +
      " Moments are listed separately. Counts describe the archive and carry no information about quantities consumed.</p>"
    );
  }
  function norm(s) {
    return s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }
  function render() {
    tabs();
    let showStats = section === "Statistics";
    $("chooser").style.display = showStats ? "none" : "";
    $("filters").style.display = showStats ? "none" : "";
    if (showStats) {
      $("list").innerHTML = stats();
      return;
    }
    const isMom = section === "Moments",
      base = isMom ? moments : library;
    $("search").placeholder = isMom ? "Search moments" : "Search the collection";
    let q = norm($("search").value.trim()),
      order = $("sort").value;
    let photoYear = /^year:[0-9]{4}$/.test(q);
    display = base.filter(
      (r) =>
        (category === "All" || r.category === category) &&
        (photoYear
          ? r.date.startsWith(q.slice(5))
          : !q ||
            norm(
              [r.title, r.sub, r.category, r.keywords, r.note, r.comment, r.date, fmt(r.date)].join(
                " ",
              ),
            ).includes(q)),
    );
    display.sort((a, b) =>
      order === "featured"
        ? rank(a) - rank(b)
        : order === "az"
          ? a.title.localeCompare(b.title)
          : (order === "oldest" ? 1 : -1) * a.date.localeCompare(b.date),
    );
    $("filters").innerHTML =
      (isMom
        ? ""
        : ["All", ...groups]
            .map(
              (g) =>
                '<button data-cat="' +
                g +
                '" class="' +
                (g === category ? "active" : "") +
                '" aria-pressed="' +
                (g === category) +
                '">' +
                g +
                "</button>",
            )
            .join("")) +
      '<span aria-live="polite">' +
      display.length +
      " / " +
      base.length +
      " " +
      (isMom ? "moments" : "entries") +
      "</span>";
    $("list").innerHTML = display.length
      ? '<div class="grid ' +
        (isMom ? "scenegrid" : "") +
        '">' +
        display.map(card).join("") +
        "</div>"
      : '<div class="empty">No matches. <button data-tab="' +
        section +
        '">Reset filters</button></div>';
  }
  function go(tab, cat = "All", q = "") {
    const hash = tab === "Collection" ? "" : "#" + tab.toLowerCase();
    if (location.hash !== hash)
      history.replaceState(null, "", location.pathname + location.search + hash);
    section = tab;
    category = cat;
    $("search").value = q;
    $("sort").value = "featured";
    render();
    $("browse").scrollIntoView({ block: "start" });
  }
  function radar(profile) {
    const point = (j, r) => {
      let a = (j * Math.PI) / 3 - Math.PI / 2;
      return [144 + Math.cos(a) * r, 111 + Math.sin(a) * r];
    };
    const polygon = (points) => points.map((p) => p.join(",")).join(" ");
    let rings = [1, 2, 3, 4, 5]
      .map(
        (i) =>
          '<polygon stroke="var(--rule)" fill="none" points="' +
          polygon(axes.map((s, j) => point(j, i * 16))) +
          '"/>',
      )
      .join("");
    let names = axes
      .map((s, j) => {
        let [x, y] = point(j, 99);
        return (
          '<text text-anchor="middle" x="' +
          x +
          '" y="' +
          (y + 4) +
          '" fill="var(--ink)" font-size="12">' +
          esc(s) +
          "</text>"
        );
      })
      .join("");
    return (
      '<div class="radar"><div class="micro">Typical flavor profile</div><svg role="img" aria-label="' +
      esc(axes.map((k) => k + " " + profile[k] + " out of 5").join(", ")) +
      '" viewBox="0 0 288 222">' +
      rings +
      '<polygon fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.5" points="' +
      polygon(axes.map((s, j) => point(j, 16 * profile[s]))) +
      '"/>' +
      names +
      "</svg></div>"
    );
  }
  function openEntry(id, group) {
    current = find(id);
    let r = current;
    curpic = 0;
    detailList = group.includes(r) ? group : entries;
    $("pos").textContent =
      (r.category === "Moments" ? "Moment" : r.category) + "  /  " + fmt(r.date);
    let related = [...new Set(sets.filter((line) => line.includes(r.id)).flat())].filter(
      (x) => x !== id && find(x),
    );
    let plus = related.length
      ? '<div class="related"><div class="micro">Related entries</div>' +
        related
          .map((key) => '<button data-id="' + key + '">' + esc(find(key).title) + " ↗</button>")
          .join("") +
        "</div>"
      : "";
    $("detail").innerHTML =
      '<div><div class="plate" id="plate"></div><div id="pages"></div></div><div class="text"><h2>' +
      esc(r.title) +
      "</h2><p>" +
      esc(r.sub) +
      "</p>" +
      (r.comment ? "<blockquote>" + esc(r.comment) + "</blockquote>" : "") +
      (r.note ? "<p>" + esc(r.note) + "</p>" : "") +
      (r.rare ? "<p>Rarity &nbsp; " + r.rare + " / 5</p>" : "") +
      (r.profile ? radar(r.profile) : "") +
      (r.url
        ? '<a href="' +
          r.url +
          '" rel="noreferrer" target="_blank">View the original public photograph ↗</a>'
        : "") +
      plus +
      "</div>";
    frame();
    if (!$("box").open) $("box").showModal();
    $("box").scrollTop = 0;
  }
  function frame() {
    let imgs = current.images;
    $("plate").className = "plate";
    $("plate").innerHTML = imgs.length
      ? '<img src="' +
        imgs[curpic].pic +
        '" alt="' +
        esc(current.title) +
        '" title="Click to zoom">'
      : ticket;
    $("pages").innerHTML =
      imgs.length > 1
        ? '<div class="pages">' +
          imgs
            .map(
              (x, j) =>
                '<button class="' +
                (curpic === j ? "sel" : "") +
                '" data-pic="' +
                j +
                '">' +
                (current.id === "R01" ? ["Front label", "Back label"][j] : "View " + (j + 1)) +
                "</button>",
            )
            .join("") +
          "</div>"
        : "";
  }
  function step(d) {
    let j = detailList.indexOf(current);
    openEntry(detailList[(j + d + detailList.length) % detailList.length].id, detailList);
  }
  document.addEventListener("click", (e) => {
    if (e.target.matches("#plate img")) {
      $("plate").classList.toggle("zoom");
      return;
    }
    let b = e.target.closest("button");
    if (!b) return;
    let a = b.dataset;
    if (a.id) openEntry(a.id, display);
    if (a.tab) go(a.tab);
    if (a.cat) {
      category = a.cat;
      render();
    }
    if (a.by)
      go("Collection", a.by === "cat" ? a.key : "All", a.by === "year" ? "year:" + a.key : "");
    if (a.pic !== undefined) {
      curpic = Number(a.pic);
      frame();
    }
  });
  $("night").onclick = () => {
    const dark = document.documentElement.classList.toggle("night");
    try {
      localStorage.setItem("pref-theme", dark ? "dark" : "light");
    } catch {}
  };
  $("search").oninput = render;
  $("sort").onchange = render;
  $("close").onclick = () => $("box").close();
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  $("top").onclick = () => scrollTo(0, 0);
  $("box").onkeydown = (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  function readSection() {
    const tab = sections.find((t) => location.hash === "#" + t.toLowerCase());
    if (tab) go(tab);
    else render();
  }
  window.addEventListener("hashchange", readSection);
  readSection();
})();
