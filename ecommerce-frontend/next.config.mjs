/** @type {import('next').NextConfig} */
const nextConfig = {
     reactStrictMode: true,
  images: {
    domains: ["127.0.0.1", "localhost",'via.placeholder.com'],
  },
  env: {
    API_BASE_URL: "http://127.0.0.1:8000/api",
  },
};

export default nextConfig;
