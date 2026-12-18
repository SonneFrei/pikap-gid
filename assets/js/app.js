(function () {
  "use strict";

  function replaceRoute(url) {
    try { history.replaceState(null, "", url) } catch { /* При открытии файла выбор остаётся на странице. */ }
  }
  const fmt = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
  const rub = (n) => fmt.format(Math.round(n)) + " ₽";
  const usd = (n) => "$" + fmt.format(Math.round(n));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Разборы: рубрики и список статей ---------- */
  const rubricsBox = document.getElementById("rubrics");
  if (rubricsBox && window.ARTICLES) {
    const RUB = window.ARTICLE_RUBRICS;
    const rubName = (id) => (RUB.find((r) => r.id === id) || {}).name || id;
    const listBox = document.getElementById("article-list");
    const count = (id) => window.ARTICLES.filter((a) => a.rubrics.includes(id)).length;
    const dateRu = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
    let current = new URLSearchParams(location.search).get("r");
    if (!RUB.some((r) => r.id === current) || !count(current)) current = null;

    const render = () => {
      rubricsBox.innerHTML = `<button type="button" class="rubric" data-r="" aria-pressed="${!current}"><b>Все</b><small>${window.ARTICLES.length}</small></button>` + RUB.map((r) => {
        const n = count(r.id);
        return `<button type="button" class="rubric" data-r="${esc(r.id)}" aria-pressed="${current === r.id}" ${n ? "" : "disabled"}>` +
          `<b>${esc(r.name)}</b><span>${esc(r.desc)}</span><small>${n || "скоро"}</small></button>`;
      }).join("");
      const items = window.ARTICLES.filter((a) => !current || a.rubrics.includes(current));
      listBox.innerHTML = items.map((a) =>
        `<a class="article-card" href="${esc(a.url)}">` +
        `<div class="meta">${a.rubrics.map((r) => `<span class="badge soon">${esc(rubName(r))}</span>`).join("")}<span>${esc(dateRu(a.date))}</span></div>` +
        `<h3>${esc(a.title)}</h3><p>${esc(a.lead)}</p></a>`
      ).join("") +
        (current ? `<p class="dim" style="margin:4px 0 0;font-size:14px">Показана рубрика «${esc(rubName(current))}». <a href="articles.html" data-r="">Все разборы</a></p>` : "");
      listBox.dispatchEvent(new Event("articleschange"));
    };
    const pick = (id) => {
      current = id && id !== current ? id : null;
      replaceRoute( current ? "?r=" + current : location.pathname);
      render();
      rubricsBox.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});
    };
    rubricsBox.addEventListener("click", (e) => { const b = e.target.closest("button[data-r]"); if (b && !b.disabled) pick(b.dataset.r); });
    listBox.addEventListener("click", (e) => { const a = e.target.closest("a[data-r]"); if (a) { e.preventDefault(); pick(null); } });
    render();

    const planned = window.ARTICLES_PLANNED || [];
    if (planned.length) {
      document.getElementById("planned-list").innerHTML = planned.map((p) =>
        `<li>${esc(p.title)}<small>${esc(rubName(p.rubric))}</small></li>`).join("");
      document.getElementById("planned").hidden = false;
    }
  }

  // Пометка «проверить»: раскрывается по клику и показывает, что именно сверяем
  const checkBadge = (note) =>
    `<details class="chk"><summary class="badge check">проверить</summary><span class="chk-note">${esc(note || "Источники расходятся — сверяем.")}</span></details>`;

  /* =========================================================
   * Страница моделей
   * ========================================================= */
  const modelsList = document.getElementById("models-list");
  if (modelsList) {
    modelsList.innerHTML = window.MODELS.map((m) => {
      const hp = m.engines.map((e) => e.hp);
      const hpRange = Math.min(...hp) === Math.max(...hp) ? Math.min(...hp) : `${Math.min(...hp)}–${Math.max(...hp)}`;
      const gvwr = m.gvwrKg[0] === m.gvwrKg[1] ? fmt.format(m.gvwrKg[0]) : `${fmt.format(m.gvwrKg[0])}–${fmt.format(m.gvwrKg[1])}`;
      const crosses = m.gvwrKg[1] > window.RULES.massLimitKg;
      return `
        <article class="model-card" id="${esc(m.id)}">
          <div>
            <div class="brand">${esc(m.brand)}</div>
            <h3>${esc(m.name)}</h3>
          </div>
          <p class="tagline">${esc(m.tagline)}</p>
          <div class="specs">
            <div class="spec"><small>Цена в США без доставки</small><b>${m.msrpFrom ? 'от '+usd(m.msrpFrom) : "с пробегом"}</b> ${m.msrpCheck ? checkBadge(m.msrpNote) : ""}</div>
            <div class="spec"><small>Мощность</small><b>${hpRange} hp</b></div>
            <div class="spec"><small>Полная масса в примерах</small><b>${gvwr} кг</b> ${m.gvwrCheck ? checkBadge(m.gvwrNote) : ""}</div>
            <div class="spec"><small>Порог 3,5 т</small><b>${crosses ? "может перейти ⚠️" : "в пределах"}</b></div>
          </div>
          <ul class="engines">
            ${m.engines.map((e) => `
              <li>
                <span>${esc(e.name)}${e.note ? `<span class="note">${esc(e.note)}</span>` : ""}</span>
                <span class="hp">${e.hp} hp</span>
              </li>`).join("")}
          </ul>
          <p class="dim" style="margin:0;font-size:13px">${esc(m.msrpNote)} ${esc(m.gvwrNote)}</p>
          <div class="foot">
            ${m.id==="ram-srt-trx"?'<a class="btn ghost" href="trx-srt.html">Обзор TRX SRT</a>':""}
            ${m.id==="ford-raptor-r"?'<a class="btn ghost" href="raptor-r.html">Обзор Raptor R</a>':""}
            ${m.id==="ram-1500"?'<a class="btn ghost" href="ram-1500.html">Обзор семейства</a>':""}
            <a class="btn" href="calculator.html?engine=${encodeURIComponent(m.engines[0].id)}">Рассчитать ввоз</a>
          </div>
        </article>`;
    }).join("");
  }

  /* =========================================================
   * Болячки (данные NHTSA)
   * ========================================================= */
  const issuesRoot = document.getElementById("issues-root");
  if (issuesRoot && window.NHTSA) {
    const GROUPS = [
      { id: "ram-1500", label: "Ram 1500", model: "ram-1500" },
      { id: "ram-trx", label: "RAM TRX", model: "ram-trx" },
      { id: "ford-f150", label: "Ford F-150", model: "ford-f150" },
      { id: "ford-raptor", label: "F-150 Raptor", model: "ford-raptor" },
      { id: "chevy-silverado", label: "Silverado 1500", model: "chevy-silverado" },
      { id: "gmc-sierra", label: "Sierra 1500", model: "gmc-sierra" }
    ];
    const NOTES = {
      "ram-1500": "В жалобах NHTSA часто указывает только «1500». Точно разделить все версии по комплектациям нельзя. Из отзывов исключены кампании, касающиеся только Classic.",
      "ram-trx": "Здесь собраны жалобы за 2021–2024 модельные годы с упоминанием TRX в тексте. Они также входят в статистику Ram 1500. Эти цифры нельзя переносить на TRX SRT 2027 года.",
      "ford-f150": "В статистику F-150 входят и жалобы с упоминанием Raptor. Применимость отзывной кампании зависит от конкретной машины. Проверь её по VIN.",
      "ford-raptor": "Это часть жалоб на F-150, в которых упомянут Raptor. Отдельно посчитать Raptor R по ним нельзя. Общие кампании смотрите на вкладке F-150.",
      "chevy-silverado": "Silverado и GMC Sierra — одна платформа с общими моторами и коробками. Проверяйте применимость каждой кампании по VIN.",
      "gmc-sierra": "Sierra и Chevrolet Silverado — одна платформа с общими моторами и коробками. Проверяйте применимость каждой кампании по VIN."
    };
    const tabs = document.getElementById("issues-tabs");
    tabs.innerHTML = GROUPS.map((g) =>
      `<button type="button" role="tab" id="issue-tab-${g.id}" aria-controls="issues-root" data-id="${g.id}">${esc(g.label)}</button>`).join("");

    const tr = (id) => (window.ISSUES_RU.recalls || {})[id];
    const yearsLabel = (ys) => {
      const s = [...ys].sort((a,b)=>a-b);
      return s.length > 1 && s[s.length-1]-s[0]===s.length-1 ? s[0]+"–"+s[s.length-1] : s.join(", ");
    };
    const recallUrl = (id) => `https://www.nhtsa.gov/recalls?nhtsaId=${encodeURIComponent(id)}`;

    const exported = window.NHTSA.generated.split("-").reverse().join(".");
    const priority = r => (r.parkIt || r.parkOutSide) ? 2 : tr(r.id)?.precaution ? 1 : 0;
    function reports(key) {
      const selected = window.OWNER_ACCOUNTS?.[key];
      if (!selected?.length) return "";
      const count = selected.length;
      const unit = count%10===1 && count%100!==11 ? "обращение" :
        count%10>=2 && count%10<=4 && !(count%100>=12 && count%100<=14) ? "обращения" : "обращений";
      return `<details class="owners under">
        <summary><span>Что рассказали владельцы <small>${count} ${unit}</small></span></summary>
        <p>Кратко пересказываем обращения из базы NHTSA. Это опыт конкретных людей. Причины неисправностей требуют проверки. Дата рядом с номером — день подачи жалобы в США.</p>
        <ol>${selected.map(o=>`<li>
          <div><span class="data-caption">${o.year} · модельный год</span><h3>${esc(o.title)}</h3></div>
          <div><p>${esc(o.text)}</p>
            <small><time datetime="${esc(o.filed)}">${esc(o.filed.split("-").reverse().join("."))}</time> ·
            <a target="_blank" rel="noopener noreferrer" href="https://api.nhtsa.gov/complaints/odinumber?odinumber=${encodeURIComponent(o.odi)}">NHTSA № ${esc(o.odi)} ↗</a></small>
          </div>
        </li>`).join("")}</ol>
      </details>`;
    }
    function recallItem(r) {
      const t = tr(r.id);
      const badges = [];
      if (t?.precaution) badges.push(`<span class="badge danger">${esc(t.precaution)}</span>`);
      if (r.parkIt) badges.push('<span class="badge danger">не ездить до ремонта</span>');
      if (r.parkOutSide) badges.push('<span class="badge danger">парковать на улице — риск возгорания</span>');
      return `
        <li class="recall" data-campaign="${esc(r.id)}">
          <div class="recall-head">
            <b>${esc(t ? t.title : window.ruComponent(r.component))}</b>
            ${badges.join(" ")}
          </div>
          ${t ? `<p>${esc(t.text)}</p>` : `<p class="dim">Узел: ${esc(window.ruComponent(r.component))}. Перевод готовится — подробности в оригинале.</p>`}
          <div class="recall-meta">
            ${r.years.length===1?"Модельный год":"Модельные годы"} ${esc(yearsLabel(r.years))} · кампания ${esc(r.id)}${r.date ? " · " + esc(r.date.replaceAll("/", ".")) : ""}
            · <a href="${recallUrl(r.id)}" target="_blank" rel="noopener">оригинал на NHTSA</a>
          </div>
        </li>`;
    }

    function render(id) {
      const g = GROUPS.find((x) => x.id === id) || GROUPS[0];
      const m = window.NHTSA.models[g.id];
      for (const tab of tabs.children) {
        const selected = tab.dataset.id === g.id;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected) issuesRoot.setAttribute("aria-labelledby", tab.id);
      }
      if (!m) { issuesRoot.innerHTML = '<p class="muted">Данных пока нет.</p>'; return; }

      const c = m.complaints;
      const maxComp = c.byComponent.length ? c.byComponent[0][1] : 1;
      const years = Object.entries(c.byYear);
      const maxYear = Math.max(1, ...years.map(([, v]) => v));

      const recalls = [...m.recalls].sort((a, b) =>
        priority(b) - priority(a) ||
        String(b.id).localeCompare(String(a.id)));
      const firstN = Math.max(8, recalls.filter(priority).length);
      const urgent = recalls.some(r => r.parkIt);
      const more = g.id === "ram-trx" ? ["ram-1500","Ram 1500"] :
        g.id === "ford-raptor" ? ["ford-f150","Ford F-150"] : null;

      issuesRoot.innerHTML = `
        <div class="alert warn source-note">
          <span class="data-caption">NHTSA · ${exported}</span>
          <span>${esc(NOTES[g.id])}</span>
        </div>
        <div class="grid cols-2" style="margin-top:16px">
          <section class="panel">
            <h2>На что жалуются чаще</h2>
            <p class="dim" style="font-size:13px">Доля жалоб, где упоминается узел. Одна жалоба может касаться нескольких узлов.</p>
            <ul class="comp-list">
              ${c.byComponent.slice(0, 10).map(([name, n]) => `
                <li>
                  <div class="comp-row"><span>${esc(window.ruComponent(name))}</span><b>${fmt.format(n)} · ${c.total ? Math.round((n / c.total) * 100) : 0}%</b></div>
                  <div class="comp-bar"><span style="width:${(n / maxComp) * 100}%"></span></div>
                </li>`).join("")}
            </ul>
          </section>
          <section class="panel">
            <h2>Жалобы по модельным годам</h2>
            <p class="dim" style="font-size:13px">У новых машин меньше срок наблюдения. Показаны годы, за которые есть жалобы.</p>
            <div class="year-bars">
              ${years.map(([y, v]) => `
                <div class="year-bar">
                  <span class="v">${fmt.format(v)}</span>
                  <span class="b" style="height:${Math.max(4, (v / maxYear) * 140)}px"></span>
                  <span class="y">${esc(y)}</span>
                </div>`).join("")}
            </div>
          </section>
        </div>

        ${reports(g.id)}
        <section class="panel" id="campaigns" tabindex="-1" aria-labelledby="campaign-title" style="margin-top:16px">
          <h2 id="campaign-title">Отзывные кампании</h2>
          <p class="vin-info">${urgent ? "Для части машин производитель рекомендует не ездить до ремонта. " : ""}Проверь свою машину <a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener">по VIN на сайте NHTSA ↗</a>.</p>
          ${recalls.length ? `
            <ul class="recalls">${recalls.slice(0, firstN).map(recallItem).join("")}</ul>
            ${recalls.length > firstN ? `
              <details class="more">
                <summary>Показать ещё ${recalls.length - firstN}</summary>
                <ul class="recalls">${recalls.slice(firstN).map(recallItem).join("")}</ul>
              </details>` : ""}
          ` : '<p class="muted">Отдельных кампаний с упоминанием этой версии в базе нет. Проверь общие кампании семейства.</p>'}
          ${more ? `<a class="more-link" data-family href="#${more[0]}">Общие кампании ${more[1]} ↗</a>` : ""}
        </section>

        <p class="dim" style="font-size:13px;margin-top:16px">
          <a href="https://www.nhtsa.gov/nhtsa-datasets-and-apis" target="_blank" rel="noopener">Выгрузка NHTSA от ${exported}</a>. Поиск по названиям моделей в США — ${esc(m.nhtsaNames.join(", ") || "—")}.
        </p>`;
      issuesRoot.dispatchEvent(new Event("issueschange"));
    }

    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-id]");
      if (!b) return;
      if (b.getAttribute("aria-selected") === "true") return;
      replaceRoute("#" + b.dataset.id);
      render(b.dataset.id);
    });
    const openTab = () => render(location.hash.slice(1) || GROUPS[0].id);
    window.addEventListener("hashchange", openTab);
    openTab();
  }

  /* =========================================================
   * Материал «Граница 3,5 т»: интерактивная проверка массы
   * ========================================================= */
  const massTool = document.getElementById("mass-tool");
  if (massTool) {
    const range = document.getElementById("mass-range");
    const numIn = document.getElementById("mass-num");
    const out = document.getElementById("mass-result");
    const presets = [
      { label: "F-150 Raptor 802A · 2027", kg: 3357 },
      { label: "Ram 1500 Limited · 2026", kg: 3221 },
      { label: "Порог для категории B", kg: 3500 },
      { label: "Raptor R 803A · 2026", kg: 3402 },
      { label: "Ram TRX SRT · 2027", kg: 3538 }
    ];
    const presetBox = document.getElementById("mass-presets");
    presetBox.innerHTML = presets.map((p, i) => `<button type="button" data-i="${i}">${esc(p.label)} · ${fmt.format(p.kg)} кг</button>`).join("");

    const item = (state, title, text) => `
      <li class="mi ${state}">
        <span class="mi-icon" aria-hidden="true">${state === "ok" ? "✓" : state === "bad" ? "✕" : "?"}</span>
        <div><b>${title}</b>${text ? `<span>${text}</span>` : ""}</div>
      </li>`;

    function update(kg, from) {
      kg = Number(kg);
      if (from !== "range") range.value = Math.min(Math.max(kg, +range.min), +range.max);
      if (from !== "num") numIn.value = kg;
      [...presetBox.children].forEach((b) => b.setAttribute("aria-pressed", String(presets[+b.dataset.i].kg === kg)));
      if (!Number.isInteger(kg) || kg < 1500 || kg > 8000) {
        out.innerHTML = `<div class="mass-verdict warn"><b>Введите РММ из СТС или ПТС.</b> Допустимы целые значения от 1 500 до 8 000 кг.</div>`;
        return;
      }

      const over = kg > 3500;
      const margin = 3500 - kg;
      const row = window.utilRow(kg);
      const items = [];

      items.push(over
        ? item("bad", `Права: нужна категория ${kg > 7500 ? "C" : "C1 или C"}`, "С категорией B за руль садиться нельзя — это езда без прав нужной категории.")
        : item("ok", "Права: достаточно категории B", ""));
      items.push(over
        ? item("bad", "Знак 3.4 без цифры ограничивает проезд", "Сверьте указанную на знаке массу и исключения из ПДД. За первое нарушение в Москве и Петербурге штраф 7 500 ₽, в других регионах 5 000 ₽.")
        : item("ok", "Под знак 3.4 без цифры — можно", "Знак без цифры запрещает проезд только грузовикам тяжелее 3,5 т. Если на знаке есть табличка или цифра — смотрите её."));
      items.push(over
        ? item("bad", "Скорость: не больше 70 км/ч за городом и 90 на автомагистрали", "Как у грузовика (п. 10.3 ПДД).")
        : item("ok", "Скорость как у легковых: до 90 км/ч за городом, до 110 на автомагистрали", "п. 10.3 ПДД"));
      if (over) items.push(item("bad", "На автомагистрали — не дальше второй полосы", "Штраф 1 000 ₽ (КоАП 12.11)."));
      items.push(over
        ? item("bad", "Стоянка во дворах (жилая зона) — только в специально обозначенных местах", "п. 17.2 ПДД.")
        : item("ok", "Ограничение по массе из п. 17.2 ПДД не действует", ""));
      if (kg > 2500) items.push(item("bad", "При трёх полосах и более в одном направлении крайняя левая доступна только для поворота налево или разворота", "Для грузовика с РММ свыше 2,5 т по п. 9.4 ПДД."));
      items.push(item("check", "Въезд в центр Москвы", over
        ? `Грузовикам тяжелее 3,5 т внутри МКАД нужен пропуск днём и ночью. Подробнее — в разборе <a href="pickup-city.html">«Пикап в Москве»</a>.`
        : `Днём внутри ТТК нельзя грузовикам грузоподъёмностью больше 1 т (разрешённая масса минус масса без нагрузки). Проверьте свою машину в разборе <a href="pickup-city.html">«Пикап в Москве»</a>.`));
      items.push(kg <= 5000
        ? item(over ? "check" : "ok", `Утильсбор за новый грузовик в ${row.year} году — ${rub(row.new)}`,
          over ? `Строка «${row.label}» — на ${rub(row.new - window.utilRow(3500).new)} больше, чем до 3,5 т. Для легковых автомобилей действует отдельная шкала.` : `Строка «${row.label}».`)
        : item("check", "Утильсбор", "Больше 5 т — другие ставки, вне этого расчёта."));

      out.innerHTML = `
        <div class="mass-verdict ${over ? "bad" : margin <= 150 ? "warn" : "ok"}">
          ${over
            ? `<b>${fmt.format(kg)} кг — это больше 3,5 т на ${fmt.format(-margin)} кг.</b> Проверьте категорию прав и ограничения на маршруте.`
            : margin <= 150
              ? `<b>${fmt.format(kg)} кг — в пределах 3,5 т, но запас всего ${fmt.format(margin)} кг.</b> Ориентируйтесь на документы именно этой машины.`
              : `<b>${fmt.format(kg)} кг — в пределах 3,5 т</b> (запас ${fmt.format(margin)} кг).`}
        </div>
        <ul class="mass-items">${items.join("")}</ul>`;
    }

    range.addEventListener("input", () => update(range.value, "range"));
    numIn.addEventListener("input", () => update(numIn.value, "num"));
    presetBox.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (b) update(presets[+b.dataset.i].kg);
    });
    update(3538);
  }

  /* =========================================================
   * Материал «Пикап в Москве»: грузоподъёмность по СТС
   * ========================================================= */
  const cityTool = document.getElementById("city-tool");
  if (cityTool) {
    const rmmIn = document.getElementById("city-rmm");
    const curbIn = document.getElementById("city-curb");
    const out = document.getElementById("city-result");
    const kg = (n) => fmt.format(n) + " кг";
    const item = (state, title, text) => `
      <li class="mi ${state}">
        <span class="mi-icon" aria-hidden="true">${state === "ok" ? "✓" : state === "bad" ? "✕" : "?"}</span>
        <div><b>${title}</b>${text ? `<span>${text}</span>` : ""}</div>
      </li>`;

    function update() {
      const rmm = rmmIn.valueAsNumber;
      const curb = curbIn.valueAsNumber;
      if (!Number.isInteger(rmm) || !Number.isInteger(curb) || !rmmIn.validity.valid || !curbIn.validity.valid || curb >= rmm) {
        out.innerHTML = `<div class="mass-verdict warn"><b>Проверьте цифры.</b> Разрешённая максимальная масса должна быть больше массы без нагрузки. У полноразмерных пикапов это обычно около 2 700–3 600 кг и 2 000–2 800 кг.</div>`;
        return;
      }
      const payload = rmm - curb;
      const overTon = payload > 1000;
      const heavy = rmm > 3500;
      const items = [];

      items.push(overTon
        ? item("bad", "С 7:00 до 23:00 действует ограничение на ТТК и внутри кольца", `Грузоподъёмность ${kg(payload)} больше 1 000 кг. Ночью, с 23:00 до 7:00, это ограничение не действует.`)
        : item("ok", "Лимит грузоподъёмности для ТТК соблюдён", payload > 950
          ? `Грузоподъёмность ${kg(payload)} — в пределах тонны, но запас всего ${kg(1000 - payload)}. Сверьте цифры с документами ещё раз.`
          : `Грузоподъёмность ${kg(payload)} — не больше 1 000 кг.`));
      items.push(heavy
        ? item("bad", "Внутри МКАД и по МКАД — только с пропуском, днём и ночью", `Разрешённая масса ${kg(rmm)} больше 3 500 кг. Потребуются права ${rmm<=7500?'C1 или C':'C'}.`)
        : item("ok", "Порог по массе для пропуска на МКАД не превышен", `Разрешённая масса ${kg(rmm)} — не больше 3 500 кг.`));
      items.push(heavy
        ? item("bad", "Знак 3.4 без цифры ограничивает проезд", "Проверьте массу на знаке и применимые исключения. Штраф в Москве — 7 500 ₽, повторно — 10 000 ₽.")
        : item("check", "Знак 3.4 без цифры — можно, с цифрой — сравните", `Если на знаке масса меньше ${kg(rmm)}, проезд запрещён. Штраф в Москве — 7 500 ₽.`));
      if (rmm > 2500) items.push(item("check", "Въезд в жилые районы с грузового каркаса — смотрите на знак",
        "Учитывайте знак, таблички и цель поездки. Условия проезда жителей и обслуживания района у знаков 3.2 и 3.4 различаются."));
      items.push(item("check", "Экологический класс — смотрите ПТС", "Внутри ТТК нужен класс не ниже 3, между МКАД и ТТК — не ниже 2."));

      const verdict = overTon
        ? `<div class="mass-verdict bad"><b>Грузоподъёмность ${kg(payload)} — больше тонны.</b> Для проезда по ТТК и внутри него днём нужно проверить пропуск или основание для исключения.${heavy ? " А из-за разрешённой массы больше 3,5 т внутри МКАД нужен пропуск." : ""}</div>`
        : heavy
          ? `<div class="mass-verdict bad"><b>Разрешённая масса ${kg(rmm)} — больше 3,5 т.</b> Грузоподъёмность ${kg(payload)} в пределах тонны, для МКАД и территории внутри нужен пропуск. Проверьте категорию прав.</div>`
          : `<div class="mass-verdict ${payload > 950 ? "warn" : "ok"}"><b>Грузоподъёмность ${kg(payload)} — не больше тонны.</b> Ограничение для центра по грузоподъёмности вас не касается.</div>`;
      out.innerHTML = `${verdict}<ul class="mass-items">${items.join("")}</ul>`;
    }

    rmmIn.addEventListener("input", update);
    curbIn.addEventListener("input", update);
    update();
  }

  /* =========================================================
   * Разбор «Ram 1500: какие пакеты брать»: выбор версии
   * ========================================================= */
  const trimPicker = document.getElementById("trim-picker");
  if (trimPicker && window.RAM_TRIMS) {
    const view = document.getElementById("trim-view");
    const TRIMS = [...window.RAM_TRIMS].sort((a, b) => a.price - b.price);
    const usd = (n) => "$" + fmt.format(n);
    const GROUP_BADGE = { take: "ok", want: "check", task: "soon", skip: "danger" };

    trimPicker.innerHTML = TRIMS.map((t) => `
      <button type="button" class="rubric" data-id="${t.id}" aria-pressed="false">
        <b>${esc(t.name)}</b><small>${t.id==='rumblebee'?'5,7 л ':''}от ${usd(t.price)}</small>
      </button>`).join("");

    const pkgCard = (p, group) => `
      <article class="pkg">
        <div class="pkg-head"><h3>${esc(p.name)}</h3><span class="badge ${GROUP_BADGE[group.id]}">${esc(group.name.toLowerCase())}</span></div>
        ${p.only ? `<p class="pkg-where">${esc(p.only)}</p>` : ""}
        <p>${esc(p.what)}</p>
        <p class="pkg-why">${esc(p.why)}</p>
      </article>`;

    function render(id,edition) {
      const t = TRIMS.find((x) => x.id === id) || TRIMS[0];
      [...trimPicker.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === t.id)));
      const chosen=ramChoice(t.id,edition||new URLSearchParams(location.search).get('bee'));
      const {bee,labels,motors}=chosen;
      const cab=new URLSearchParams(location.search).get('cab');
      const query=chosen.query+(ramConfig.cabsFor(t.id,bee?.id).includes(cab)?'&cab='+cab:'');
      document.getElementById('back-family').href='ram-1500.html?'+query+'#versions';
      const link='calculator.html?engine='+(bee?'':'invoice-')+motors[0].id+'&from=packages&'+query;
      document.getElementById('invoice-link').href=link;
      const pk = window.RAM_PKGS;
      const stdPkgs = pk.filter((p) => p.avail[t.id] === "S" && !p.option).map((p) => p.name);
      const groups = window.RAM_GROUPS.map((g) => {
        const items = pk.filter((p) => p.avail[t.id] === "O" && p.group === g.id);
        if (!items.length) return "";
        return `
          <div class="trim-group trim-${g.id}">
            <h3>${esc(g.name)} <span>${items.length}</span></h3>
            <p class="dim">${esc(g.desc)}</p>
            <div class="pkg-list">${items.map((p) => pkgCard(p, g)).join("")}</div>
          </div>`;
      }).join("");

      view.innerHTML = `
        <div class="trim-card">
          <div class="trim-title"><h2>${esc(t.name)}</h2><b>${bee&&bee.id!=="57"?"Цена по счёту":"от "+usd(t.price)}</b></div>
          ${!bee||bee.id==="57"?`<small class="supplier-note">${supplierNotice}</small>`:""}
          ${bee ? `<div class="bee-switch" role="group" aria-label="Исполнение Rumble Bee">
            ${ramConfig.bees.map(b=>`<button type="button" aria-pressed="${bee===b}" data-bee="${b.id}">${esc(b.short)}</button>`).join("")}
          </div>` : ""}
          <p class="trim-who">${esc(bee?bee.pitch:t.who)}</p>
          <dl class="trim-facts">
            <div><dt>${bee?esc(bee.name):'Базовый мотор'}</dt><dd>${esc(labels[0])}</dd></div>
            ${labels.length>1?`<div><dt>На выбор</dt><dd>${labels.slice(1).map(esc).join('<br>')}</dd></div>`:''}
            <div><dt>Кабина и привод</dt><dd>${esc(t.body)}</dd></div>
          </dl>
          <h3>Уже в базе</h3>
          <ul class="facts">
            ${bee?`<li>${esc(bee.base)}</li>`:''}
            ${t.std.map((s) => `<li>${esc(s)}</li>`).join("")}
            ${stdPkgs.length ? `<li>Пакеты в стандарте: ${esc(stdPkgs.join(", "))}</li>` : ""}
          </ul>
          <h3>Выбор редакции</h3>
          <p class="pkg-advice">${esc((bee||t).pick)}</p>
          <div class="package-links"><a href="${link}" class="invoice">${bee?.id==='57'?'Смета по каталогу Ram':'Смета по своей цене'} ↗</a>
          <a href="ram-1500.html?${query}#dimensions">Примерить к гаражу ↗</a></div>
          ${t.notes.length ? `<div class="alert warn trim-notes">${t.notes.map((n) => `<p>${n}</p>`).join("")}</div>` : ""}
        </div>
        ${groups || `<p class="muted">Заводских пакетов для этой версии почти нет — всё основное уже в цене.</p>`}`;
    }

    view.addEventListener('click',e=>{
      const selected=e.target.closest('[data-bee]');
      if(!selected)return;
      const url=new URL(location.href);
      url.searchParams.set('trim','rumblebee');
      url.searchParams.set('bee',selected.dataset.bee);
      url.searchParams.delete('cab');
      replaceRoute(url);
      render('rumblebee',selected.dataset.bee);
      view.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    });
    trimPicker.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-id]");
      if (!b) return;
      const url = new URL(location.href);
      url.searchParams.set("trim", b.dataset.id);
      url.searchParams.delete("cab");
      if(b.dataset.id!=="rumblebee")url.searchParams.delete("bee");
      replaceRoute( url);
      render(b.dataset.id);
      if (window.innerWidth < 700) view.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth', block: "start" });
    });
    render(new URLSearchParams(location.search).get("trim") || "bighorn");
  }

  /* =========================================================
   * Сравнения лоб в лоб
   * ========================================================= */
  const compareRoot = document.getElementById("compare-root");
  if (compareRoot) {
    const R = window.RULES;

    const NHTSA_OF = {
      "ram-1500": "ram-1500", "ram-trx": "ram-trx", "ram-srt-trx": "ram-1500",
      "ford-f150": "ford-f150", "ford-raptor": "ford-raptor", "ford-raptor-r": "ford-raptor",
      "chevy-silverado": "chevy-silverado", "gmc-sierra": "gmc-sierra"
    };
    // Число отзывных кампаний и годы — из той же выгрузки NHTSA, что и таблица (обновляется раз в месяц)
    const nhRec = (id) => ((window.NHTSA && window.NHTSA.models[id]) || { recalls: [] }).recalls.length;
    const nhYears = (id) => { const m = window.NHTSA && window.NHTSA.models[id]; return m ? `${m.years[0]}–${m.years[1]}` : ""; };
    const PAIRS = [
      {
        a: "ram-1500", b: "ford-f150", title: "Ram 1500 vs F-150",
        points: [
          "В 2027 модельном году Ford F-150 XL стоит от $40 155, а Ram 1500 Tradesman — от $42 575. Цены без доставки до дилера. У Ford есть V6 на 3,0 и 3,5 л, V8 на 5,0 л и гибрид PowerBoost.",
          "Для примеров по коду 8704 до трёх лет пошлина у F-150 с мотором 2,7 л составляет 15%, с мотором 3,0 л — 12,5%. Для гибридов нужно отдельно подтвердить код.",
          "У Ram 1500 есть две рядные «шестёрки» Hurricane на 420 и 540 hp. Отдельно стоят дорожные Rumble Bee с V8 мощностью от 395 до 777 hp.",
          "У RHO из нашей сметы полная масса 3 538 кг. У F-150 PowerBoost из примера — 3 357 кг. Проверь разрешённую максимальную массу конкретной машины в ЭПТС.",
          `У F-150 в базе NHTSA ${nhRec("ford-f150")} кампаний, у Ram 1500 — ${nhRec("ram-1500")} за ${nhYears("ford-f150")} модельные годы. Без данных о числе машин судить о надёжности по этим цифрам нельзя.`
        ]
      },
      {
        a: "ram-srt-trx", b: "ford-raptor-r", featured: true, title: "TRX SRT vs Raptor R",
        points: [
          "У TRX SRT 777 hp, у Raptor R 720 hp. Стартовая цена TRX 2027 без доставки составляла $99 995. На наклейке Raptor R 2027 (VIN …A05604) базовый пикап и пакет 803A без доставки и прочих опций стоят $112 370.",
          "На заводских наклейках Raptor R 2026 и 2027 годов указана полная масса 7 500 lb (около 3 402 кг). У нового TRX Ram указывает 7 800 lb ≈ 3 538 кг. Если в ЭПТС у грузового пикапа такая же РММ, категория B не подойдёт. Учитывай также знак 3.4 и другую строку утильсбора.",
          "Поэтому до покупки проверьте строку «Разрешённая максимальная масса» в ПТС: для этой пары она важнее, чем 57 hp разницы.",
          "Ширина обоих пикапов без зеркал около 2,2 м. До оплаты уточни у перевозчика размеры проёма, способ погрузки и стоимость доставки.",
          "Для TRX SRT и Raptor R мы не нашли сопоставимой отдельной статистики NHTSA. Жалобы на всё семейство нельзя приписывать конкретной комплектации."
        ]
      },
      {
        a: "chevy-silverado", b: "gmc-sierra", title: "Silverado vs Sierra",
        points: [
          "В 2027 году у Silverado и Sierra общие моторы — TurboMax 2,7, новые V8 5,7 и 6,6 и дизель Duramax 3,0. До 2026 модельного года включительно бензиновые V8 были объёмом 5,3 и 6,2 л.",
          "Разница в дизайне и оснащении. Например, у Sierra Denali Ultimate салон отделан деревом и кожей. Стартовая цена Crew Cab 2027 с доставкой до дилера — $87 895.",
          "В расчётах для новых грузовых пикапов по коду 8704 пошлина на Duramax 3,0 составляет 10%, на бензиновые версии — 12,5–15%.",
          "Если смотрите V8 6,2 л 2021–2024 годов, обязательно проверьте по VIN отзывную кампанию 25V274 — дефект шатунов и коленвала, двигатель может разрушиться.",
          "Стартовые цены близки: $38 600 у Silverado WT и $39 300 у Sierra (2027 модельный год, без доставки до дилера, по сайтам Chevrolet и GMC). С 2027 года это новое поколение обеих машин."
        ]
      }
    ];

    // Тот же срез и те же допущения, что в полном калькуляторе.
    function estimate(m) {
      const e = benchmark.rows.find(v => v.id === m.engines[0].id);
      if (!e?.usd) return "Нет исходной цены";
      const result = importRules.calculate(e, importRules.params(e));
      return `<a href="calculator.html?engine=${encodeURIComponent(e.id)}">${rub(result.total)}</a><br><small>${esc(e.trim)} · ${e.my}<br>${esc(e.name)}</small>`;
    }
    const dutyLabels = m => [...new Set(m.engines.map(eng => {
      const v = benchmark.rows.find(e => e.id === eng.id);
      return v ? importRules.dutyRule(v, "lt3").pct + "%" : "Уточнить";
    }))].join(" / ");

    const selA = document.getElementById("cmp-a");
    const selB = document.getElementById("cmp-b");
    const opts = window.MODELS.map((m) => `<option value="${esc(m.id)}">${esc(m.brand + " " + m.name)}</option>`).join("");
    selA.innerHTML = opts; selB.innerHTML = opts;

    const chips = document.getElementById("pair-chips");
    chips.innerHTML = PAIRS.map((p, i) => `<button type="button" data-pair="${i}">${esc(p.title)}</button>`).join("") +
      '<button type="button" data-pair="custom">Свои две модели</button>';

    function row(label, va, vb, win) {
      // win: "a" | "b" | null — подсветка того, кто выигрывает
      return `
        <tr>
          <th scope="row">${label}</th>
          <td class="${win === "a" ? "win" : ""}">${va}</td>
          <td class="${win === "b" ? "win" : ""}">${vb}</td>
        </tr>`;
    }
    const better = (a, b, lowerIsBetter) => {
      if (a == null || b == null || a === b) return null;
      return (lowerIsBetter ? a < b : a > b) ? "a" : "b";
    };

    const incoming = new URLSearchParams(location.search);
    const from = incoming.get('from');
    const price = incoming.get('price');
    const returnParam = (['family','limited','dimensions','trx','raptor','duel'].includes(from) ? '&from='+from : '') +
      (from==='raptor' && ['us26','us27','ru'].includes(price) ? '&price='+price : '');
    const dialog = document.getElementById("pairDialog");
    const priceTab = location.hash === "#spec" && ["general","self"].includes(incoming.get("mode")) ? incoming.get("mode") : "";
    const featured = PAIRS.find(p => p.featured);
    let selection, draft;
    function markPair(pair) {
      for (const button of chips.children) {
        button.setAttribute("aria-pressed", String(button.dataset.pair === (pair ? String(PAIRS.indexOf(pair)) : "custom")));
      }
    }

    function render(aId, bId, pair) {
      // В развороте и справочной таблице Ram всегда слева, даже при входе из обзора Ford.
      const A = window.findModel(pair?.featured ? pair.a : aId);
      const B = window.findModel(pair?.featured ? pair.b : bId);
      if (!A || !B) return;
      const previous = selection;
      selection = draft = {aId, bId, pair};
      selA.value = aId; selB.value = bId;
      markPair(pair);
      if (dialog.open) dialog.close();

      const eA = estimate(A), eB = estimate(B);
      const hpMax = (m) => Math.max(...m.engines.map((e) => e.hp));
      const hpRange = (m) => { const h = m.engines.map((e) => e.hp); return Math.min(...h) === Math.max(...h) ? `${Math.min(...h)}` : `${Math.min(...h)}–${Math.max(...h)}`; };
      const margin = (m) => R.massLimitKg - m.gvwrKg[1];
      const massCell = (m) => {
        const mg = margin(m);
        const range = m.gvwrKg[0] === m.gvwrKg[1] ? fmt.format(m.gvwrKg[0]) : `${fmt.format(m.gvwrKg[0])}–${fmt.format(m.gvwrKg[1])}`;
        return `${range} кг${m.gvwrCheck ? " " + checkBadge(m.gvwrNote) : ""}<br><small>${mg >= 0 ? `запас до 3,5 т: ${fmt.format(mg)} кг` : `<span class="neg">может превышать 3,5 т на ${fmt.format(-mg)} кг</span>`}</small>`;
      };
      const license = (m) => m.gvwrKg[1] > R.massLimitKg
        ? (m.gvwrKg[0] > R.massLimitKg ? "C1 или C" : "B, C1 или C по РММ в ЭПТС")
        : "B";
      const nh = (m) => window.NHTSA && window.NHTSA.models[NHTSA_OF[m.id]];
      const complaintsCell = (m) => {
        if (m.id==="ram-srt-trx") return "Пока нет отдельной выборки за 2027 год";
        const d = nh(m);
        if (!d) return "—";
        const top = d.complaints.byComponent.slice(0, 3).map(([n]) => window.ruComponent(n)).join(", ");
        const derived = NHTSA_OF[m.id] === "ram-trx" || NHTSA_OF[m.id] === "ford-raptor";
        const n = d.complaints.total, n10 = n % 10, n100 = n % 100;
        const word = n10 === 1 && n100 !== 11 ? "жалоба" : n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14) ? "жалобы" : "жалоб";
        return `${derived ? "мало данных: " : ""}${esc(top)}<br><small>${fmt.format(n)} ${word}${derived ? " с упоминанием "+(m.id==="ram-trx"?"TRX":"Raptor") : ""}</small>`;
      };
      const recallsCell = (m) => {
        if (m.id==="ram-srt-trx") return "Нет отдельной выборки";
        const d = nh(m);
        if(!d) return "—";
        const label = m.id==="ram-trx" ? "упоминания TRX" : NHTSA_OF[m.id]==="ford-raptor" ? "упоминания Raptor" : "по семейству";
        return fmt.format(d.recalls.length)+"<br><small>"+label+" · "+d.years.join("–")+"</small>";
      };
      const hasDiesel = (m) => m.engines.some((e) => e.fuel === "diesel");

      compareRoot.innerHTML = `
        <div class="table-wrap">
          <table class="cmp">
            <thead>
              <tr><th></th>
                <th><span class="brand">${esc(A.brand)}</span>${esc(A.name)}</th>
                <th><span class="brand">${esc(B.brand)}</span>${esc(B.name)}</th>
              </tr>
            </thead>
            <tbody>
              ${row("Цена в США от", A.msrpFrom ? usd(A.msrpFrom) : "с пробегом", B.msrpFrom ? usd(B.msrpFrom) : "с пробегом", better(A.msrpFrom, B.msrpFrom, true))}
              ${row("Пример ввоза<br><small>Неполная смета, личный ввоз</small>", eA, eB, null)}
              ${row("Мощность, hp", hpRange(A), hpRange(B), better(hpMax(A), hpMax(B), false))}
              ${row("Моторы", A.engines.map((e) => esc(e.name)).join("<br>"), B.engines.map((e) => esc(e.name)).join("<br>"), null)}
              ${row("Дизель", hasDiesel(A) ? "есть" : "нет", hasDiesel(B) ? "есть" : "нет", null)}
              ${row("Пошлина для новой", dutyLabels(A), dutyLabels(B), null)}
              ${row("Полная масса в примерах", massCell(A), massCell(B), better(margin(A), margin(B), false))}
              ${row("Права", license(A), license(B), null)}
              ${row("На что жалуются<br><small>по жалобам NHTSA</small>", complaintsCell(A), complaintsCell(B), null)}
              ${row("Отзывных кампаний<br><small>разные объёмы выборок</small>", recallsCell(A), recallsCell(B), null)}
            </tbody>
          </table>
        </div>
        <p class="dim" style="font-size:13px;margin:10px 0 0">
          Цены от — без доставки до дилера. Сметы на ${calculationDate} составлены для конкретных примеров. Полная масса и категория прав зависят от версии и документов. ${supplierNotice}
        </p>

        ${pair ? `
          <section class="panel" style="margin-top:16px">
            <h2>Разбор: ${esc(pair.title)}</h2>
            <ul class="points">${pair.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          </section>` : ""}

        <div class="grid cols-2" style="margin-top:16px">
          ${[A, B].map((m) => `
            <div class="card">
              <div class="top"><span class="num">${esc(m.brand)}</span></div>
              <h3>${esc(m.name)}</h3>
              <p>${esc(m.tagline)}</p>
              <div class="foot" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
                <a class="btn" style="padding:10px 16px;font-size:14px" href="calculator.html?engine=${encodeURIComponent(m.engines[0].id)}">Посчитать</a>
                <a class="btn ghost" style="padding:10px 16px;font-size:14px" href="issues.html#${encodeURIComponent(NHTSA_OF[m.id])}">Болячки</a>
              </div>
            </div>`).join("")}
        </div>`;

      // Адрес возврата определяется парой и разделом. Данные сметы остаются в калькуляторе.
      const models = new URLSearchParams({a:aId, b:bId});
      const context = new URLSearchParams(models);
      context.set("from", "compare");
      const back = new URLSearchParams(returnParam.slice(1));
      if (back.has("from")) context.set("via", back.get("from"));
      if (back.has("price")) context.set("view", back.get("price"));
      for (const link of compareRoot.querySelectorAll('a[href^="calculator.html?"]')) {
        link.href += "&" + context;
      }
      if (!previous && priceTab && pair?.featured) models.set("mode", priceTab);
      replaceRoute("?" + models + returnParam + (previous ? "" : location.hash));
      compareRoot.dispatchEvent(new CustomEvent("compare:change", {detail:{
        featured: !!pair?.featured,
        first: !previous,
        context: context.toString(),
        priceTab: !previous && priceTab,
        title: `Сравнение ${A.brand} ${A.name} и ${B.brand} ${B.name}`
      }}));
    }

    const findPair = (a, b) => PAIRS.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));

    chips.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-pair]");
      if (!btn) return;
      if (btn.dataset.pair === "custom") { selA.focus(); return; }
      const p = PAIRS[+btn.dataset.pair];
      render(p.a, p.b, p);
    });

    // Пока окно открыто, меняем только предварительный выбор.
    function changePair(event) {
      if (selA.value === selB.value) {
        if (event.target === selA) selB.value = draft.aId;
        else selA.value = draft.bId;
      }
      const pair = findPair(selA.value, selB.value);
      if (dialog.open) {
        draft = {aId:selA.value, bId:selB.value};
        markPair(pair);
      }
      else render(selA.value, selB.value, pair);
    }
    selA.addEventListener("change", changePair);
    selB.addEventListener("change", changePair);
    dialog.addEventListener("close", () => {
      draft = selection;
      selA.value = selection.aId; selB.value = selection.bId;
      markPair(selection.pair);
    });
    document.getElementById("compare-form").addEventListener("submit", event => {
      event.preventDefault();
      render(selA.value, selB.value, findPair(selA.value, selB.value));
    });

    const qa = incoming.get("a"), qb = incoming.get("b");
    if (qa && qb && qa !== qb && window.findModel(qa) && window.findModel(qb)) render(qa, qb, findPair(qa, qb) || null);
    else render(featured.a, featured.b, featured);
  }

})();
