import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { mountCar } from "./car";

const cars = [
  ["Porsche", "911 Carrera", 18900000, "3.0 л", "394 л.с.", "Задний", "dc3e"],
  ["BMW", "M4 Competition", 14200000, "3.0 л", "530 л.с.", "Полный", "50a5"],
  ["Mercedes-AMG", "GT 63", 23800000, "4.0 л", "585 л.с.", "Полный", "4c6f"],
].map(([brand, name, price, v, p, d, img], i) => ({
  brand,
  name: brand + " " + name,
  price,
  v,
  p,
  d,
  img,
  i,
}));
const money = (x) => Math.round(x).toLocaleString("ru-RU") + " ₽",
  $ = (x: string): any => document.getElementById(x);
const [
  pictures,
  model,
  cost,
  counter,
  progress,
  pick,
  filters,
  info,
  modal,
  credit,
  deposit,
  months,
  price,
  initial,
  term,
  sum,
]: any[] =
  "pictures model cost counter progress pick filters info modal credit deposit months price initial term sum"
    .split(" ")
    .map($);
let current = 0,
  startX;
pictures.innerHTML = cars
  .map((c) => '<img alt="" class="scene" src="' + c.img + '">')
  .join("");
function show(i: number) {
  current = (i + 3) % 3;
  (window as any).current = current;
  let c = cars[current];
  [...pictures.children].forEach((el, j) =>
    el.classList.toggle("on", j === current),
  );
  model.textContent = c.name;
  cost.textContent = money(c.price);
  counter.textContent = "0" + (current + 1);
  progress.style.width = ((current + 1) * 100) / 3 + "%";
  $("title").classList.remove("anim");
  void model.offsetWidth;
  $("title").classList.add("anim");
  pick.value = current;
  calc();
  gsap.fromTo(
    cost,
    { opacity: 0, x: 20 },
    { opacity: 1, x: 0, duration: 0.65 },
  );
}
$("top").ontouchstart = (e) => (startX = e.touches[0].clientX);
$("top").ontouchend = (e) => {
  let dx = startX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 55) show(current + Math.sign(dx));
};
document.onkeydown = (e) => {
  if (!modal.open && scrollY < 100 && !e.target.matches("input,select")) {
    if (e.key == "ArrowLeft") show(current - 1);
    if (e.key == "ArrowRight") show(current + 1);
  }
};
function filterCars(n) {
  filters.innerHTML = ["Все", ...cars.map((c) => c.brand)]
    .map(
      (s, i) =>
        '<button class="chip ' +
        (i === n ? "active" : "") +
        '" onclick="filterCars(' +
        i +
        ')">' +
        s +
        "</button>",
    )
    .join("");
  $("list").innerHTML = cars
    .filter((c) => !n || c.i === n - 1)
    .map(
      (c) =>
        '<button class="card anim" onclick="details(' +
        c.i +
        ')"><div class="photo"><img alt="" src="' +
        c.img +
        '"></div><h3>' +
        c.name +
        "</h3><p>" +
        c.v +
        " · " +
        c.p +
        " · " +
        c.d +
        ' привод</p><div class="bar">' +
        money(c.price) +
        " <span>↗</span></div></button>",
    )
    .join("");
}
function popup(html) {
  info.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function details(i: number) {
  let c = cars[i];
  popup(
    '<img src="' +
      c.img +
      '" alt="' +
      c.name +
      '"><h3>' +
      c.name +
      '</h3><p class="muted">' +
      c.v +
      " · " +
      c.p +
      " · " +
      c.d +
      " привод</p><h3>" +
      money(c.price) +
      '</h3><button class="pill hot" onclick="book(' +
      i +
      ')">Записаться на тест-драйв ↗</button><button class="pill" onclick="favorite(' +
      i +
      ',this)">' +
      (favorites.includes(i) ? "♥ В избранном" : "♡ В избранное") +
      '</button><button class="pill" onclick="finance(' +
      i +
      ')">Рассчитать платёж</button>',
  );
}
function finance(i) {
  modal.close();
  pick.value = i;
  calc();
  credit.scrollIntoView();
}
function book(i: number) {
  let dates = Array.from({ length: 7 }, (_, j) => {
    let d = new Date();
    d.setDate(d.getDate() + 1 + j);
    return (
      "<option>" +
      d.toLocaleDateString("ru-RU", {
        weekday: "short",
        day: "numeric",
        month: "long",
      }) +
      "</option>"
    );
  }).join("");
  popup(
    "<h3>Тест-драйв</h3><p>" +
      cars[i].name +
      '</p><label>Дата<select id="day">' +
      dates +
      '</select></label><label>Время по Москве<select id="slot"><option>11:00</option><option>13:30</option><option>16:00</option><option>18:30</option></select></label><small>Демонстрация без отправки данных в салон.</small><button class="pill hot" onclick="confirmDemo(' +
      i +
      ')">Сформировать заявку →</button>',
  );
}
function confirmDemo(i) {
  saveLead(i, $("day").value + " · " + $("slot").value);
  popup(
    "<h3>Заявка сформирована</h3><p>" +
      cars[i].name +
      '</p><h3 style="color:var(--a)">' +
      $("day").value +
      " · " +
      $("slot").value +
      '</h3><p class="muted">Демо · Время не забронировано.</p><button class="pill" onclick="book(' +
      i +
      ')">Изменить время</button><button class="pill hot" onclick="modal.close()">Готово</button>',
  );
}
pick.innerHTML = cars
  .map((c) => '<option value="' + c.i + '">' + c.name + "</option>")
  .join("");
function calc() {
  let p = cars[pick.value].price,
    a = (p * deposit.value) / 100,
    r = 0.16 / 12;
  price.textContent = money(p);
  initial.textContent = money(a) + " · " + deposit.value + "%";
  term.textContent = months.value + " мес.";
  sum.textContent = money(((p - a) * r) / (1 - (1 + r) ** -months.value));
}
credit.oninput = calc;
pick.onchange = calc;
filterCars(0);
show(0);

Object.assign(window, {
  show,
  filterCars,
  details,
  finance,
  book,
  confirmDemo,
  favorite,
});
function read(k: string) {
  try {
    return JSON.parse(localStorage.getItem("velar." + k) || "[]");
  } catch {
    return [];
  }
}
let favorites: number[] = read("fav"),
  leads = read("leads");
function save(k, v) {
  try {
    localStorage.setItem("velar." + k, JSON.stringify(v));
  } catch {}
  window.dispatchEvent(new Event("velar"));
}
function favorite(i: number, b) {
  favorites = favorites.includes(i)
    ? favorites.filter((n) => n !== i)
    : [...favorites, i];
  b.textContent = favorites.includes(i) ? "♥ В избранном" : "♡ В избранное";
  save("fav", favorites);
}
function saveLead(i: number, time: string) {
  leads = [{ name: cars[i].name, time }, ...leads].slice(0, 20);
  save("leads", leads);
}
const shades = [
  ["Лунное серебро", "#c2c4cd"],
  ["Британский зелёный", "#126954"],
  ["Вишня", "#a31732"],
  ["Кобальт", "#195de3"],
  ["Янтарь", "#fc831a"],
];
function Studio() {
  const el = useRef<HTMLCanvasElement>(null),
    ctl = useRef<ReturnType<typeof mountCar> | null>(null);
  const [tone, set] = useState(0),
    [lit, light] = useState(true),
    [big, zoom] = useState(false),
    [fallback, fail] = useState(false),
    [pack, choose] = useState(0);
  useEffect(() => {
    try {
      ctl.current = mountCar(el.current!);
    } catch {
      fail(true);
    }
  }, []);
  return (
    <section className="atelier">
      <span className="tag">VELAR / КОНЦЕПТ</span>
      <h2>3D-ателье</h2>
      <div className="work">
        <div className="stage">
          {fallback ? (
            <img style={{ width: "100%" }} src={cars[0].img as string} />
          ) : (
            <canvas aria-label="Вращайте купе пальцем" ref={el} />
          )}
          <center>
            {fallback
              ? "3D недоступно в этом браузере"
              : "Потяните, чтобы повернуть"}
          </center>
        </div>
        <div>
          {!fallback && (
            <>
              <h3>{shades[tone][0]}</h3>
              <div className="tools">
                {shades.map(([s, c], i) => (
                  <button
                    key={s}
                    aria-label={s}
                    aria-pressed={tone === i}
                    style={{ background: c }}
                    className="swatch"
                    onClick={() => {
                      ctl.current?.color(c);
                      set(i);
                    }}
                  />
                ))}
              </div>
              <div className="tools">
                <button onClick={() => ctl.current?.spin()}>↻ 360°</button>
                <button
                  onClick={() => {
                    ctl.current?.lights(!lit);
                    light(!lit);
                  }}
                >
                  Фары {lit ? "вкл" : "выкл"}
                </button>
                <button
                  onClick={() => {
                    ctl.current?.zoom(!big);
                    zoom(!big);
                  }}
                >
                  {big ? "Общий вид" : "Приблизить"}
                </button>
              </div>
            </>
          )}
          <label>
            Пакет оснащения
            <select onChange={(e) => choose(+e.target.value)}>
              <option value="0">Touring · Базовый</option>
              <option value="560000">Sport · Спортивный выхлоп</option>
              <option value="950000">Track · Керамические тормоза</option>
            </select>
          </label>
          <h3>{money(13500000 + pack)}</h3>
          <small>
            Условная стоимость концепта VELAR GT. Пакет меняет расчёт цены.
          </small>
        </div>
      </div>
    </section>
  );
}
function Extras() {
  const [tab, set] = useState(0),
    [v, update] = useState(0),
    [cash, trade] = useState(4000000),
    [id, select] = useState(0),
    [q, ask] = useState(0);
  useEffect(() => {
    const fn = () => update((x) => x + 1);
    window.addEventListener("velar", fn);
    return () => window.removeEventListener("velar", fn);
  }, []);
  const rows = tab === 1 ? cars.filter((c) => favorites.includes(c.i)) : cars;
  const c = cars[[1, 0, 2][q]];
  return (
    <section className="garage">
      <span className="tag">VELAR / 03</span>
      <h2>Мой гараж</h2>
      <div className="tools">
        {[
          "Сравнение",
          "Избранное · " + favorites.length,
          "Trade-in",
          "Подбор",
          "Заявки · " + leads.length,
        ].map((s, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
      {tab < 2 && (
        <>
          {!rows.length && (
            <p>Откройте автомобиль в каталоге и нажмите «В избранное».</p>
          )}
          {rows.map((c) => (
            <button className="line" key={c.i} onClick={() => details(c.i)}>
              <strong>{c.name}</strong>
              <span>
                {c.v} · {c.p}
              </span>
              <span>{c.d} привод</span>
              <span>{money(c.price)} ↗</span>
            </button>
          ))}
        </>
      )}
      {tab === 2 && (
        <div className="split">
          <div>
            <select
              aria-label="Модель"
              onChange={(e) => select(+e.target.value)}
            >
              {cars.map((c) => (
                <option key={c.i} value={c.i}>
                  {c.name}
                </option>
              ))}
            </select>
            <label>
              Оценка вашего авто · {money(cash)}
              <input
                type="range"
                min="0"
                max="14000000"
                step="100000"
                value={cash}
                onChange={(e) => trade(+e.target.value)}
              />
            </label>
          </div>
          <div>
            Примерная доплата
            <div className="sum">{money(+cars[id].price - cash)}</div>
          </div>
        </div>
      )}
      {tab === 3 && (
        <>
          <label>
            Что для вас важнее?
            <select value={q} onChange={(e) => ask(+e.target.value)}>
              <option value="0">Минимальная цена</option>
              <option value="1">Задний привод</option>
              <option value="2">Максимальная мощность</option>
            </select>
          </label>
          <button className="pill hot" onClick={() => details(c.i)}>
            {c.name} ↗
          </button>
          <p>
            <small>Подбор по характеристикам трёх моделей</small>
          </p>
        </>
      )}
      {tab === 4 && (
        <>
          <p>Демонстрационный журнал заявок на этом устройстве</p>
          {leads.map((l, i) => (
            <p key={i} className="line">
              {l.name} · {l.time}
            </p>
          ))}
          {leads.length > 0 && (
            <button
              onClick={() => {
                leads = [];
                save("leads", leads);
              }}
            >
              Очистить журнал
            </button>
          )}
        </>
      )}
    </section>
  );
}
createRoot($("studio")).render(<Studio />);
createRoot($("extras")).render(<Extras />);
