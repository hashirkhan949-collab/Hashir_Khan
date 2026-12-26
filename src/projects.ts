// Real projects, taken from the previous portfolio. Covers are self-hosted WebP in /public/projects.
// Behance only exposes 404px thumbnails publicly; swap in higher-res covers when available.
export type Project = { slug: string; title: string; category: string; year: number; description: string; link: string; w: number; h: number }

export const PROJECTS: Project[] = [
  { slug: "motion-ad-showreel-product-ads-saas-wordpress", title: "Motion Ad Showreel — Product Ads for SaaS & WordPress", category: "Motion Graphics", year: 2026, description: "Motion graphics product ads", link: "https://www.behance.net/gallery/260325057/Motion-Ad-Showreel-Product-Ads-for-SaaS-WordPress", w: 404, h: 316 },
  { slug: "tank-warfare-mobile-game-ui-ux-design", title: "Tank Warfare — Mobile Game UI/UX Design", category: "Game UI/UX Design", year: 2026, description: "Mobile game UI/UX case study", link: "https://www.behance.net/gallery/259833941/Tank-Warfare-Mobile-Game-UIUX-Design", w: 404, h: 316 },
  { slug: "black-myth-wukong-cinematic-trailer-ai-concept", title: "Black Myth Wukong Cinematic Trailer AI Concept", category: "AI Cinematic", year: 2026, description: "AI-generated concept trailer", link: "https://www.behance.net/gallery/253479117/Black-Myth-Wukong-Cinematic-Trailer-AI-Concept", w: 404, h: 316 },
  { slug: "jelly-smash", title: "Jelly Smash", category: "Game Trailer", year: 2025, description: "Game trailer", link: "https://www.behance.net/gallery/235333957/Jelly-Smash", w: 404, h: 316 },
  { slug: "super-market-simulator", title: "Super Market Simulator", category: "Game Trailer", year: 2025, description: "Game trailer", link: "https://www.behance.net/gallery/235332553/Super-Market-Simulator", w: 404, h: 316 },
  { slug: "highway-racer-game-trailer", title: "HIGHWAY RACER GAME TRAILER", category: "Game Trailer", year: 2025, description: "Racing game trailer", link: "https://www.behance.net/gallery/235277343/HIGHWAY-RACER-GAME-TRAILER", w: 404, h: 316 },
  { slug: "instant-checkout-for-woocommerce", title: "Instant Checkout for WooCommerce", category: "Brand Video", year: 2024, description: "Product brand video", link: "https://www.behance.net/gallery/205174101/Instant-Checkout-for-WooCommerce", w: 404, h: 316 },
  { slug: "license-manager-for-woocommerce", title: "license manager for WooCommerce", category: "Brand Video", year: 2024, description: "Brand video", link: "https://www.behance.net/gallery/199591195/license-manager-for-WooCommerce-brand-video", w: 404, h: 316 },
  { slug: "post-smtp-mobile-app-2d-animation", title: "Post SMTP Mobile App (2d animation)", category: "2D Animation", year: 2024, description: "Mobile app animation", link: "https://www.behance.net/gallery/190206709/Post-SMTP-Mobile-App-%282d-animation%29", w: 404, h: 316 },
  { slug: "post-smtp-pro-microsoft-365-extension", title: "Post SMTP Pro Microsoft 365 Extension", category: "2D Animation", year: 2024, description: "Extension animation", link: "https://www.behance.net/gallery/190205713/Post-SMTP-ProMicrosoft-365-Extension-%282d-animation%29", w: 404, h: 316 },
  { slug: "payment-plans-brand-video", title: "Payment Plans brand video", category: "Brand Video", year: 2023, description: "Brand video", link: "https://www.behance.net/gallery/180885345/Payment-Plans-brand-video", w: 404, h: 316 },
  { slug: "password-protected-brand-video", title: "Password protected brand video", category: "Brand Video", year: 2023, description: "Brand video", link: "https://www.behance.net/gallery/180884561/Password-protected-brand-video-showcase", w: 404, h: 316 },
  { slug: "user-registration-plugin-explainer", title: "User Registration plugin explainer", category: "Explainer", year: 2023, description: "Explainer video", link: "https://www.behance.net/gallery/162252143/User-Registration-plugin-2d-explainer-video", w: 404, h: 316 },
  { slug: "currency-switcher", title: "Currency switchER", category: "Brand Video", year: 2021, description: "Brand video", link: "https://www.behance.net/gallery/133730383/Currency-switchER", w: 404, h: 316 },
]

export const CATEGORIES = ['All', ...Array.from(new Set(PROJECTS.map((p) => p.category)))]
