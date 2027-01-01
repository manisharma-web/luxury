// अपना असली WhatsApp नंबर यहाँ डालें (91 के साथ, बिना + या स्पेस के)
const SHOP_WHATSAPP = "919876543210";

// 1. Scroll Hero Video Animation
const scrollHero = document.getElementById("scrollHero");
const scrubVideo = document.getElementById("scrubVideo");
const stage1 = document.getElementById("stage1");
const stage2 = document.getElementById("stage2");

if (scrollHero && scrubVideo) {
  let targetTime = 0;
  let currentTime = 0;
  let videoReady = false;

  function unlockVideo() {
    if (scrubVideo.duration) {
      videoReady = true;
      scrubVideo.pause();
    }
  }

  scrubVideo.addEventListener("loadedmetadata", unlockVideo);
  scrubVideo.addEventListener("canplaythrough", unlockVideo);
  unlockVideo();

  function renderVideoOnScroll() {
    if (videoReady && scrubVideo.duration) {
      currentTime += (targetTime - currentTime) * 0.1;
      if (!scrubVideo.seeking && Math.abs(scrubVideo.currentTime - currentTime) > 0.01) {
        scrubVideo.currentTime = currentTime;
      }
    }
    requestAnimationFrame(renderVideoOnScroll);
  }
  requestAnimationFrame(renderVideoOnScroll);

  window.addEventListener(
    "scroll",
    () => {
      const rect = scrollHero.getBoundingClientRect();
      const maxScroll = scrollHero.offsetHeight - window.innerHeight;
      if (maxScroll > 0) {
        let progress = Math.max(0, Math.min(1, -rect.top / maxScroll));
        if (scrubVideo.duration) {
          targetTime = progress * (scrubVideo.duration - 0.05);
        }
        if (stage1 && stage2) {
          if (progress < 0.5) {
            stage1.classList.add("active");
            stage2.classList.remove("active");
          } else {
            stage1.classList.remove("active");
            stage2.classList.add("active");
          }
        }
      }
    },
    { passive: true }
  );
}

// 2. Category Filter & Sorting
const categoryTitles = {
  all: "All Cakes & Varieties",
  luxe: "Luxe Cakes — Exclusive Varieties",
  chocolate: "Chocolate Cake — All Varieties",
  photo: "Photo Cake — Custom Varieties",
  combos: "Cake Combos — Celebration Varieties",
};

