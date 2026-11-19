# Cloudflare Pages

Planned Pages project name: `arpa-tyokalut` (hostname `https://arpa-tyokalut.pages.dev`). This source has no build step: leave the build command blank and set the output directory to `dist`.

For a standalone repository, use repository root as the Pages root directory. For a monorepo, set Root directory to the folder containing this project and output directory to `dist`. Connect the Pages project to the GitHub repository with Git integration so pushes publish automatically.

This copy excludes Sites hosting metadata and its project ID. Update the canonical URLs and `dist/sitemap.xml` if Cloudflare assigns a different `pages.dev` hostname. After the Cloudflare deployment works, submit the four deployed page URLs to IndexNow if desired; a successful submission does not guarantee indexing and does not reach Google.
