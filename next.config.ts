/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // autorise toutes les images externes (ex: Unsplash, CDN)
      },
    ],
  },
};

export default nextConfig;
