#!/usr/bin/env python3
"""
Выгрузка жалоб владельцев и отзывных кампаний из публичной базы NHTSA (США)
для «Полтонны».

Требуются Python 3.12 и Node.js. Перед записью проверяем, что не потерялись
кампании и предупреждения и что для них есть русский текст в assets/js/issues-ru.js.
Если проверка не прошла, прежняя сводка остаётся на месте.

Запуск из корня репозитория
    python3 scripts/nhtsa_fetch.py

    python3 scripts/nhtsa_fetch.py --from-raw   # только пересобрать сводку, без скачивания

Результат:
    scripts/out/nhtsa_raw.json      — сырые данные (в git не попадают)
    assets/data/nhtsa.js            — сводка для сайта (window.NHTSA)

API: https://api.nhtsa.gov — бесплатно, без ключа.
"""
import json
import os
import urllib.error
from tempfile import TemporaryDirectory
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT.parent / "local-site" if ROOT.name == "local-tools" else ROOT
RAW_DIR = Path.home() / "Library" / "Caches" / "Poltonny" if SITE != ROOT else ROOT / "scripts" / "out"
OUT_RAW = Path(os.environ.get("NHTSA_RAW", RAW_DIR / "nhtsa_raw.json"))
OUT_JS = SITE / "assets" / "data" / "nhtsa.js"
API = "https://api.nhtsa.gov"

# Модельные годы: с 2021 по «следующий» — новый модельный год в США выходит летом-осенью
# предыдущего календарного года (2027 MY — с середины 2026). Не вписывать конечный год руками:
# так в ноябре 2026 сайт показывал только 2021–2025.
FIRST_YEAR = 2021
YEARS = range(FIRST_YEAR, date.today().year + 2)

# Группы моделей. complaints_re — по каким названиям из базы жалоб собирать;
# recall_re — по каким названиям собирать отзывные кампании (в той базе они другие).
#
# ВАЖНО: в базе жалоб NHTSA все варианты RAM 1500 (Crew/Quad Cab, TRX, RHO и даже
# старый 1500 Classic) лежат под общим productModel «1500». Отдельно их не выделить.
# Поэтому TRX и Raptor берём как «подмножество» родительской модели: только жалобы,
# где модель прямо названа в тексте (derive_from + text_filter).
GROUPS = [
    {
        "id": "ram-1500", "make": "RAM", "years": YEARS,
        "complaints_re": r"^(RAM )?1500( (CREW|QUAD|REGULAR) CAB)?( RHO| TRX)?$",
        "recall_models": ["1500", "RAM 1500"], "recall_re": r"^(RAM )?1500\b", "recall_exclude": r"CLASSIC",
    },
    {
        "id": "ram-trx", "derive_from": "ram-1500", "text_filter": r"\bTRX\b", "years": range(2021, 2025),
    },
    {
        "id": "ford-f150", "make": "FORD", "years": YEARS,
        "complaints_re": r"^F-150\s*\(?(REGULAR CAB|SUPER CAB|SUPER CREW)\)?(\s+(GAS|HEV|DIESEL))?$",
        "recall_models": ["F-150"], "recall_re": r"^F-150\b", "recall_exclude": r"LIGHTNING|BEV",
    },
    {
        "id": "ford-raptor", "derive_from": "ford-f150", "text_filter": r"\bRAPTOR\b", "years": YEARS,
    },
    {
        "id": "chevy-silverado", "make": "CHEVROLET", "years": YEARS,
        "complaints_re": r"^SILVERADO 1500$",
        "recall_models": ["SILVERADO 1500", "SILVERADO"], "recall_re": r"^SILVERADO 1500\b", "recall_exclude": r"LTD|LIMITED|EV\b",
    },
    {
        "id": "gmc-sierra", "make": "GMC", "years": YEARS,
        "complaints_re": r"^SIERRA 1500$",
        "recall_models": ["SIERRA 1500", "SIERRA"], "recall_re": r"^SIERRA 1500\b", "recall_exclude": r"LIMITED|EV\b",
    },
]


def get(path, params):
    url = f"{API}{path}?{urllib.parse.urlencode(params)}"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Poltonny editorial check/1.0"})
            try:
                with urllib.request.urlopen(req, timeout=40) as r:
                    data = json.load(r)
            except urllib.error.HTTPError as error:
                if error.code != 400:
                    raise
                data = json.load(error)
                if data.get("results") != [] or data.get("Count", data.get("count")) != 0 or "success" not in str(data.get("Message",data.get("message",""))).lower():
                    raise
            validate_response(data)
            return data
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))


