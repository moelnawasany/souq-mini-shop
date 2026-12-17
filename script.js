const PRODUCTS = [
  { id: 1, n: "سماعة بلوتوث", c: "إلكترونيات", p: 650, o: 800, e: "🎧", bg: "#d9f0ee" },
  { id: 2, n: "ساعة ذكية", c: "إلكترونيات", p: 1200, e: "⌚", bg: "#e4e8fb" },
  { id: 3, n: "باور بانك ١٠٠٠٠", c: "إلكترونيات", p: 420, o: 500, e: "🔋", bg: "#fdf1d6" },
  { id: 4, n: "تيشيرت قطن", c: "ملابس", p: 190, e: "👕", bg: "#fbe0e0" },
  { id: 5, n: "حذاء رياضي", c: "ملابس", p: 780, o: 950, e: "👟", bg: "#e6f4dc" },
  { id: 6, n: "شنطة ظهر", c: "ملابس", p: 350, e: "🎒", bg: "#f0e4d6" },
  { id: 7, n: "كوب حراري", c: "المنزل", p: 140, e: "🥤", bg: "#dcecf7" },
  { id: 8, n: "مصباح مكتب", c: "المنزل", p: 260, e: "💡", bg: "#fff4cc" },
  { id: 9, n: "نبتة زينة", c: "المنزل", p: 90, e: "🪴", bg: "#dff2e1" },
  { id: 10, n: "كتاب تطوير الذات", c: "كتب", p: 120, e: "📘", bg: "#e1e6f7" },
];
const $ = s => document.querySelector(s);
const fmt = n => n.toLocaleString("ar-EG") + " جنيه";
function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem("cart") || "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const clean = {};
    for (const [id, qty] of Object.entries(raw)) {
      if (PRODUCTS.some(p => p.id == id) && Number.isFinite(+qty) && +qty > 0) clean[id] = Math.floor(+qty);
    }
    return clean;
  } catch { return {}; }
}
let cart = loadCart();
let cat = "الكل", q = "", sort = "";

const cats = ["الكل", ...new Set(PRODUCTS.map(p => p.c))];
$("#cats").innerHTML = cats.map(c => `<button class="${c === cat ? "on" : ""}">${c}</button>`).join("");
$("#cats").onclick = e => {
  if (e.target.tagName !== "BUTTON") return;
  cat = e.target.textContent;
  document.querySelectorAll("#cats button").forEach(b => b.classList.toggle("on", b === e.target));
  renderGrid();
};
$("#search").oninput = e => { q = e.target.value.trim(); renderGrid(); };
$("#sort").onchange = e => { sort = e.target.value; renderGrid(); };

function renderGrid() {
  let list = PRODUCTS.filter(p => (cat === "الكل" || p.c === cat) && p.n.includes(q));
  if (sort) list.sort((a, b) => sort === "asc" ? a.p - b.p : b.p - a.p);
  $("#grid").innerHTML = list.length ? list.map(p => `
    <article class="card"><div class="pic" style="background:${p.bg}">${p.e}</div>
    <div class="info"><small>${p.c}</small><h3>${p.n}</h3>
    <span class="price">${fmt(p.p)}${p.o ? `<span class="old">${fmt(p.o)}</span>` : ""}</span>
    <button class="add" data-id="${p.id}">أضف للسلة</button></div></article>`).join("") : '<p class="none">مفيش منتجات مطابقة</p>';
}
$("#grid").onclick = e => { const b = e.target.closest(".add"); if (b) { change(+b.dataset.id, 1); toast("اتضاف للسلة ✅"); } };

function change(id, d) {
  cart[id] = (cart[id] || 0) + d;
  if (cart[id] <= 0) delete cart[id];
  localStorage.setItem("cart", JSON.stringify(cart)); renderCart();
}
function renderCart() {
  const ids = Object.keys(cart);
  let sub = 0, n = 0;
  $("#items").innerHTML = ids.length ? ids.map(id => {
    const p = PRODUCTS.find(x => x.id == id), qn = cart[id]; sub += p.p * qn; n += qn;
    return `<div class="row"><span class="e">${p.e}</span><div><b>${p.n}</b><br><small>${fmt(p.p)}</small></div>
    <div class="qty"><button data-id="${id}" data-d="-1">−</button><span>${qn}</span><button data-id="${id}" data-d="1">+</button></div></div>`;
  }).join("") : '<p class="empty">السلة فاضية</p>';
  const ship = sub === 0 || sub >= 500 ? 0 : 50;
  $("#count").textContent = n; $("#sub").textContent = fmt(sub);
  $("#ship").textContent = ship ? fmt(ship) : "مجاني"; $("#total").textContent = fmt(sub + ship);
  const remain = Math.max(0, 500 - sub);
  $("#shipBar").style.width = Math.min(100, sub / 500 * 100) + "%";
  $("#shipMsg").textContent = sub === 0 ? "الشحن مجاني للطلبات فوق ٥٠٠ جنيه" : remain > 0 ? `ضيف منتجات بـ ${fmt(remain)} كمان والشحن يبقى مجاني 🚚` : "مبروك! الشحن مجاني 🎉";
  $("#checkout").disabled = !n;
}
$("#items").onclick = e => { const b = e.target.closest("button"); if (b) change(+b.dataset.id, +b.dataset.d); };
const open = o => { $("#drawer").classList.toggle("open", o); $("#shade").classList.toggle("show", o); $("#drawer").setAttribute("aria-hidden", !o); };
$("#cartBtn").onclick = () => open(true); $("#close").onclick = () => open(false); $("#shade").onclick = () => open(false);
$("#checkout").onclick = () => { cart = {}; localStorage.removeItem("cart"); renderCart(); open(false); toast("تم استلام طلبك (عرض تجريبي) 🎉"); };
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2200); }
renderGrid(); renderCart();
