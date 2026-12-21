
/* =========================================
   BROOKS AIR — HOME PAGE
   SUPABASE PRODUCT CONNECTION
   ========================================= */

import { supabase } from "../supabase.js";


/* HTML SECURITY */

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


/* PRICE FORMAT */

function formatPrice(price) {
    const amount = Number(price);

    if (!Number.isFinite(amount)) {
        return "Price unavailable";
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}


/* GET PRODUCT PRICE */

function getProductPrice(variants = []) {
    const prices = variants
        .filter(variant =>
            variant.is_active === true &&
            variant.price !== null &&
            Number.isFinite(Number(variant.price))
        )
        .map(variant => Number(variant.price));

    if (!prices.length) {
        return null;
    }

    return Math.min(...prices);
}


/* GET PRODUCT IMAGE */

function getProductImage(images = []) {
    const validImages = images
        .filter(image => image.image_url)
        .sort((a, b) => a.sort_order - b.sort_order);

    return validImages[0] || null;
}


/* PRODUCT CARD */

function createProductCard(product) {
    const variants = product.product_variants || [];
    const images = product.product_images || [];

    const price = getProductPrice(variants);
    const image = getProductImage(images);

    const imageHTML = image
        ? `
            <img
                src="${escapeHTML(image.image_url)}"
                alt="${escapeHTML(image.alt_text || product.name)}"
                loading="lazy"
            >
        `
        : `
            <div class="product-image-placeholder">
                BA
            </div>
        `;

    const productURL = `pages/product.html?slug=${encodeURIComponent(product.slug || "")}`;

    return `
        <article class="home-product-card">

            <a href="${productURL}" class="home-product-image">
                ${imageHTML}
                <span class="product-status">BROOKS AIR</span>
            </a>

            <div class="home-product-info">

                <h3>${escapeHTML(product.name)}</h3>

                <p>
                    ${escapeHTML(
                        product.description
                            ? product.description.slice(0, 110)
                            : "Discover the BROOKS AIR collection."
                    )}
                </p>

                <div class="home-product-bottom">

                    <span class="home-product-price">
                        ${price !== null ? formatPrice(price) : "COMING SOON"}
                    </span>

                    <a href="${productURL}" class="home-product-link">
                        DISCOVER ↗
                    </a>

                </div>

            </div>

        </article>
    `;
}


/* LOAD PRODUCTS FROM SUPABASE */

async function loadHomeProducts() {
    const container = document.getElementById("home-products");
    const message = document.getElementById("products-message");

    if (!container) return;

    try {
        const { data: products, error } = await supabase
            .from("products")
            .select(`
                id,
                name,
                slug,
                description,
                created_at,

                product_variants (
                    id,
                    price,
                    compare_at_price,
                    stock_status,
                    size,
                    color,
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
            .order("created_at", { ascending: false })
            .limit(6);

        if (error) {
            throw error;
        }

        container.innerHTML = "";

        if (!products || products.length === 0) {
            container.innerHTML = `
                <div class="products-loading">
                    <p>THE COLLECTION IS CURRENTLY IN DEVELOPMENT.</p>
                    <p>OUR FIRST CREATION IS COMING.</p>
                </div>
            `;

            if (message) {
                message.textContent =
                    "BROOKS AIR 1 — our first signature sneaker is in development.";
            }

            return;
        }

        container.innerHTML = products
            .map(product => createProductCard(product))
            .join("");

        if (message) {
            message.textContent = "";
        }

    } catch (error) {
        console.error("BROOKS AIR product loading error:", error);

        container.innerHTML = `
            <div class="products-loading">
                <p>WE COULDN'T LOAD THE COLLECTION.</p>
                <p>PLEASE TRY AGAIN LATER.</p>
            </div>
        `;

        if (message) {
            message.textContent =
                "The product catalogue is temporarily unavailable.";
        }
    }
}


/* NEWSLETTER NOTICE
   No newsletter table exists in our current
   18-table database. Do not collect emails
   until a real subscription system is added.
*/

function setupNewsletter() {
    const form = document.getElementById("newsletter-form");
    const message = document.getElementById("newsletter-message");

    if (!form || !message) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        message.textContent =
            "Newsletter registration is coming soon. Contact BROOKS AIR for updates.";

        message.style.color = "#ffffff";
    });
}


/* INITIALIZE HOME PAGE */

document.addEventListener("DOMContentLoaded", () => {
    loadHomeProducts();
    setupNewsletter();
});