def validate_response(data):
    rows = data.get("results")
    count = data.get("count", data.get("Count"))
    if not isinstance(rows, list) or type(count) is not int or len(rows) != count or not all(isinstance(r, dict) for r in rows):
        raise ValueError("Неполная выгрузка NHTSA")


_NAMES_CACHE = {}


def model_names(make, year, issue_type):
    key = (make, year, issue_type)
    if key not in _NAMES_CACHE:
        _NAMES_CACHE[key] = _model_names(make, year, issue_type)
    return _NAMES_CACHE[key]


def _model_names(make, year, issue_type):
    """Список моделей постраничный, а поле count — размер страницы, а не итог.
    Листаем, пока приходят новые названия."""
    names, offset = set(), 0
    for _ in range(60):
        d = get("/products/vehicle/models", {"modelYear": year, "make": make, "issueType": issue_type, "offset": offset})
        res = d.get("results") or []
        if not res:
            break
        before = len(names)
        names.update(r["model"] for r in res)
        offset += len(res)
        if len(names) == before:
            break
    else:
        raise ValueError("Не пройдены все страницы справочника")
    return names


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


_TAILS = {"GASOLINE", "DIESEL", "OTHER", "HYDRAULIC", "AIR", "ELECTRIC"}


def merge_components(parts):
    """В базе жалоб узлы перечислены через запятую, но у некоторых в названии тоже есть запятая
    («FUEL SYSTEM, GASOLINE», «SERVICE BRAKES, HYDRAULIC»). Склеиваем такие хвосты обратно."""
    out = []
    for p in parts:
        if out and p.split(":")[0] in _TAILS:
            out[-1] = out[-1] + ", " + p
        else:
            out.append(p)
    return out


def only_classic(summary):
    """Кампания касается только старого RAM 1500 Classic (а не нового RAM 1500)."""
    t = summary or ""
    return bool(re.search(r"1500 Classic", t, re.I)) and not re.search(r"1500(?! Classic)", t, re.I)


def build_summary(raw):
    day = raw.get("_generated")
    if not day:
        raise ValueError("Неизвестна дата исходных данных. Загрузите их заново.")
    as_of = date.fromisoformat(day)
    summary = {"generated": as_of.isoformat(), "source": "NHTSA (api.nhtsa.gov)", "models": {}}
    for g in GROUPS:
        data = raw[g["id"]]
        complaints, recalls = data["complaints"], dict(data["recalls"])
        if g["id"] in ("ram-1500", "ram-trx"):
            recalls = {k: r for k, r in recalls.items() if not only_classic(r.get("summary"))}
        comp_counter = Counter()
        by_year = Counter()
        for c in complaints.values():
            by_year[c["year"]] += 1
            for comp in sorted(set(x.split(":")[0] for x in merge_components(c["components"]))):
                comp_counter[comp] += 1
        summary["models"][g["id"]] = {
            "years": [min(g["years"]), min(as_of.year + 1, max(g["years"]))],
            "nhtsaNames": data["names"],
            "complaints": {
                "total": len(complaints),
                "byYear": {str(k): v for k, v in sorted(by_year.items())},
                "byComponent": sorted(comp_counter.items(), key=lambda pair: (-pair[1], pair[0]))[:12],
                "crashes": sum(c["crash"] for c in complaints.values()),
                "fires": sum(c["fire"] for c in complaints.values()),
                "injuries": sum(c["injuries"] for c in complaints.values()),
                "deaths": sum(c["deaths"] for c in complaints.values()),
            },
            "recalls": sorted(
                [{k: v for k, v in r.items() if k in ("id", "date", "component", "parkIt", "parkOutSide", "years")}
                 for r in recalls.values()],
                key=lambda r: r["id"] or "", reverse=True),
        }
    return summary


