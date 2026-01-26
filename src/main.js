import "./styles.css";

window.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("is-ready");
});

const defaultMenuItems = [
  {
    id: "combo-sol",
    name: "Combo Sol Dorado",
    description: "Pollo crispy, salsa miel, papas y bebida.",
    price: 8.5,
    mediaClass: "one",
    image: "",
    showInMenu: true,
  },
  {
    id: "wrap-picante",
    name: "Wrap Picante",
    description: "Carne sazonada, verduras crujientes y crema.",
    price: 6.2,
    mediaClass: "two",
    image: "",
    showInMenu: true,
  },
  {
    id: "tacos-lava",
    name: "Tacos Lava",
    description: "Tripleta de tacos con salsa roja intensa.",
    price: 7.1,
    mediaClass: "three",
    image: "",
    showInMenu: true,
  },
  {
    id: "burger-sol",
    name: "Hamburguesa Sol y Fuego",
    description:
      "Pan brioche dorado, doble carne, queso fundido y salsa de ajies dulces.",
    price: 9.4,
    mediaClass: "detail",
    image: "",
    showInMenu: false,
  },
];

const defaultPromoItem = {
  id: "promo-del-dia",
  name: "Promo Fuego Express",
  description: "Hamburguesa doble, papas y bebida lista en minutos.",
  price: 7.9,
  mediaClass: "promo",
  image: "",
  showInMenu: false,
};

const STORAGE_KEY = "demo-menu-items";
const PROMO_KEY = "demo-promo-item";

