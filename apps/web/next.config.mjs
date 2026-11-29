/*
 * STATIC_EXPORT=1 bo‘lsa (internetga joylashda) sayt oddiy HTML/JS fayllarga eksport qilinadi
 * va ularni API serverining o‘zi beradi — sayt va server bitta manzilda ishlaydi.
 * Oddiy ishlab chiqishda (npm run dev) bu sozlamalar ta'sir qilmaydi.
 */
const isExport = !!process.env.STATIC_EXPORT;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
  images: { unoptimized: isExport },
  // Sinov uchun joylashda tip/ESLint tekshiruvi build'ni to‘xtatmasin (ishlab chiqishda tekshiriladi)
  typescript: { ignoreBuildErrors: isExport },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