def validate_summary(summary):
    if date.fromisoformat(summary["generated"]) > date.today():
        raise ValueError("Дата снимка в будущем")
    if {g["id"] for g in GROUPS} != set(summary["models"]):
        raise ValueError("Нет всех групп")
    if OUT_JS.exists():
        old = json.loads(OUT_JS.read_text().split("window.NHTSA = ", 1)[1].strip().rstrip(";"))
        if summary["generated"] < old["generated"]:
            raise ValueError("Выгрузка старее текущей")
        for key, before in old["models"].items():
            after = summary["models"][key]
            prev_ids = {r["id"] for r in before["recalls"]}
            now_ids = {r["id"] for r in after["recalls"]}
            if prev_ids - now_ids or any(after["complaints"]["byYear"].get(y, 0) < n
                    for y, n in before["complaints"]["byYear"].items()):
                raise ValueError(f"{key}: исчезли кампании или жалобы. Нужна ручная сверка.")
            current = {r["id"]: r for r in after["recalls"]}
            for r in before["recalls"]:
                match = current[r["id"]]
                if set(r["years"]) - set(match["years"]) or any(
                    r.get(flag) and not match.get(flag) for flag in ("parkIt", "parkOutSide")
                ):
                    raise ValueError(f"{key}: изменились годы или предупреждения для {r['id']}. Нужна ручная сверка.")
    for group in GROUPS:
        m = summary["models"][group["id"]]
        if "make" in group and (not m["recalls"] or not m["complaints"]["total"]):
            raise ValueError("Пустая выгрузка")
        start, end = m["years"]
        if start != FIRST_YEAR or end < start or end > date.fromisoformat(summary["generated"]).year + 1:
            raise ValueError("Ошибка периода")
        c = m["complaints"]
        if not m["nhtsaNames"] or c["total"] != sum(c["byYear"].values()) or any(
                not start <= int(y) <= end or type(n) is not int or n < 0 for y, n in c["byYear"].items()):
            raise ValueError("Неверные данные по годам или моделям")
        if any(type(c[k]) is not int or c[k] < 0 for k in ("crashes", "fires", "injuries", "deaths")):
            raise ValueError("Некорректные счётчики")
        if len({r["id"] for r in m["recalls"]}) != len(m["recalls"]):
            raise ValueError("Повтор номера кампании")
        for r in m["recalls"]:
            if not r["years"] or not all(type(y) is int and start <= y <= end for y in r["years"]):
                raise ValueError("Нет годов кампании")
            if not r["component"] or not r["date"] or any(type(r.get(k)) is not bool for k in ("parkIt", "parkOutSide")):
                raise ValueError("Нет компонента, даты или отметок безопасности")
            if not re.fullmatch(r"\d{2}[A-Z]\d{6}", r["id"] or ""):
                raise ValueError("Ошибка номера кампании")


def check_russian(summary):
    """Check the actual site dictionary before replacing either snapshot. Requires Node."""
    campaigns = {r["id"] for m in summary["models"].values() for r in m["recalls"]}
    labels = sorted({name for m in summary["models"].values() for name, _ in m["complaints"]["byComponent"]})
    query = """global.window={};require('./assets/js/issues-ru.js');
      const names=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
      console.log(JSON.stringify([window.ISSUES_RU.recalls,names.map(s=>[s,window.ruComponent(s)])]));"""
    translations, components = json.loads(subprocess.run(
        ["node", "-e", query], input=json.dumps(labels), cwd=SITE,
        capture_output=True, check=True, text=True, timeout=10).stdout)
    def russian(value):
        return isinstance(value, str) and bool(re.search("[А-Яа-яЁё]", value)) and "Перевод готовится" not in value
    missing = sorted(cid for cid in campaigns
                     if not all(russian(translations.get(cid, {}).get(key)) for key in ("title", "text")))
    missing.extend(label for label, text in components if label == text or not russian(text))
    if missing:
        raise ValueError("Сначала проверьте первоисточник и добавьте перевод в issues-ru.js: " + ", ".join(missing))
    return len(components)


def write_js(summary, raw=None):
    validate_summary(summary)
    check_russian(summary)
    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=OUT_JS.parent) as temp:
        partial = Path(temp) / OUT_JS.name
        partial.write_text(
            "/* Сгенерировано scripts/nhtsa_fetch.py — не редактировать вручную. */\n"
            "window.NHTSA = " + json.dumps(summary, ensure_ascii=False, indent=1) + ";\n"
        )
        if raw is not None:
            if OUT_RAW.resolve() == OUT_JS.resolve() or (ROOT != SITE and SITE.resolve() in OUT_RAW.resolve().parents):
                raise ValueError("Нельзя записывать исходные жалобы в папку сайта")
            OUT_RAW.parent.mkdir(parents=True, exist_ok=True)
            with TemporaryDirectory(dir=OUT_RAW.parent) as data_tmp:
                saved = Path(data_tmp) / "raw.json"
                saved.write_text(json.dumps(raw, ensure_ascii=False, indent=1))
                saved.chmod(0o600)
                saved.replace(OUT_RAW)
        partial.replace(OUT_JS)
    print(f"Готово: {OUT_JS.name}")