const createMenuItemId = (name) => {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || "platillo"}-${suffix}`;
};

const loadMenuItems = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [...defaultMenuItems];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item) => {
        const id = item.id || createMenuItemId(item.name || "platillo");
        const isDetail = id === "burger-sol";
        return {
          id,
          name: item.name || "Platillo",
          description: item.description || "",
          price: Number(item.price) || 0,
          mediaClass: item.mediaClass || (isDetail ? "detail" : "one"),
          image: item.image || "",
          showInMenu: isDetail ? false : item.showInMenu !== false,
        };
      });
    }
  } catch (error) {
    return [...defaultMenuItems];
  }
  return [...defaultMenuItems];
};

const saveMenuItems = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(menuItems));
  } catch (error) {
    // Ignore storage errors for demo purposes.
  }
};

let menuItems = loadMenuItems();

const loadPromoItem = () => {
  try {
    const raw = localStorage.getItem(PROMO_KEY);
    if (!raw) {
      return { ...defaultPromoItem };
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return {
        ...defaultPromoItem,
        ...parsed,
        id: "promo-del-dia",
        mediaClass: "promo",
        showInMenu: false,
      };
    }
  } catch (error) {
    return { ...defaultPromoItem };
  }
  return { ...defaultPromoItem };
};

const savePromoItem = (item) => {
  try {
    localStorage.setItem(PROMO_KEY, JSON.stringify(item));
  } catch (error) {
    // Ignore storage errors for demo purposes.
  }
};

let promoItem = loadPromoItem();

let cartItems = [];
let deliveryOption = "delivery";

const yearTarget = document.querySelector("[data-year]");
if (yearTarget) {
  yearTarget.textContent = String(new Date().getFullYear());
}

const cartCount = document.querySelector(".cart-count");
const brandArea = document.querySelector(".brand");
const isAdminPage = document.body?.dataset.page === "admin";
const adminPanel = document.querySelector("[data-admin-panel]");
const adminForm = document.querySelector("[data-admin-form]");
const promoForm = document.querySelector("[data-promo-form]");
const promoPreview = promoForm?.querySelector("[data-promo-preview]");
const adminList = document.querySelector("[data-admin-list]");
const adminPreview = adminForm?.querySelector("[data-admin-preview]");
const demoModal = document.querySelector('[data-modal="demo"]');

const formatPrice = (value) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    currencyDisplay: "code",
    minimumFractionDigits: 2,
  }).format(value);

const getCatalogItem = (id) => menuItems.find((item) => item.id === id);

const getMediaStyle = (item) => {
  if (!item?.image) {
    return "";
  }
  return `style="background-image: url('${item.image}')"`;
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });

const renderDetailPrice = () => {
  const detailPrice = document.querySelector("[data-detail-price]");
  const detailItem = getCatalogItem("burger-sol");
  const detailMedia = document.querySelector(".detail-media");
  const detailName = document.querySelector("[data-detail-name]");
  const detailDescription = document.querySelector("[data-detail-description]");
  if (!detailPrice || !detailItem) {
    return;
  }
  detailPrice.textContent = formatPrice(detailItem.price);
  if (detailName) {
    detailName.textContent = detailItem.name;
  }
  if (detailDescription) {
    detailDescription.textContent = detailItem.description;
  }
  if (detailMedia && detailItem.image) {
    detailMedia.style.backgroundImage = `url('${detailItem.image}')`;
    detailMedia.style.backgroundSize = "cover";
    detailMedia.style.backgroundPosition = "center";
  }
};

const syncCartItems = () => {
  cartItems = cartItems.map((item) => {
    const menuItem = getCatalogItem(item.id);
    if (!menuItem) {
      return item;
    }
    return {
      ...item,
      name: menuItem.name,
      price: menuItem.price,
      image: menuItem.image || item.image,
      mediaClass: menuItem.mediaClass || item.mediaClass,
    };
  });
};

const renderPromo = () => {
  const promoName = document.querySelector("[data-promo-name]");
  const promoDescription = document.querySelector("[data-promo-description]");
  const promoPrice = document.querySelector("[data-promo-price]");
  const promoMedia = document.querySelector("[data-promo-media]");
  const promoPlate = document.querySelector("[data-promo-plate]");
  const promoHeroPrice = document.querySelector("[data-promo-hero-price]");
  if (!promoName || !promoDescription || !promoPrice) {
    return;
  }
  promoName.textContent = promoItem.name;
  promoDescription.textContent = promoItem.description;
  promoPrice.textContent = formatPrice(promoItem.price);
  if (promoHeroPrice) {
    promoHeroPrice.textContent = formatPrice(promoItem.price);
  }
  if (promoMedia && promoItem.image) {
    promoMedia.style.backgroundImage = `url('${promoItem.image}')`;
    promoMedia.style.backgroundSize = "cover";
    promoMedia.style.backgroundPosition = "center";
  }
  if (promoPlate) {
    if (promoItem.image) {
      promoPlate.style.backgroundImage = `url('${promoItem.image}')`;
      promoPlate.style.backgroundSize = "cover";
      promoPlate.style.backgroundPosition = "center";
    } else {
      promoPlate.style.backgroundImage = "";
    }
  }
};

const addToCart = (id) => {
  if (!id) {
    return;
  }
  const existing = cartItems.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
    return;
  }
  const item = getCatalogItem(id);
  if (!item) {
    if (id === "promo-del-dia") {
      cartItems = [
        ...cartItems,
        {
          id: promoItem.id,
          name: promoItem.name,
          note: "Promocion del dia",
          price: promoItem.price,
          qty: 1,
          mediaClass: promoItem.mediaClass,
          image: promoItem.image || "",
        },
      ];
    }
    return;
  }
  cartItems = [
    ...cartItems,
    {
      id: item.id,
      name: item.name,
      note: "Sin nota",
      price: item.price,
      qty: 1,
      mediaClass: item.mediaClass || "one",
      image: item.image || "",
    },
  ];
};

const updateCartCount = () => {
  if (!cartCount) {
    return;
  }
  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = String(totalCount);
};

const renderFeatured = () => {
  const grid = document.querySelector(".card-grid");
  if (!grid) {
    return;
  }

  const items = menuItems.filter((item) => item.showInMenu !== false);
  grid.innerHTML = items
    .map(
      (item) => `
        <article class="food-card">
          <div class="card-media ${item.mediaClass}" ${getMediaStyle(item)}></div>
          <div class="card-body">
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <div class="card-row">
              <span class="price">${formatPrice(item.price)}</span>
              <button class="mini-button" data-add data-id="${item.id}">
                Agregar
              </button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
};

