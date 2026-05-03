/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["172.17.189.25", "localhost:3000"],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;