
/* =========================================
   BROOKS AIR — SHOP
   Supabase catalogue, search and filters
   ========================================= */

import { supabase } from "../supabase.js";

const productsContainer = document.getElementById("shop-products");
const searchInput = document.getElementById("shop-search");
const sortSelect = document.getElementById("shop-sort");
const availabilitySelect = document.getElementById("shop-availability");
const countElement = document.getElementById("shop-count");
const emptyElement = document.getElementById("shop-empty");
const errorElement = document.getElementById("shop-error");
const resetButton = document.getElementById("shop-reset");

let allProducts = [];

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function getActiveVariants(product) {
    return (product.product_variants || []).filter(
        variant => variant.is_active === true
    );
}

function getPrice(product) {
    const prices = getActiveVariants(product)
        .map(variant => Number(variant.price))
        .filter(price => Number.isFinite(price));

    return prices.length ? Math.min(...prices) : null;
}

function formatPrice(price) {
    if (price === null) return "COMING SOON";

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(price);
}

function getMainImage(product) {
    const images = (product.product_images || [])
        .filter(image => image.image_url)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

    return images[0] || null;
}

function isAvailable(product) {
    return getActiveVariants(product).some(variant =>
        String(variant.stock_status || "").toLowerCase() !== "out_of_stock"
    );
}

function createProductCard(product) {
    const image = getMainImage(product);
    const price = getPrice(product);

    const imageContent = image
        ? `<img src="${escapeHTML(image.image_url)}"
                alt="${escapeHTML(image.alt_text || product.name)}"
                loading="lazy">`
        : `<div class="shop-product-placeholder">BA</div>`;

    const slug = encodeURIComponent(product.slug || "");

    return `
        <article class="shop-product-card">

            <a class="shop-product-image"
               href="product.html?slug=${slug}"
               aria-label="Discover ${escapeHTML(product.name)}">

                ${imageContent}

                <span class="shop-product-tag">
                    BROOKS AIR
                </span>

            </a>

            <div class="shop-product-info">

                <h3>${escapeHTML(product.name)}</h3>

                <p class="shop-product-description">
                    ${escapeHTML(
                        product.description
                            ? product.description.slice(0, 115)
                            : "Discover the BROOKS AIR design."
                    )}
                </p>

                <div class="shop-product-bottom">

                    <span class="shop-product-price">
                        ${formatPrice(price)}
                    </span>

                    <a class="shop-product-link"
                       href="product.html?slug=${slug}">
                        DISCOVER ↗
                    </a>

                </div>

            </div>

        </article>
    `;
}

function renderProducts() {
    const search = searchInput.value.trim().toLowerCase();
    const availability = availabilitySelect.value;
    const sort = sortSelect.value;

    let products = allProducts.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            (product.description || "").toLowerCase().includes(search);

        const matchesAvailability =
            availability === "all" || isAvailable(product);

        return matchesSearch && matchesAvailability;
    });

    if (sort === "price-low") {
        products.sort((a, b) =>
            (getPrice(a) ?? Infinity) - (getPrice(b) ?? Infinity)
        );
    } else if (sort === "price-high") {
        products.sort((a, b) =>
            (getPrice(b) ?? -Infinity) - (getPrice(a) ?? -Infinity)
        );
    } else if (sort === "name") {
        products.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        products.sort((a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        );
    }

    countElement.textContent =
        `${products.length} PRODUCT${products.length === 1 ? "" : "S"}`;

    productsContainer.innerHTML = products
        .map(createProductCard)
        .join("");

    emptyElement.hidden = products.length !== 0;
}

async function loadProducts() {
    errorElement.textContent = "";

    try {
        const { data, error } = await supabase
            .from("products")
            .select(`
                id,
                name,
                slug,
                description,
                created_at,
                status,
                product_variants (
                    id,
                    price,
                    stock_status,
                    is_active
                ),
                product_images (
                    id,
                    image_url,
                    alt_text,
                    sort_order
                )
            `)
            .eq("status", "active")
            .eq("product_variants.is_active", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        allProducts = data || [];
        renderProducts();

    } catch (error) {
        console.error("BROOKS AIR shop error:", error);

        productsContainer.innerHTML = `
            <div class="shop-loading">
                <p>THE COLLECTION COULD NOT BE LOADED.</p>
                <p>PLEASE TRY AGAIN LATER.</p>
            </div>
        `;

        countElement.textContent = "CATALOGUE UNAVAILABLE";
        errorElement.textContent =
            "There was a problem connecting to the product catalogue.";
    }
}

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
availabilitySelect.addEventListener("change", renderProducts);

resetButton.addEventListener("click", () => {
    searchInput.value = "";
    sortSelect.value = "newest";
    availabilitySelect.value = "all";
    renderProducts();
});

loadProducts();