const renderCart = () => {
  const list = document.querySelector(".cart-list");
  const summary = document.querySelector(".cart-summary");
  if (!list || !summary) {
    return;
  }

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.qty,
    0
  );
  const shipping =
    subtotal > 0 && deliveryOption === "delivery" ? 30 : 0;
  const total = subtotal + shipping;

  list.innerHTML = cartItems
    .map(
      (item) => `
        <article class="cart-item" data-id="${item.id}">
          <div class="cart-thumb ${item.mediaClass}" ${getMediaStyle(item)}></div>
          <div class="cart-info">
            <h3>${item.name}</h3>
            <p>${item.note}</p>
          </div>
          <div class="cart-qty">
            <button aria-label="Disminuir" data-action="decrease">-</button>
            <span>${item.qty}</span>
            <button aria-label="Aumentar" data-action="increase">+</button>
          </div>
          <span class="price">${formatPrice(item.price * item.qty)}</span>
        </article>
      `
    )
    .join("");

  summary.innerHTML = `
    <h3>Resumen</h3>
    <div class="summary-row">
      <span>Subtotal</span>
      <span>${formatPrice(subtotal)}</span>
    </div>
    <div class="summary-row summary-option">
      <label>
        <input
          type="radio"
          name="delivery-option"
          value="delivery"
          ${deliveryOption === "delivery" ? "checked" : ""}
        />
        Envio (hasta 10 km)
      </label>
      <label>
        <input
          type="radio"
          name="delivery-option"
          value="pickup"
          ${deliveryOption === "pickup" ? "checked" : ""}
        />
        Retiro en sucursal
      </label>
    </div>
    <div class="summary-row">
      <span>Envio</span>
      <span>${formatPrice(shipping)}</span>
    </div>
    <div class="summary-row total">
      <span>Total</span>
      <span>${formatPrice(total)}</span>
    </div>
    <button class="cta-button solid" data-cta="go-checkout">
      Continuar pago
    </button>
  `;

  updateCartCount();
};

const renderAdminList = () => {
  if (!adminList) {
    return;
  }
  adminList.innerHTML = menuItems
    .filter((item) => item.id !== "promo-del-dia")
    .map((item) => {
      const imageStyle = item.image
        ? `style="background-image: url('${item.image}')"`
        : "";
      const removeDisabled = item.id === "burger-sol" ? "disabled" : "";
      return `
        <article class="admin-item" data-id="${item.id}">
          <div class="admin-thumb ${item.mediaClass || ""}" ${imageStyle}></div>
          <div class="admin-fields">
            <label>
              Nombre
              <input type="text" value="${item.name}" data-admin-name />
            </label>
            <label>
              Descripcion
              <textarea rows="2" data-admin-description>${item.description}</textarea>
            </label>
            <label>
              Precio MXN
              <input type="number" step="0.1" value="${item.price}" data-admin-price />
            </label>
            <label class="admin-toggle">
              <input type="checkbox" data-admin-show ${
                item.showInMenu !== false ? "checked" : ""
              } />
              Mostrar en menu
            </label>
            <label>
              Cambiar foto
              <input type="file" accept="image/*" data-admin-image />
            </label>
          </div>
          <div class="admin-actions">
            <button class="mini-button" data-admin-action="save">Guardar</button>
            <button class="mini-button" data-admin-action="remove" ${removeDisabled}>
              Eliminar
            </button>
          </div>
        </article>
      `;
    })
    .join("");
};

const toggleAdminPanel = () => {
  if (!adminPanel) {
    return;
  }
  const isOpen = adminPanel.classList.toggle("is-open");
  adminPanel.setAttribute("aria-hidden", String(!isOpen));
  document.body.classList.toggle("admin-active", isOpen);
  if (isOpen) {
    scrollToSection(".admin-panel");
  }
};

renderFeatured();
syncCartItems();
renderCart();
renderDetailPrice();
renderAdminList();
renderPromo();

if (isAdminPage && adminPanel) {
  adminPanel.classList.add("is-open");
  adminPanel.setAttribute("aria-hidden", "false");
  document.body.classList.add("admin-active");
}

const scrollToSection = (selector) => {
  const section = document.querySelector(selector);
  if (!section) {
    return;
  }
  section.scrollIntoView({ behavior: "smooth", block: "start" });
};

const focusCheckoutName = () => {
  const input = document.querySelector('[data-field="name"]');
  if (input) {
    input.focus({ preventScroll: true });
  }
};

