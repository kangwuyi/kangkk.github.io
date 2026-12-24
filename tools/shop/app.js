const products = [
  {
    id: "mount-fuji",
    title: "Mount Fuji from Lake Yamanaka",
    artist: "Takahashi Shōtei",
    price: 900,
    regularPrice: 1500,
    image: "./assets/images/mount-fuji.jpg",
    discount: "40% off",
  }
];

const homeProducts = products;

const popularWorks = [
  { title: "The Pioneer", artist: "Winslow Homer", price: 1600 },

];

const editorials = {
  "the-artists-manifesto": {
    title: "The Artist's Manifesto",
    author: "by Andreea Nemes",
    image: "assets/images/blog-artists-manifesto.jpg",
    paragraphs: [
      "This editorial considers how art can change the way people see the world, and how the meaning of a work can be more open than a single interpretation.",
      "A gallery is a place to look closely, make connections, and leave room for questions that do not have one simple answer.",
    ],
  },
};

const productGrid = document.querySelector("[data-product-grid]");
const filterNote = document.querySelector("[data-filter-note]");
const drawer = document.querySelector("[data-drawer]");
const drawerTitle = document.querySelector("[data-drawer-title]");
const drawerContent = document.querySelector("[data-drawer-content]");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
let activeArtist = "all";
let openDrawer = "";
let sortDirection = 1;
const siteRoot = document.body.dataset.siteRoot || "./";
const purchaseUrl = "http://http.jd.com";
const placeholderImage = `${siteRoot}assets/images/placeholder.png`;
const resolveImage = (image) => `${siteRoot}${image.replace(/^\.\//, "")}`;

function useImagePlaceholder(image) {
  if (image.dataset.placeholderApplied) return;
  image.dataset.placeholderApplied = "true";
  image.src = placeholderImage;
}

document.addEventListener(
  "error",
  (event) => {
    if (event.target instanceof HTMLImageElement) useImagePlaceholder(event.target);
  },
  true,
);

document.querySelectorAll("img").forEach((image) => {
  if (image.complete && image.naturalWidth === 0) useImagePlaceholder(image);
});

const formatPrice = (amount) =>
  `€${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 }).format(amount)},00`;

function renderProducts() {
  if (!productGrid) return;
  const visibleProducts =
    activeArtist === "all" ? homeProducts : homeProducts.filter((product) => product.artist === activeArtist);

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-image-wrap">
            <img src="${resolveImage(product.image)}" alt="${product.title}" loading="lazy" />
            ${product.discount ? `<span class="sale-tag">${product.discount}</span>` : ""}
          </div>
          <div class="product-details">
            <h3>${product.title}</h3>
            <p class="product-artist">${product.artist}</p>
            <p class="product-price">
              ${product.regularPrice ? `<del>${formatPrice(product.regularPrice)}</del> ` : ""}
              ${product.regularPrice ? `<strong>${formatPrice(product.price)}</strong>` : formatPrice(product.price)}
            </p>
            <a class="quick-add" href="${purchaseUrl}" aria-label="Go to purchase ${product.title}">+</a>
          </div>
        </article>`,
    )
    .join("");

  if (filterNote) {
    filterNote.hidden = activeArtist === "all";
    filterNote.textContent =
      activeArtist === "all"
        ? ""
        : visibleProducts.length
          ? `Showing works by ${activeArtist}. Choose “Shop all” to reset the collection.`
          : `No works by ${activeArtist} are featured in this local homepage sample.`;
  }
}

function renderPopularWorks() {
  const workList = document.querySelector("[data-work-list]");
  if (!workList) return;
  workList.innerHTML = popularWorks
    .map(
      (work) => `
        <div class="work-row">
          <a class="work-title" href="#new-additions">${work.title}</a>
          <span class="work-artist">${work.artist}</span>
          <span class="work-price">from ${formatPrice(work.price)}</span>
        </div>`,
    )
    .join("");
}

function renderEditorial() {
  const articlePage = document.querySelector("[data-article-page]");
  if (!articlePage) return;
  const post = editorials[new URLSearchParams(location.search).get("post")];
  if (!post) {
    location.replace("./");
    return;
  }

  document.title = `${post.title} — MoFA`;
  articlePage.querySelector("[data-article-title]").textContent = post.title;
  articlePage.querySelector("[data-article-author]").textContent = post.author;
  const image = articlePage.querySelector("[data-article-image]");
  if (!image.dataset.placeholderApplied) image.src = resolveImage(`./${post.image}`);
  image.alt = post.title;
  articlePage.querySelector("[data-article-body]").innerHTML = post.paragraphs
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("");
}

function showDrawer(name) {
  openDrawer = name;
  if (!drawer || !drawerTitle || !drawerContent || !drawerBackdrop) return;
  drawerTitle.textContent = "Menu";
  drawerContent.innerHTML = `
    <nav class="drawer-links" aria-label="Main menu">
      <a href="${siteRoot}#new-additions">The Collection</a>
      <a href="${siteRoot}collections/books/">Bookshop</a>
      <a href="${siteRoot}blogs/news/">Editorials</a>
      <a href="${siteRoot}pages/about-us/">About</a>
    </nav>`;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  drawerBackdrop.hidden = false;
  document.body.classList.add("drawer-open");
}

function hideDrawer() {
  openDrawer = "";
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  drawerBackdrop.hidden = true;
  document.body.classList.remove("drawer-open");
}

document.querySelectorAll("[data-open-drawer]").forEach((button) => {
  button.addEventListener("click", () => showDrawer(button.dataset.openDrawer));
});

document.addEventListener("click", (event) => {
  const closeButton = event.target.closest("[data-close-drawer]");
  if (closeButton) hideDrawer();

  const artistLink = event.target.closest("[data-artist]");
  if (artistLink) {
    activeArtist = artistLink.dataset.artist;
    renderProducts();
    document.querySelectorAll(".artist-nav [data-artist]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.artist === activeArtist);
    });
    hideDrawer();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && openDrawer) hideDrawer();
});

document.querySelectorAll("[data-sort]").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.sort;
    popularWorks.sort((a, b) => {
      const comparison = key === "price" ? a.price - b.price : a[key].localeCompare(b[key]);
      return comparison * sortDirection;
    });
    sortDirection *= -1;
    renderPopularWorks();
  });
});

document.querySelectorAll("[data-newsletter-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    form.querySelector("[data-form-message]").textContent =
      `Thanks — ${email} is signed up for local demo updates.`;
    event.currentTarget.reset();
  });
});

renderProducts();
renderPopularWorks();
renderEditorial();
