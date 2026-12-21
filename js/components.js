
/* =========================================
   BROOKS AIR — SHARED COMPONENTS
========================================= */

const path = window.location.pathname;

const basePath = path.includes("/pages/admin/")
    ? "../.."
    : path.includes("/pages/")
        ? ".."
        : ".";

const pageLinks = [
    ["Home", `${basePath}/index.html`],
    ["Shop", `${basePath}/pages/shop.html`],
    ["About", `${basePath}/pages/about.html`],
    ["Technology", `${basePath}/pages/technology.html`],
    ["Contact", `${basePath}/pages/contact.html`]
];

function renderHeader() {
    const target = document.getElementById("site-header");

    if (!target) return;

    const navigation = pageLinks.map(([name, url]) => `
        <a href="${url}">${name}</a>
    `).join("");

    target.innerHTML = `
        <header class="site-header">
            <div class="container header-inner">

                <a class="logo" href="${basePath}/index.html">
                    <img
                        src="${basePath}/Asset/Brooks_Air.jpeg"
                        alt="BROOKS AIR logo"
                    >
                    <span>BROOKS AIR</span>
                </a>

                <nav class="main-nav" id="main-navigation">
                    ${navigation}
                </nav>

                <div class="header-actions">
                    <a href="${basePath}/pages/account.html">
                        Account
                    </a>

                    <a href="${basePath}/pages/cart.html">
                        Cart
                    </a>

                    <button
                        class="menu-toggle"
                        id="menu-toggle"
                        type="button"
                        aria-label="Open navigation"
                        aria-expanded="false"
                    >
                        ☰
                    </button>
                </div>

            </div>
        </header>
    `;

    const toggle = document.getElementById("menu-toggle");
    const navigationElement =
        document.getElementById("main-navigation");

    toggle?.addEventListener("click", () => {
        const isOpen =
            navigationElement.classList.toggle("open");

        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.textContent = isOpen ? "✕" : "☰";
    });
}

function renderFooter() {
    const target = document.getElementById("site-footer");

    if (!target) return;

    target.innerHTML = `
        <footer class="site-footer">
            <div class="container">

                <div class="footer-grid">

                    <div class="footer-brand">
                        <img
                            src="${basePath}/Asset/Brooks_Air.jpeg"
                            alt="BROOKS AIR"
                        >

                        <h3>BROOKS AIR</h3>

                        <p>
                            MOVE BEYOND LIMITS.
                            Designed for those who move forward.
                        </p>
                    </div>

                    <div class="footer-column">
                        <h3>Explore</h3>
                        <a href="${basePath}/pages/shop.html">Shop</a>
                        <a href="${basePath}/pages/about.html">Our Story</a>
                        <a href="${basePath}/pages/technology.html">Technology</a>
                    </div>

                    <div class="footer-column">
                        <h3>Support</h3>
                        <a href="${basePath}/pages/faq.html">FAQ</a>
                        <a href="${basePath}/pages/contact.html">Contact</a>
                        <a href="${basePath}/pages/track-order.html">Track Order</a>
                    </div>

                    <div class="footer-column">
                        <h3>Legal</h3>
                        <a href="${basePath}/pages/privacy-policy.html">Privacy</a>
                        <a href="${basePath}/pages/terms.html">Terms</a>
                        <a href="${basePath}/pages/returns-refunds.html">Returns</a>
                    </div>

                </div>

                <div class="footer-bottom">
                    <p>© ${new Date().getFullYear()} BROOKS AIR. All rights reserved.</p>
                    <p>MOVE BEYOND LIMITS.</p>
                </div>

            </div>
        </footer>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
});