const setBodyLock = (locked) => {
  document.body.style.overflow = locked ? "hidden" : "";
};

let adminClicks = 0;
let adminTimer;
if (brandArea) {
  brandArea.addEventListener("click", () => {
    adminClicks += 1;
    if (adminTimer) {
      clearTimeout(adminTimer);
    }
    adminTimer = setTimeout(() => {
      adminClicks = 0;
    }, 500);
    if (adminClicks >= 3) {
      adminClicks = 0;
      if (!isAdminPage) {
        window.location.href = "/admin.html";
      }
    }
  });
}

const checkoutForm = document.querySelector(".checkout-form");
const checkoutMessage = checkoutForm?.querySelector(".form-message");
const orderModal = document.querySelector('[data-modal="order"]');
const orderSummary = orderModal?.querySelector(".order-summary");
const orderTotal = orderModal?.querySelector(".order-total");
const successCode = orderModal?.querySelector(".success-code");
let lastOrderCode = "";

const setCheckoutMessage = (message, isError) => {
  if (!checkoutMessage) {
    return;
  }
  checkoutMessage.textContent = message;
  checkoutMessage.dataset.state = isError ? "error" : "success";
};

const validateCheckout = () => {
  if (!checkoutForm) {
    return false;
  }
  const nameInput = checkoutForm.querySelector('[data-field="name"]');
  const addressInput = checkoutForm.querySelector('[data-field="address"]');
  const paymentSelect = checkoutForm.querySelector('[data-field="payment"]');

  const name = nameInput?.value.trim();
  const address = addressInput?.value.trim();
  const payment = paymentSelect?.value.trim();

  if (cartItems.length === 0) {
    setCheckoutMessage("Agrega al menos un item al carrito.", true);
    return false;
  }

  if (!name || !address || !payment) {
    setCheckoutMessage(
      "Completa nombre, direccion y metodo de pago para continuar.",
      true
    );
    return false;
  }
  return true;
};

const openOrderModal = () => {
  if (!orderModal) {
    return;
  }
  orderModal.dataset.state = "open";
  orderModal.setAttribute("aria-hidden", "false");
  setBodyLock(true);
};

const closeOrderModal = () => {
  if (!orderModal) {
    return;
  }
  orderModal.dataset.state = "closed";
  orderModal.setAttribute("aria-hidden", "true");
  setBodyLock(false);
};

const openDemoModal = () => {
  if (!demoModal) {
    return;
  }
  demoModal.dataset.state = "open";
  demoModal.setAttribute("aria-hidden", "false");
  setBodyLock(true);
};

const closeDemoModal = () => {
  if (!demoModal) {
    return;
  }
  demoModal.dataset.state = "closed";
  demoModal.setAttribute("aria-hidden", "true");
  setBodyLock(false);
};

const updatePreview = (preview, imageUrl) => {
  if (!preview) {
    return;
  }
  if (imageUrl) {
    preview.style.backgroundImage = `url('${imageUrl}')`;
    preview.style.backgroundSize = "cover";
    preview.style.backgroundPosition = "center";
    preview.textContent = "";
  } else {
    preview.style.backgroundImage = "";
    preview.textContent = "Vista previa";
  }
};

if (adminForm) {
  const nameField = adminForm.querySelector('[data-admin-field="name"]');
  const descriptionField = adminForm.querySelector(
    '[data-admin-field="description"]'
  );
  const priceField = adminForm.querySelector('[data-admin-field="price"]');
  const showField = adminForm.querySelector('[data-admin-field="show"]');
  const imageField = adminForm.querySelector('[data-admin-field="image"]');

  if (imageField) {
    imageField.addEventListener("change", async () => {
      const file = imageField.files?.[0];
      if (!file) {
        imageField.dataset.image = "";
        updatePreview(adminPreview, "");
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      imageField.dataset.image = dataUrl;
      updatePreview(adminPreview, dataUrl);
    });
  }

  adminForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = nameField?.value.trim();
    const description = descriptionField?.value.trim();
    const price = Number.parseFloat(priceField?.value || "0");
    const showInMenu = Boolean(showField?.checked);
    if (!name || !description || Number.isNaN(price)) {
      return;
    }

    const image = imageField?.dataset.image || "";
    const newItem = {
      id: createMenuItemId(name),
      name,
      description,
      price,
      mediaClass: "one",
      image,
      showInMenu,
    };
    menuItems = [newItem, ...menuItems];
    saveMenuItems();
    renderFeatured();
    renderDetailPrice();
    renderAdminList();
    adminForm.reset();
    if (imageField) {
      imageField.dataset.image = "";
    }
    updatePreview(adminPreview, "");
  });
}

