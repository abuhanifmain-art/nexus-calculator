import { ToolConfig } from './types';

export const convertToSvgToolConfig: ToolConfig = {
  slug: "convert-to-svg",
  title: "Image to SVG Converter",
  shortDescription: "Convert PNG, JPG, JPEG, WEBP, BMP, GIF, and HEIC images into scalable SVG vector graphics locally in your browser with K-Means++ color quantization, BFS background removal, despeckling, and SVG minification.",
  category: "Image Tools",
  keywords: [
    "convert to svg",
    "image to svg converter",
    "svg converter",
    "turn image into svg",
    "jpg to svg",
    "png to svg",
    "png to vector",
    "webp to svg",
    "raster to svg",
    "vectorize image free"
  ],
  features: [
    "True client-side raster-to-vector path tracing for PNG, JPG, JPEG, WEBP, BMP, GIF, and HEIC — zero server uploads",
    "6 tuned tracing presets: Logo Vector, App Icon, Illustration, Line Art / CNC, Monochrome (custom tint), and Full Color",
    "Border-seeded 4-corner BFS background flood-fill that removes outer backdrops while preserving interior white text and logos",
    "Precision geometry controls: RDP Curve Simplification, Cubic Bézier Smoothing, Sharp Corner Preservation, Despeckle Noise Filter, and Anti-Seam Layer Bleed",
    "Secure sandboxed preview with Side-by-Side zoom, pixel-aligned CSS clip-path Split Swipe, and Checkerboard/Light/Dark backdrops",
    "Integrated Monaco SVG XML editor, extracted hex palette swatches, valid React TypeScript component export, Minified SVG download, and batch ZIP packaging"
  ],
  useCases: [
    "Vectorizing pixelated PNG or JPG company logos into infinitely scalable SVGs for web, Retina screens, and print",
    "Extracting crisp single-pass outlines in Line Art / B&W mode for Cricut, Silhouette vinyl cutters, CNC routers, and laser engravers",
    "Converting flat UI icons and illustrations into minified inline SVGs or React TSX components to eliminate HTTP requests",
    "Processing confidential brand assets, schematics, or NDA client designs 100% privately inside the browser"
  ],
  howToSteps: [
    "Drag and drop PNG, JPG, WEBP, BMP, GIF, or HEIC images (paste with Ctrl+V, or click a 1-click Sample Graphic).",
    "Choose a Preset Mode (Logo Vector, App Icon, Illustration, Line Art / CNC, Monochrome, or Full Color).",
    "Adjust Max Palette Colors, Simplify (RDP), Bézier Smoothing, Sharp Corner Preservation, and Despeckle Noise Filter, then click Re-Vectorize.",
    "Inspect edge fidelity using Side-by-Side zoom or pixel-aligned Split Swipe across Checkerboard, Light, or Dark backdrops.",
    "Download Standard or Minified .svg files, export the entire batch as a ZIP, or copy raw XML and React TSX code."
  ],
  relatedTools: [
    { name: "PNG to SVG", slug: "png-to-svg" },
    { name: "SVG Optimizer", slug: "svg-optimizer" },
    { name: "SVG to PNG", slug: "svg-to-png" },
    { name: "Image Converter", slug: "image-converter" },
    { name: "AI Image Upscaler", slug: "ai-image-upscaler" },
    { name: "Favicon Generator", slug: "favicon-generator" }
  ],
  examples: [],
  faq: [
    {
      question: "How does this Image to SVG converter turn PNG or JPG files into real vectors?",
      answer: "Instead of merely wrapping a raster image inside an SVG container, our local engine runs K-Means++ color quantization, border-seeded BFS background removal, despeckle noise filtering, contour boundary tracing, collinear vertex collapsing, Ramer-Douglas-Peucker simplification, and corner-preserving cubic Bézier curve fitting to emit real mathematical `<path>` elements."
    },
    {
      question: "Are my images uploaded to a server during vectorization?",
      answer: "No. Every tracing, background-removal, minification, and ZIP-export operation executes 100% locally inside your browser using HTML5 Canvas and client-side JavaScript. Your logos and confidential designs never leave your device."
    },
    {
      question: "Why doesn't Remove Background erase white text or eyes inside my logo?",
      answer: "Our engine uses a 4-corner border-seeded Breadth-First Search (BFS) flood-fill. For transparent PNGs, it leaves all opaque white interior pixels untouched; for opaque JPGs, it only removes background pixels physically connected to the outer edges of the image."
    },
    {
      question: "Can I use the generated SVG files with Cricut, Silhouette, or laser engravers?",
      answer: "Yes. Select the Line Art / CNC or Monochrome preset, adjust the Ink Luminance Cutoff slider, and increase Despeckle slightly to remove stray specks. The resulting single-pass vector paths import cleanly into Cricut Design Space, Silhouette Studio, LightBurn, Inkscape, and Illustrator."
    },
    {
      question: "How do I keep sharp corners on logos while smoothing curves?",
      answer: "Use the Sharp Corner Preservation slider alongside Bézier Smoothing. Vertices sharper than the angle threshold remain crisp straight L joints (preventing rounded square corners), while smooth arcs convert into organic cubic Bézier C curves."
    },
    {
      question: "Why is a vectorized photo sometimes larger than the original JPG?",
      answer: "SVG describes shapes as XML text coordinates. Flat logos, icons, and line drawings compress to a few kilobytes, whereas continuous-tone photographs require thousands of color paths. For smaller SVGs, lower Max Palette Colors (4–12), raise Simplify and Despeckle, and download the Minified `.min.svg` output."
    },
    {
      question: "Can I edit the SVG code or export it as a React component?",
      answer: "Yes. Switch to the SVG Code Editor tab to modify `<path>` coordinates or attributes in Monaco Editor with automatic script sanitization, or open Stats & Dev Export to copy a valid TypeScript React component (`.tsx`) or HTML `<picture>` fallback snippet."
    },
    {
      question: "What image formats and batch workflows are supported?",
      answer: "You can drag-and-drop or paste PNG, JPG, JPEG, WEBP, BMP, static GIF, and iPhone HEIC files. Multiple files queue together, can be re-vectorized after tweaking settings, and export together in a single client-side ZIP archive."
    }
  ],
  longDescription: `
## Client-Side Image to SVG Vectorizer (PNG, JPG, WebP, BMP, GIF & HEIC)

Converting a pixelated bitmap into clean **Scalable Vector Graphics (SVG)** lets logos, icons, diagrams, and cut patterns scale infinitely from \`16×16\` favicons to large-format print banners without blur or stair-stepping.

| Feature | Raster Graphics (PNG, JPG, WEBP) | Vector Graphics (SVG) |
| :--- | :--- | :--- |
| **Data Representation** | Fixed pixel grid | Mathematical \`<path>\` curves & fills |
| **Scalability** | Blurs when enlarged | Infinitely sharp at any resolution / DPI |
| **Best For** | Continuous-tone photographs | Logos, icons, line art, CNC/vinyl cutting |
| **Editability** | Pixel-level retouching | Direct XML, CSS, Illustrator & Inkscape edits |

### 5-Stage Browser Vectorization Pipeline
1. **Border-Seeded BFS Background Removal:** Preserves interior white shapes inside logos and automatically respects existing PNG alpha transparency.
2. **K-Means++ Palette Quantization:** Groups image colors into 2–48 optimized brand color layers without dropping high-contrast accents.
3. **Connected-Component Despeckling:** Filters out 1–32 px JPG mosquito-noise dots before contour tracing.
4. **Collinear Merge & RDP Simplification:** Collapses pixel staircases into minimal anchor nodes.
5. **Corner-Preserving Cubic Bézier Fitting & Minification:** Smooths organic curves while keeping sharp corners crisp, then optionally minifies whitespace, \`.0\` decimals, and hex codes.
`
};
