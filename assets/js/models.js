/*
 * Масса — заводской GVWR в проверенных конфигурациях, а не значение для всех VIN.
 * Мощность — американские hp, для налога берут л. с. из ЭПТС. Цены от — MSRP без DFC.
 * Расход в US mpg. Для примеров Ford и Ram приоритет у наклейки конкретного VIN.
 * Исторические данные EPA и ограничения по годам см. в отчёте от 19.12.2026.
 * nominal — объём по обозначению двигателя. Для ставки за см³ всегда нужен документ.
 */
window.MODELS = [
  {
    id: "ram-1500",
    brand: "Ram",
    name: "1500",
    tagline: "От рабочей Tradesman до RHO с 540-сильной рядной «шестёркой» и короткого Rumble Bee.",
    generation: "DT, рестайлинг с 2025 года",
    msrpFrom: 42575,
    msrpNote: "Tradesman 2027 модельного года, без доставки до дилера ($2 795) — по сайту Ram.",
    msrpCheck: false,
    gvwrKg: [3039, 3538],
    gvwrDefault: 3130,
    gvwrNote: "У Rumble Bee 5,7 в каталоге Ram указано 6 700 lb (3 039 кг), у Tradesman Crew Cab из сметы — 6 900 lb (3 130 кг), у RHO — 7 800 lb (3 538 кг). Для 392, Track Pack и SRT проверь массу по документам.",
    gvwrCheck: true,
    engines: [
      { id: "ram-1500-36", name: "3,6 V6 Pentastar eTorque", fuel: "petrol", cc: 3604, hp: 305, note: "мягкий гибрид", mpg: 21, grade: "regular" },
      { id: "ram-1500-57", name: "5,7 V8 HEMI eTorque", fuel: "petrol", cc: 5654, hp: 395, note: "мягкий гибрид, 2026 и начало 2027 модельного года", mpg: 18, grade: "midgrade" },
      { id: "ram-1500-57n", name: "5,7 V8 HEMI без eTorque", fuel: "petrol", cc: 5654, hp: 395, note: "для обычной версии нужны документы, у Rumble Bee 5,7 отдельная смета", mpg: 17, grade: "midgrade" },
      { id: "ram-1500-so", name: "3,0 I6 Hurricane SO", fuel: "petrol", cc: 2993, hp: 420, note: "два турбокомпрессора", mpg: 19, grade: "regular" },
      { id: "ram-1500-ho", name: "3,0 I6 Hurricane HO", fuel: "petrol", cc: 2993, hp: 540, note: "у RHO из сметы 15 mpg, у других версий с HO расход зависит от оснащения", mpg: 15, grade: "premium" },
      { id: "ram-1500-64", name: "6,4 V8 HEMI", fuel: "petrol", cc: 6417, hp: 470, note: "Rumble Bee 392 и 392 Track Pack" },
      { id: "ram-bee-srt", name: "6,2 V8 Supercharged HEMI", fuel: "petrol", cc: 6166, hp: 777, note: "Rumble Bee SRT" }
    ],
    rivals: ["ford-f150", "chevy-silverado", "gmc-sierra"]
  },
  {
    id: "ram-trx",
    brand: "Ram",
    name: "1500 TRX (2021–2024)",
    tagline: "Компрессорный V8, 702 hp и подвеска для пустыни. Перед покупкой проверь разрешённую максимальную массу в ЭПТС.",
    generation: "2021–2024, на вторичном рынке",
    msrpFrom: null,
    msrpNote: "Снят с производства в 2024 — цену смотрим по рынку б/у.",
    msrpCheck: true,
    gvwrKg: [3538, 3538],
    gvwrDefault: 3538,
    gvwrNote: "В примере 2022 года указаны 7 800 lb. Сверь РММ в документах своего пикапа.",
    gvwrCheck: true,
    wide: true,
    widthNote: "Ширина без зеркал — 88 дюймов ≈ 2 235 мм (Edmunds).",
    engines: [
      { id: "ram-trx-62", name: "6,2 V8 Supercharged HEMI", fuel: "petrol", cc: 6166, hp: 702, note: "компрессор", mpg: 12, grade: "premium" }
    ],
    rivals: ["ford-raptor-r"]
  },
  {
    id: "ram-srt-trx",
    brand: "Ram",
    name: "1500 TRX SRT (2027)",
    tagline: "Компрессорный HEMI V8 мощностью 777 hp. По данным Ram, пикап разгоняется с места до 60 миль/ч (96,6 км/ч) за 3,5 с.",
    powerUnit: "hp",
    generation: "2027 модельный год, США",
    msrpFrom: 99995,
    msrpNote: "На старте заказов 22 июня 2026 года доставка по США стоила $2 795. Вместе с ней базовый TRX SRT стоил $102 790.",
    msrpCheck: false,
    gvwrKg: [3538, 3538],
    gvwrDefault: 3538,
    gvwrNote: "По данным Ram полная масса составляет 7 800 lb (около 3 538 кг). Сверь значение с документами конкретного пикапа.",
    gvwrCheck: false,
    wide: true,
    widthNote: "Ширина без зеркал — 2 235 мм.",
    engines: [
      { id: "srt-trx-62", name: "6,2 V8 Supercharged HEMI", fuel: "petrol", cc: 6166, hp: 777, note: "компрессор, только полный привод", mpg: 12, grade: "premium" }
    ],
    rivals: ["ford-raptor-r"]
  },
  {
    id: "ford-f150",
    brand: "Ford",
    name: "F-150",
    tagline: "С 2027 модельного года базовый мотор — 3,0 EcoBoost. В линейке остались атмосферный V8 и гибрид PowerBoost.",
    generation: "14-е поколение, обновление 2027",
    msrpFrom: 40155,
    msrpNote: "XL 2027 модельного года, без доставки до дилера — по сайту Ford. STX — от $42 675, XLT — от $46 525, Lariat — от $57 730, Platinum — от $69 130.",
    msrpCheck: false,
    gvwrKg: [3016, 3357],
    gvwrDefault: 3039,
    gvwrNote: "На наклейках пяти F-150 из смет масса от 6 650 lb у STX 2026 до 7 400 lb у PowerBoost 2027. У STX 2027 данные наклейки и расшифровки VIN расходятся. Проверь GVWR на двери.",
    gvwrCheck: true,
    engines: [
      { id: "f150-30", name: "3,0 V6 EcoBoost", fuel: "petrol", cc: 3000, nominal: true, hp: 325, note: "STX 4×4 2027, расход с наклейки Ford", mpg: 19, grade: "regular" },
      { id: "f150-27", name: "2,7 V6 EcoBoost", fuel: "petrol", cc: 2694, hp: 325, note: "версия 2026 года. В примере для машины младше трёх лет по коду 8704 пошлина 15%", mpg: 20, grade: "regular" },
      { id: "f150-35", name: "3,5 V6 EcoBoost", fuel: "petrol", cc: 3496, hp: 382, note: "382 hp — по сайту Ford для 2027 модельного года (раньше указывали 400)", mpg: 18, grade: "regular" },
      { id: "f150-50", name: "5,0 V8 Coyote", fuel: "petrol", cc: 5038, hp: 400, note: "", mpg: 17, grade: "regular" },
      { id: "f150-pb", name: "3,5 V6 PowerBoost", fuel: "petrol", cc: 3496, hp: 420, note: "полный гибрид, для примера условно применена позиция 8704 51", mpg: 21, grade: "regular" }
    ],
    rivals: ["ram-1500", "chevy-silverado", "gmc-sierra"]
  },
  {
    id: "ford-raptor",
    brand: "Ford",
    name: "F-150 Raptor",
    tagline: "Внедорожный F-150 с длинноходной подвеской. Прямой соперник Ram 1500 RHO.",
    generation: "2027",
    msrpFrom: 75325,
    msrpNote: "Базовая версия Raptor 2027 модельного года без доставки до дилера по данным Ford. Цена в примере с пакетом 802A выше.",
    msrpCheck: false,
    gvwrKg: [3357, 3357],
    gvwrDefault: 3357,
    gvwrNote: "В примере Raptor 802A 2027 на наклейке Ford указаны 7 400 lb, около 3 357 кг.",
    gvwrCheck: true,
    wide: true,
    widthNote: "У Raptor на 37-дюймовых шинах ширина без зеркал около 2 200 мм. Сверь конкретное исполнение.",
    engines: [
      { id: "raptor-35", name: "3,5 V6 EcoBoost High Output", fuel: "petrol", cc: 3496, hp: 450, note: "", mpg: 15, grade: "regular" }
    ],
    rivals: ["ram-1500"]
  },
  {
    id: "ford-raptor-r",
    brand: "Ford",
    name: "F-150 Raptor R",
    tagline: "Компрессорный V8 на 720 hp, активный выхлоп и двухклапанные амортизаторы FOX.",
    generation: "2026",
    powerUnit: "hp",
    msrpFrom: 110930,
    msrpNote: "За Raptor 2026 с пакетом R просят $110 930 без доставки и других опций. С ними на наклейке VIN …C12499 указано $119 245.",
    msrpCheck: true,
    gvwrKg: [3402, 3402],
    gvwrDefault: 3402,
    gvwrNote: "Для Raptor R в этом примере Ford указал полную массу 7 500 lb (около 3 402 кг). Проверь значение в документах конкретной машины.",
    gvwrCheck: true,
    wide: true,
    widthNote: "Ширина без зеркал — 86,6 дюйма ≈ 2 200 мм (Raptor на 37-дюймовых шинах, по спецификации Ford).",
    engines: [
      { id: "raptor-r-52", name: "5,2 V8 Supercharged", fuel: "petrol", cc: 5163, hp: 720, note: "компрессор", mpg: 12, grade: "premium" }
    ],
    rivals: ["ram-trx"]
  },
  {
    id: "chevy-silverado",
    brand: "Chevrolet",
    name: "Silverado 1500",
    tagline: "Классика GM. Близнец GMC Sierra — те же моторы, другой характер и цена.",
    generation: "Новое поколение, 2027",
    msrpFrom: 38600,
    msrpNote: "WT 2027 модельного года, без доставки до дилера ($2 795) — по сайту Chevrolet. Custom — от $43 600, Trail Boss — от $61 200, High Country — от $71 700, ZR2 — от $77 200.",
    msrpCheck: false,
    gvwrKg: [3130, 3402],
    gvwrDefault: 3266,
    gvwrNote: "В таблицах GM за 2027 модельный год указаны 6 900–7 500 lb. Для Crew Cab 4×4 с кузовом 5′8″ без пакета NHT взяты 7 200 lb (около 3 266 кг).",
    gvwrCheck: true,
    engines: [
      { id: "silv-27", name: "2,7 I4 TurboMax", fuel: "petrol", cc: 2727, hp: 350, note: "в 2027 году 350 hp, в 2026-м 310 hp, расход за 2026 год оставлен только как исторический ориентир", mpg: 18, grade: "regular" },
      { id: "silv-57", name: "5,7 V8 (новый)", fuel: "petrol", cc: 5700, nominal: true, hp: 402, note: "с 2027 модельного года, заменил 5.3", mpg: 16, grade: "regular" },
      { id: "silv-66", name: "6,6 V8 (новый)", fuel: "petrol", cc: 6600, nominal: true, hp: 481, note: "с 2027 модельного года, заменил 6.2", mpg: 15, grade: "premium" },
      { id: "silv-30d", name: "3,0 I6 Duramax", fuel: "diesel", cc: 2993, hp: 305, note: "для нового грузового пикапа по 8704 пошлина 10%", mpg: 22, grade: "diesel" },
      { id: "silv-53", name: "5,3 V8", fuel: "petrol", cc: 5328, hp: 355, note: "по 2026 модельный год включительно", mpg: 17, grade: "regular" },
      { id: "silv-62", name: "6,2 V8", fuel: "petrol", cc: 6162, hp: 420, note: "по 2026 модельный год включительно", mpg: 17, grade: "premium" }
    ],
    rivals: ["gmc-sierra", "ram-1500", "ford-f150"]
  },
  {
    id: "gmc-sierra",
    brand: "GMC",
    name: "Sierra 1500",
    tagline: "Тот же Silverado, только «премиальнее». Денали, AT4X — и вечный вопрос, за что переплата.",
    generation: "Новое поколение, 2027",
    msrpFrom: 39300,
    msrpNote: "Стартовая цена 2027 модельного года по сайту GMC, без доставки ($2 795); начальная версия — Pro. С доставкой по данным GMC у версий Crew Cab Pro Crew Cab — $51 295, Elevation — $59 995, AT4 — $73 495, Denali — $76 795, AT4X — $85 495, Denali Ultimate — $87 895.",
    msrpCheck: false,
    gvwrKg: [3130, 3402],
    gvwrDefault: 3266,
    gvwrNote: "В таблицах GM за 2027 модельный год указаны 6 900–7 500 lb. Для Crew Cab 4×4 с кузовом 5′8″ без пакета NHT взяты 7 200 lb (около 3 266 кг).",
    gvwrCheck: true,
    engines: [
      { id: "sierra-27", name: "2,7 I4 TurboMax", fuel: "petrol", cc: 2727, hp: 350, note: "в 2027 году 350 hp, в 2026-м 310 hp. В примере для машины младше трёх лет по коду 8704 пошлина 15%. Расход указан за 2026 год", mpg: 18, grade: "regular" },
      { id: "sierra-57", name: "5,7 V8 (новый)", fuel: "petrol", cc: 5700, nominal: true, hp: 402, note: "с 2027 модельного года, заменил 5.3", mpg: 16, grade: "regular" },
      { id: "sierra-66", name: "6,6 V8 (новый)", fuel: "petrol", cc: 6600, nominal: true, hp: 481, note: "с 2027 модельного года, заменил 6.2", mpg: 15, grade: "premium" },
      { id: "sierra-30d", name: "3,0 I6 Duramax", fuel: "diesel", cc: 2993, hp: 305, note: "для нового грузового пикапа по 8704 пошлина 10%", mpg: 21, grade: "diesel" },
      { id: "sierra-53", name: "5,3 V8", fuel: "petrol", cc: 5328, hp: 355, note: "по 2026 модельный год включительно", mpg: 16, grade: "regular" },
      { id: "sierra-62", name: "6,2 V8", fuel: "petrol", cc: 6162, hp: 420, note: "по 2026 модельный год включительно", mpg: 16, grade: "premium" }
    ],
    rivals: ["chevy-silverado", "ram-1500", "ford-f150"]
  }
];

window.findModel = (id) => window.MODELS.find((m) => m.id === id);
window.findEngine = (engineId) => {
  for (const m of window.MODELS) {
    const e = m.engines.find((x) => x.id === engineId);
    if (e) return { model: m, engine: e };
  }
  return null;
};