if (promoForm) {
  const promoNameField = promoForm.querySelector('[data-promo-field="name"]');
  const promoDescriptionField = promoForm.querySelector(
    '[data-promo-field="description"]'
  );
  const promoPriceField = promoForm.querySelector('[data-promo-field="price"]');
  const promoImageField = promoForm.querySelector('[data-promo-field="image"]');

  const hydratePromoForm = () => {
    if (promoNameField) {
      promoNameField.value = promoItem.name;
    }
    if (promoDescriptionField) {
      promoDescriptionField.value = promoItem.description;
    }
    if (promoPriceField) {
      promoPriceField.value = promoItem.price;
    }
    if (promoImageField) {
      promoImageField.dataset.image = promoItem.image || "";
    }
    updatePreview(promoPreview, promoItem.image);
  };

  hydratePromoForm();

  if (promoImageField) {
    promoImageField.addEventListener("change", async () => {
      const file = promoImageField.files?.[0];
      if (!file) {
        promoImageField.dataset.image = "";
        updatePreview(promoPreview, "");
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      promoImageField.dataset.image = dataUrl;
      updatePreview(promoPreview, dataUrl);
    });
  }

  promoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = promoNameField?.value.trim();
    const description = promoDescriptionField?.value.trim();
    const price = Number.parseFloat(promoPriceField?.value || "0");
    if (!name || !description || Number.isNaN(price)) {
      return;
    }
    const image = promoImageField?.dataset.image || promoItem.image || "";
    promoItem = {
      ...promoItem,
      name,
      description,
      price,
      image,
      id: "promo-del-dia",
      mediaClass: "promo",
      showInMenu: false,
    };
    savePromoItem(promoItem);
    renderPromo();
    hydratePromoForm();
  });
}

if (adminList) {
  adminList.addEventListener("change", async (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }
    if (input.type !== "file") {
      return;
    }
    const file = input.files?.[0];
    const row = input.closest(".admin-item");
    if (!file || !row) {
      input.dataset.image = "";
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    input.dataset.image = dataUrl;
    const thumb = row.querySelector(".admin-thumb");
    if (thumb) {
      thumb.style.backgroundImage = `url('${dataUrl}')`;
      thumb.style.backgroundSize = "cover";
      thumb.style.backgroundPosition = "center";
    }
  });

  adminList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-admin-action]");
    if (!button) {
      return;
    }
    const row = button.closest(".admin-item");
    const id = row?.dataset.id;
    if (!id) {
      return;
    }
    if (button.dataset.adminAction === "remove") {
      if (id === "burger-sol") {
        return;
      }
      menuItems = menuItems.filter((item) => item.id !== id);
      cartItems = cartItems.filter((item) => item.id !== id);
      saveMenuItems();
      renderFeatured();
      renderCart();
      renderAdminList();
      return;
    }

    if (button.dataset.adminAction === "save") {
      const nameInput = row.querySelector("[data-admin-name]");
      const descriptionInput = row.querySelector("[data-admin-description]");
      const priceInput = row.querySelector("[data-admin-price]");
      const showInput = row.querySelector("[data-admin-show]");
      const imageInput = row.querySelector("[data-admin-image]");
      const name = nameInput?.value.trim();
      const description = descriptionInput?.value.trim();
      const price = Number.parseFloat(priceInput?.value || "0");
      if (!name || !description || Number.isNaN(price)) {
        return;
      }
      const image = imageInput?.dataset.image;
      menuItems = menuItems.map((item) => {
        if (item.id !== id) {
          return item;
        }
        return {
          ...item,
          name,
          description,
          price,
          showInMenu: Boolean(showInput?.checked),
          image: image || item.image,
        };
      });
      cartItems = cartItems.map((item) => {
        if (item.id !== id) {
          return item;
        }
        const menuItem = getCatalogItem(id);
        if (!menuItem) {
          return item;
        }
        return {
          ...item,
          name: menuItem.name,
          price: menuItem.price,
          image: menuItem.image || item.image,
        };
      });
      saveMenuItems();
      renderFeatured();
      renderCart();
      renderDetailPrice();
      renderAdminList();
    }
  });
}