def collect():
    """Fetch into memory only, so a review can run before accepting a new translation."""
    raw = {"_generated": date.today().isoformat()}

    for g in GROUPS:
        print(f"== {g['id']}")
        complaints = {}
        recalls = {}
        used_names = set()

        if g.get("derive_from"):
            parent = raw[g["derive_from"]]
            rx = re.compile(g["text_filter"], re.I)
            yrs = set(g["years"])
            complaints = {k: c for k, c in parent["complaints"].items() if c["year"] in yrs and rx.search(c["summary"])}
            recalls = {k: r for k, r in parent["recalls"].items()
                       if yrs.intersection(r["years"]) and rx.search(" ".join([r.get("summary") or "", r.get("component") or ""]))}
            used_names = {f"{n} (только жалобы, где в тексте есть «{g['text_filter'].strip(chr(92) + 'b')}»)" for n in parent["names"]}
            print(f"  подмножество {g['derive_from']}: жалоб {len(complaints)}, отзывов {len(recalls)}")

        for y in ([] if g.get("derive_from") else g["years"]):
            names = [n for n in model_names(g["make"], y, "c") if re.search(g["complaints_re"], norm(n))]
            used_names.update(names)
            for n in sorted(names):
                d = get("/complaints/complaintsByVehicle", {"make": g["make"], "model": n, "modelYear": y})
                for c in d.get("results") or []:
                    complaints[c["odiNumber"]] = {
                        "year": y,
                        "date": c.get("dateComplaintFiled"),
                        "components": [norm(x) for x in (c.get("components") or "").split(",") if x.strip()],
                        "crash": bool(c.get("crash")),
                        "fire": bool(c.get("fire")),
                        "injuries": c.get("numberOfInjuries") or 0,
                        "deaths": c.get("numberOfDeaths") or 0,
                        "summary": c.get("summary") or "",
                    }
            rnames = [n for n in model_names(g["make"], y, "r")
                      if re.search(g["recall_re"], norm(n)) and not re.search(g["recall_exclude"], norm(n).upper())]
            for rm in sorted(set(rnames) | set(g.get("recall_models", []))):
                d = get("/recalls/recallsByVehicle", {"make": g["make"], "model": rm, "modelYear": y})
                for r in d.get("results") or []:
                    if g.get("recall_exclude") and re.search(g["recall_exclude"], (r.get("Model") or "").upper()):
                        continue
                    num = r.get("NHTSACampaignNumber")
                    rec = recalls.setdefault(num, {
                        "id": num,
                        "date": r.get("ReportReceivedDate"),
                        "component": r.get("Component"),
                        "summary": r.get("Summary"),
                        "consequence": r.get("Consequence"),
                        "remedy": r.get("Remedy"),
                        "parkIt": bool(r.get("parkIt")),
                        "parkOutSide": bool(r.get("parkOutSide")),
                        "years": [],
                    })
                    rec["parkIt"] |= bool(r.get("parkIt"))
                    rec["parkOutSide"] |= bool(r.get("parkOutSide"))
                    if y not in rec["years"]:
                        rec["years"].append(y)
            print(f"  {y}: жалоб всего {len(complaints)}, отзывов {len(recalls)}")

        raw[g["id"]] = {"names": sorted(used_names), "complaints": complaints, "recalls": recalls}

    return raw


def main():
    raw = collect()
    write_js(build_summary(raw), raw)


if __name__ == "__main__":
    if sys.argv[1:] == ["--from-raw"]:  # пересобрать сводку из уже скачанных данных, без запросов к API
        write_js(build_summary(json.loads(OUT_RAW.read_text())))
    elif not sys.argv[1:]:
        main()
    else:
        raise SystemExit("Для проверки без записи используйте nhtsa_review.py --fetch")