function filterOrders(category, btn) {
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  if (btn) {
    btn.classList.add("active");
  } else {
    const autoBtn = document.querySelector(`.tab-btn[data-filter="${category}"]`);
    if (autoBtn) autoBtn.classList.add("active");
  }

  const pageHeading = document.getElementById("pageCategoryTitle");
  if (pageHeading && categoryTitles[category]) {
    pageHeading.textContent = categoryTitles[category];
  }

  document.querySelectorAll("#ordersGrid .order-item-card").forEach((card) => {
    if (category === "all" || card.dataset.category === category) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

function sortOrdersGrid() {
  const sortEl = document.getElementById("sortOrders");
  const grid = document.getElementById("ordersGrid");
  if (!sortEl || !grid) return;

  const sortType = sortEl.value;
  const cards = Array.from(grid.querySelectorAll(".order-item-card"));

  if (sortType === "low-high") {
    cards.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
  } else if (sortType === "high-low") {
    cards.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
  }
  cards.forEach((card) => grid.appendChild(card));
}

// 3. Cart System (Add, Remove, Update UI, Open Drawer)
let cart = JSON.parse(localStorage.getItem("velvetCakeCart")) || [];

function saveCart() {
  localStorage.setItem("velvetCakeCart", JSON.stringify(cart));
  updateCartUI();
}

function toggleCart() {
  const drawer = document.getElementById("cartDrawer");
  if (drawer) {
    drawer.classList.toggle("open");
    if (drawer.classList.contains("open")) {
      drawer.style.display = "block";
    }
  }
}

function addCustomToCart(cake, wId, tId, mId, pId) {
  const wSel = document.getElementById(wId);
  const tSel = document.getElementById(tId);
  const mInput = document.getElementById(mId);
  const pTag = document.getElementById(pId);

  if (!pTag) {
    alert("Error: Price ID (" + pId + ") HTML mein nahi mili!");
    return;
  }

  const weight = wSel ? wSel.options[wSel.selectedIndex].text.split("—")[0].trim() : "500g";
  const type = tSel ? tSel.value : "Eggless";
  const msg = mInput ? mInput.value.trim() : "";
  const price = Number(pTag.textContent.replace(/[^0-9]/g, ""));

  const fullName = `${cake} (${weight}, ${type})${msg ? ` — Msg: "${msg}"` : ""}`;
  cart.push({ name: fullName, price: price });
  saveCart();

  const drawer = document.getElementById("cartDrawer");
  if (drawer) {
    drawer.classList.add("open");
    drawer.style.display = "block";
  } else {
    alert(`"${cake}" cart mein add ho gaya hai!`);
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
}

function updateCartUI() {
  const countEl = document.getElementById("cartCount");
  const itemsEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");

  if (countEl) countEl.textContent = cart.length;
  if (!itemsEl || !totalEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `<p class="empty-msg">Your cart is empty. Add a cake to order!</p>`;
    totalEl.textContent = "₹0";
    return;
  }

  let total = 0;
  itemsEl.innerHTML = cart
    .map((item, idx) => {
      total += item.price;
      return `
        <div class="cart-row" style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #eee;">
          <div>
            <strong>${item.name}</strong><br>
            <span>₹${item.price}</span>
          </div>
          <button class="remove-btn" onclick="removeFromCart(${idx})">Remove</button>
        </div>
      `;
    })
    .join("");

  totalEl.textContent = `₹${total}`;
}
// 4. WhatsApp Order Checkout & Customer Enquiry
function checkoutWhatsApp() {
  if (cart.length === 0) {
    alert("Pehle cart mein kam se kam ek cake add karein!");
    return;
  }

  let total = 0;
  const list = cart
    .map((item, i) => {
      total += item.price;
      return `${i + 1}. ${item.name} — ₹${item.price}`;
    })
    .join("\n");

  const msg = `Hello! I want to order these cakes:\n\n${list}\n\n💰 *Total Amount:* ₹${total}`;
  window.open(`https://wa.me{SHOP_WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
}

function sendCustomerQuery(e) {
  e.preventDefault();
  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const note = document.getElementById("custNote").value.trim();

  const text = `Hello! Customer Enquiry:\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n📝 *Request:* ${note}`;
  window.open(`https://wa.me{SHOP_WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank");
}

// 5. Image Slider & Price Calculator
const slidesTrack = document.getElementById("slidesTrack");
if (slidesTrack) {
  const slides = document.querySelectorAll(".slide-item");
  const dotsRow = document.getElementById("dotsRow");
  let index = 0;

  if (dotsRow && slides.length > 0) {
    slides.forEach((_, i) => {
      const dot = document.createElement("span");
      dot.className = i === 0 ? "dot active" : "dot";
      dot.onclick = () => {
        index = i;
        refreshSlider();
      };
      dotsRow.appendChild(dot);
    });

    const allDots = document.querySelectorAll(".dot");
    function refreshSlider() {
      slidesTrack.style.transform = `translateX(-${index * 100}%)`;
      allDots.forEach((d, i) => d.classList.toggle("active", i === index));
    }

    setInterval(() => {
      index = (index + 1) % slides.length;
      refreshSlider();
    }, 3000);
  }
}

function updatePrice(id, base) {
  const wEl = document.getElementById(`w-${id}`);
  const pEl = document.getElementById(`p-${id}`);
  if (wEl && pEl) {
    const mult = parseFloat(wEl.value);
    pEl.textContent = `₹${Math.round(base * mult)}`;
  }
}

// 6. Owner Panel (Add & Delete Custom Cakes)
const OWNER_PIN = "2027";
let customCakes = JSON.parse(localStorage.getItem("velvetCustomCakes")) || [];

function openOwnerNextPage() {
  if (sessionStorage.getItem("isCakeOwner") === "true") {
    window.location.href = "owner.html";
    return;
  }
  const enteredPin = prompt("Enter Owner Secret PIN:");
  if (enteredPin === OWNER_PIN) {
    sessionStorage.setItem("isCakeOwner", "true");
    window.location.href = "owner.html";
  } else if (enteredPin !== null) {
    alert("Wrong PIN! Only the website owner can access this page.");
  }
}

if (window.location.pathname.includes("owner.html")) {
  if (sessionStorage.getItem("isCakeOwner") !== "true") {
    const pin = prompt("Security Check: Enter Owner Secret PIN:");
    if (pin === OWNER_PIN) {
      sessionStorage.setItem("isCakeOwner", "true");
    } else {
      alert("Access Denied!");
      window.location.href = "orders.html";
    }
  }
}

function logoutOwnerPage() {
  sessionStorage.removeItem("isCakeOwner");
  window.location.href = "orders.html";
}

function saveCakeFromOwnerPage(e) {
  e.preventDefault();
  const name = document.getElementById("newCakeName").value.trim();
  const cat = document.getElementById("newCakeCat").value.trim();
  const price = Number(document.getElementById("newCakePrice").value);
  const img = document.getElementById("newCakeImg").value.trim();

  customCakes.push({ name, cat, price, img });
  localStorage.setItem("velvetCustomCakes", JSON.stringify(customCakes));
  alert(`"${name}" added! Redirecting to menu...`);
  window.location.href = "orders.html";
}

function deleteCustomCake(index) {
  const confirmPin = prompt("Enter Owner Secret PIN to DELETE this cake:");
  if (confirmPin === OWNER_PIN) {
    const deletedName = customCakes[index].name;
    customCakes.splice(index, 1);
    localStorage.setItem("velvetCustomCakes", JSON.stringify(customCakes));
    renderOwnerManageList();
    renderCustomCakes();
    alert(`"${deletedName}" deleted!`);
  } else if (confirmPin !== null) {
    alert("Wrong PIN! Cake was NOT deleted.");
  }
}

function renderOwnerManageList() {
  const listBox = document.getElementById("ownerManageList");
  if (!listBox) return;

  if (customCakes.length === 0) {
    listBox.innerHTML = `<p style="color:#6B5347;">Abhi tak koi naya cake add nahi kiya gaya hai.</p>`;
    return;
  }

  listBox.innerHTML = customCakes
    .map(
      (cake, idx) => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid #F0E7DD;">
        <div>
          <strong>${cake.name}</strong> <span style="color:#6B5347;">(${cake.cat} — ₹${cake.price})</span>
        </div>
        <button class="remove-btn" onclick="deleteCustomCake(${idx})">Delete Cake ✕</button>
      </div>`
    )
    .join("");
}

function renderCustomCakes() {
  const grid = document.getElementById("ordersGrid");
  const tabsContainer = document.querySelector(".category-tabs");
  if (!grid || !tabsContainer) return;

  document.querySelectorAll(".custom-added-card").forEach((el) => el.remove());

  customCakes.forEach((cake, index) => {
    const uid = 100 + index;
    const catKey = cake.cat.toLowerCase().trim();

    if (!tabsContainer.querySelector(`[data-filter="${catKey}"]`)) {
      const newTab = document.createElement("button");
      newTab.className = "tab-btn";
      newTab.dataset.filter = catKey;
      newTab.textContent = cake.cat;
      newTab.onclick = function () {
        filterOrders(catKey, this);
      };
      tabsContainer.appendChild(newTab);
    }

    const card = document.createElement("div");
    card.className = "order-item-card custom-added-card";
    card.dataset.category = catKey;
    card.dataset.price = cake.price;
    card.innerHTML = `
      <div class="photo-slot"><img src="${cake.img}" alt="${cake.name}" /></div>
      <div class="card-details">
        <span class="badge-gold">${cake.cat}</span>
        <h3>${cake.name}</h3>
        <div class="controls">
          <select id="w-${uid}" onchange="updatePrice(${uid}, ${cake.price})">
            <option value="1">500g — ₹${cake.price}</option>
            <option value="1.85">1 Kg — ₹${Math.round(cake.price * 1.85)}</option>
          </select>
          <select id="t-${uid}">
            <option value="Eggless">Eggless</option>
            <option value="Regular">Regular</option>
          </select>
        </div>
        <input type="text" id="m-${uid}" class="msg-box" placeholder="Message on cake" />
        <div class="bottom-bar">
          <span class="price-tag" id="p-${uid}">₹${cake.price}</span>
          <button class="btn-main" onclick="addCustomToCart('${cake.name}', 'w-${uid}', 't-${uid}', 'm-${uid}', 'p-${uid}')">+ Add to Cart</button>
        </div>
      </div>`;
    grid.appendChild(card);
  });
}

// 7. Page Load Initialization
window.addEventListener("DOMContentLoaded", () => {
  renderCustomCakes();
  renderOwnerManageList();
  updateCartUI();

  const params = new URLSearchParams(window.location.search);
  const selectedCat = params.get("cat");

  if (document.getElementById("ordersGrid")) {
    if (selectedCat) {
      filterOrders(selectedCat, null);
      setTimeout(() => {
        const section = document.getElementById("all-orders");
        if (section) section.scrollIntoView({ behavior: "smooth" });
      }, 200);
    } else {
      filterOrders("all", null);
    }
  }
});
// नीचे फुटर पर स्क्रॉल करते ही शेफ को चलाना और बीच में रोकना
window.addEventListener("scroll", () => {
  const track = document.getElementById("footerAnimTrack");
  const chefImg = document.getElementById("walkingChef");

  if (track && chefImg) {
    const position = track.getBoundingClientRect().top;
    const screenHeight = window.innerHeight;

    if (position < screenHeight - 40) {
      chefImg.classList.add("start-walk");
    }
  }
});