const renderOrderSummary = () => {
  if (!orderSummary || !orderTotal) {
    return;
  }
  if (cartItems.length === 0) {
    orderSummary.innerHTML = "<p>Tu carrito esta vacio.</p>";
    orderTotal.textContent = "";
    return;
  }
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.qty,
    0
  );
  const shipping =
    subtotal > 0 && deliveryOption === "delivery" ? 30 : 0;
  const total = subtotal + shipping;

  orderSummary.innerHTML = cartItems
    .map(
      (item) => `
        <div class="summary-item">
          <div>
            <strong>${item.name}</strong>
            <span>${item.qty} x ${formatPrice(item.price)}</span>
          </div>
          <span>${formatPrice(item.price * item.qty)}</span>
        </div>
      `
    )
    .join("");

  orderTotal.innerHTML = `
    <div class="summary-item">
      <span>Subtotal</span>
      <span>${formatPrice(subtotal)}</span>
    </div>
    <div class="summary-item">
      <span>${
        deliveryOption === "delivery" ? "Envio (hasta 10 km)" : "Retiro en sucursal"
      }</span>
      <span>${formatPrice(shipping)}</span>
    </div>
    <div class="summary-item total">
      <span>Total</span>
      <span>${formatPrice(total)}</span>
    </div>
  `;
};

const showOrderSuccess = () => {
  if (!orderModal) {
    return;
  }
  if (successCode && lastOrderCode) {
    successCode.textContent = lastOrderCode;
  }
  orderModal.dataset.state = "success";
};

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    addToCart(addButton.dataset.id);
    renderCart();
    return;
  }

  const qtyButton = event.target.closest("[data-action]");
  if (qtyButton) {
    const cartItem = qtyButton.closest(".cart-item");
    const id = cartItem?.dataset.id;
    if (!id) {
      return;
    }
    const item = cartItems.find((entry) => entry.id === id);
    if (!item) {
      return;
    }
    if (qtyButton.dataset.action === "increase") {
      item.qty += 1;
    } else {
      item.qty -= 1;
      if (item.qty <= 0) {
        cartItems = cartItems.filter((entry) => entry.id !== id);
      }
    }
    renderCart();
    return;
  }

  const ctaButton = event.target.closest("[data-cta]");
  if (!ctaButton) {
    return;
  }
  const action = ctaButton.dataset.cta;
  if (action === "start-order" || action === "view-menu") {
    scrollToSection("#destacados");
  } else if (action === "open-cart") {
    scrollToSection("#carrito");
  } else if (action === "go-checkout") {
    scrollToSection("#pago");
    setTimeout(focusCheckoutName, 250);
  } else if (action === "open-demo") {
    openDemoModal();
  } else if (action === "confirm-order") {
    if (!validateCheckout()) {
      return;
    }
    renderOrderSummary();
    openOrderModal();
  } else if (action === "close-modal") {
    const modal = event.target.closest(".modal");
    if (modal?.dataset.modal === "demo") {
      closeDemoModal();
    } else {
      closeOrderModal();
    }
  } else if (action === "finalize-order") {
    lastOrderCode = `FS-${Math.floor(Math.random() * 900 + 100)}`;
    setCheckoutMessage(
      `Pedido confirmado. Codigo ${lastOrderCode}. Te avisaremos cuando salga.`,
      false
    );
    checkoutForm?.reset();
    cartItems = [];
    renderCart();
    showOrderSuccess();
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) {
    return;
  }
  if (target.name === "delivery-option") {
    deliveryOption = target.value === "pickup" ? "pickup" : "delivery";
    renderCart();
  }
});

const revealItems = document.querySelectorAll("[data-reveal]");
if (revealItems.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
      return;
    }
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    });
    if ("caches" in window) {
      caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
    }
  });
}
