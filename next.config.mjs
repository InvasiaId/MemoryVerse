const isGithubActions = process.env.GITHUB_ACTIONS === "true";
const repoName = "MemoryVerse";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: isGithubActions ? "export" : undefined,
  trailingSlash: isGithubActions ? true : false,
  basePath: isGithubActions ? `/${repoName}` : "",
  assetPrefix: isGithubActions ? `/${repoName}/` : undefined,
  images: {
    unoptimized: true,
  },
  transpilePackages: ["three"],
};

export default nextConfig;
