# PrivaPDF

[Open PrivaPDF](https://privapdf.my.id/en) · [Bahasa Indonesia](./README.id.md)

Scan a stack of paper, put the pages in order, and sign the finished PDF in your browser. PrivaPDF processes your files on your device. You don’t need an account, and your documents stay on your device.

PrivaPDF uses React, Vite, and WebAssembly (WASM). The source code is licensed under **AGPL-3.0-or-later**. The background removal tool runs IMG.LY’s ISNet models directly in the browser with ONNX Runtime Web. The U²-Net and ISNet models from rembg use Apache-2.0. Text recognition uses `tesseract.js` (Apache-2.0) and language data from `@tesseract.js-data` (MIT).

## Choosing a view and language

PrivaPDF opens in app view on your first visit. Use the three-dot menu in the top right to switch views or set the default for this browser. You can also open [app view](https://privapdf.my.id/en/app) or [classic web](https://privapdf.my.id/en/web) directly.

PrivaPDF opens in Indonesian if it’s your browser’s primary language. Otherwise, it opens in English. You can switch languages from the three-dot menu. Your browser remembers your choice.

Search for “merge PDF” or “gabung PDF” in either language. To keep your most frequently used tools handy, go to Home in app view and select **Customize**. You can add up to six tools to Quick access.

## All 45 tools

| Tool | What you can do |
| --- | --- |
| Merge PDF | Combine PDFs, rearrange files or pages, and remove pages you don't need. |
| Split PDF | Split a PDF into separate files by page, range, or group. |
| Delete pages | Choose which pages to remove and save a new PDF. |
| Reorder pages | Drag pages into the order you want. |
| Rotate pages | Rotate one or more PDF pages left, right, or upside down. |
| Page numbers | Choose the position, font, starting number, and Arabic or Roman numerals. |
| Watermark | Place text or an image at the center, in a custom position, or in a repeating pattern. You can use your own TTF or OTF fonts. |
| Pages per sheet | Fit two or four pages on a sheet, or make a folded booklet. The layout respects page rotation and cropping. Booklets get blank pages as needed to make the page count a multiple of four. |
| Resize pages | Fit each page to A4, F4, Letter, or Legal without stretching or cutting off content. |
| Split page | Divide each sheet into two or four pages for book scans and posters. |
| Insert pages | Insert blank pages, lined paper, or another PDF at a specific page number. |
| Header & footer | Add an organization name, print date, or custom label at the top and bottom of each page. |
| Reverse pages | Put the last page first and the first page last to fix scans in reverse order. |
| Compare PDFs | View two versions side by side and highlight visual changes on each page. |
| Repair PDF | Try to reopen a damaged PDF by rebuilding its structure and cross-reference table. |
| Extract images | Save embedded images at their original pixel dimensions in one ZIP file. |
| Inspect PDF | Check the PDF version, page sizes, objects, fonts, encryption, and attachments. |
| Crop pages | Trim each page separately or apply the same crop to the entire PDF. |
| Compress PDF | Choose Light to keep text selectable. Medium and Strong turn pages into 144 or 108 dpi JPEGs and download the new file only if it is smaller. |
| Unlock PDF | Use qpdf to unlock a PDF with its user password or remove owner restrictions. |
| Protect PDF | Protect the PDF with AES-256 encryption. Set a password for opening it and optionally a separate owner password. |
| Attach files | Embed up to nine files of any type, keeping existing attachments and the original pages. |
| Extract attachments | Check the names and sizes of embedded files. Download them individually or together in a ZIP file. |
| Edit metadata | Change the title, author, subject, keywords, and creator. PrivaPDF rewrites XMP, keeps PDF/A identification, and discards old revision information. |
| Edit PDF text | Edit a line or add text, including in full screen. PrivaPDF checks the saved PDF for unintended changes. |
| Redact PDF | Black out sensitive details. Marked pages become 144 dpi images. Other pages keep their selectable text. |
| Sanitize PDF | Remove metadata, attachments, JavaScript, and revision history before sharing a PDF. |
| PDF to image | Save each page as a PNG or JPEG. Download the images separately or in one ZIP file. |
| Scan documents | Use your phone camera or choose JPG, PNG, WebP, or HEIC files if supported. Check corners, perspective, and filters before saving up to 10 pages in one A4 PDF. |
| OCR for scans | Recognize Indonesian and English text. Save a searchable PDF with a text layer or download a TXT file. |
| PDF to text, Markdown & HTML | Export text to TXT, Markdown, or HTML. Heading levels are inferred from font sizes. |
| Text & Markdown to PDF | Type, paste, or open text and Markdown. Choose a paper size and preview the PDF. |
| Grayscale PDF | Render pages as grayscale or high-contrast black and white images for printing. The output has no selectable text layer. |
| Flatten to image PDF | Render each page at your chosen DPI and save the images together in one PDF. OCR can still read the text. Use Redact PDF to remove sensitive content. |
| Bookmarks & outline | Add, edit, or delete bookmarks and nested headings that jump to specific pages. |
| Annotate PDF | Highlight, underline, strike out, draw boxes, or leave sticky notes on the page. |
| Verify digital signatures | Check detached PKCS#7/CMS signatures against the signed PDF revision and view certificate details. This local check does not verify the trust chain, revocation status, or signing time. |
| Sign / stamp | Draw a signature or use a PNG or JPG. Place it on the pages you choose. This adds a visible mark without a digital certificate. |
| Fill out forms | Type in fields, tick checkboxes, and choose options from dropdowns in a PDF form. |
| Flatten forms | Make form entries and annotations part of the page. Annotations without a usable appearance are discarded, while links remain. Unlock protected files first. |
| Image to PDF | Save a PNG or JPEG image as a PDF. |
| Image tools | Resize, compress, or convert PNG, JPEG, and WebP images in batches. This also removes EXIF data such as GPS coordinates. |
| Image watermark | Add text or a logo to PNG, JPEG, or WebP photos. Use the same controls as for PDFs. Multiple outputs are bundled in a ZIP file. |
| Remove background | Remove the background with AI or pick a color to erase. Save a transparent PNG or choose a new background color. |
| Office to PDF | Convert DOCX, DOC, XLSX, XLS, PPTX, PPT, ODT, ODS, ODP, RTF, CSV, or HTML to PDF. |

**File limits.** Most tools accept files up to 50 MB each. When a tool accepts multiple files, you can choose up to 10 files totaling 120 MB. This includes files added later to a merge and the main PDF when adding up to nine attachments. Extract attachments accepts a PDF of up to 120 MB and allows up to 120 MB of extracted files in total.

If you drop several files on a tool that accepts only one, PrivaPDF uses the first supported file. On a touchscreen, hold a card or row for about a quarter of a second before dragging it. Swiping immediately scrolls the page. With a mouse, drag right away.

## Running PrivaPDF locally

Install npm and Node.js `^20.19.0` or `>=22.12.0` for Vite 8.

```bash
git clone https://github.com/wannet2213/privapdf.git privapdf
cd privapdf
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Most tools work right away. To try Office conversion, OCR, or AI background removal before your first build, run the relevant commands below and restart the development server.

Every `npm run build` runs `setup:office`, `setup:ocr`, `setup:models`, and `setup:imgly` in that order before TypeScript and Vite. The first build needs internet access to download the AI models. Later builds reuse the local files.

### Office to PDF

```bash
npm run setup:office
```

The script sets up eight threads for LibreOffice, configures image processing, and increases the worker startup timeout from 2 to 10 minutes. It updates the files in `public/wasm/office/` as needed, including their gzip and Brotli copies. Compression reduces the 237 MB download to about 75 MB with gzip or 50 MB with Brotli.

Restart the development server. When you select a file, the browser starts loading LibreOffice. PrivaPDF uses that same instance to convert the file, then closes it. If opening the document or saving the PDF stalls, PrivaPDF automatically retries with the original file.

### AI background removal

```bash
npm run setup:models
npm run setup:imgly
```

| Option | Model | Approximate download |
| --- | --- | --- |
| Maximum | imgly ISNet fp32 | 168 MB |
| Balanced (default) | imgly ISNet fp16 | 84 MB |
| Light | imgly ISNet quint8 | 42 MB |
| Fast | u2netp via `onnxruntime-web` | 4 MB |

The first time you use AI, your browser downloads the selected model and one ONNX runtime. The runtime is about 11 MB for `ort-wasm-simd-threaded.wasm` or 22 MB with WebGPU. The browser can reuse the files through the Cache API. **Solid color** works without an AI model.

### English and Indonesian OCR

```bash
npm run setup:ocr
```

This command copies about 16 MB from `node_modules` without downloading anything else. It includes the worker, three WASM LSTM cores, and `best_int` language data. The browser downloads one core (about 3.9 MB), Indonesian data (1.2 MB), and English data (2.9 MB). The first download totals about 8 MB. Tesseract stores language data in IndexedDB.

Each build copies the OCR files from the installed packages to keep the worker and core files in sync with `tesseract.js`.

## Hosting PrivaPDF

`npm run build` creates a static site in `dist/`. You can serve it without an application server or a database. Check these settings on any host.

1. **Headers for Office conversion.** Send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. LibreOffice needs both headers for access to `SharedArrayBuffer`.
2. **Extensionless URLs.** Serve `/tools/merge` from `tools/merge.html` and follow the same pattern for the other routes. Return HTTP 404 for missing pages and assets. Use `Cache-Control: no-cache` for HTML where possible.
3. **File types.** Serve `.wasm` as `application/wasm`. Check that the build contains no raw `.ts` source files.

The build generates `sitemap.xml`, `robots.txt`, and HTML in both languages. Routes without a language prefix follow your saved choice or browser language. Links starting with `/en`, such as `/en/web/tools/merge`, always open in English. Canonical links and the sitemap use `https://privapdf.my.id` by default. For your own domain, run `VITE_SITE_URL=https://pdf.example.com npm run build`.

After deployment, submit the sitemap URL to Google Search Console, for example `https://privapdf.my.id/sitemap.xml`. Use URL Inspection to check the home page and your most visited tools.

### 1. Built-in server

```bash
npm run build
npm run serve
PORT=9000 npm run serve
HOST=127.0.0.1 npm run serve
```

`scripts/serve-dist.mjs` needs no extra dependencies. It handles security headers, COOP/COEP, extensionless URLs, 404 responses, and the WASM MIME type. Hashed assets use `immutable` and `index.html` uses `no-cache`. The server prefers Brotli, then gzip, then the original file, depending on what the browser supports.

The server uses plain HTTP. For public access, set up HTTPS through a reverse proxy or Cloudflare Tunnel. Office to PDF requires HTTPS or `localhost`.

For systemd, copy the [sample unit](./systemd/privapdf.service) to `/etc/systemd/system/` and adjust `WorkingDirectory`, `ExecStart`, and `PORT`. Then run the following command.

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now privapdf
```

After updating the source, run `npm run build && sudo systemctl restart privapdf`. The server reads `dist/` directly from disk. The files installed in `public/` survive a `git pull`.

If the proxy or tunnel runs on the same machine, set `HOST=127.0.0.1` to keep the port local and forward requests to `http://127.0.0.1:<PORT>`. The server already sends security headers. Make sure the proxy doesn't duplicate COOP or COEP, since browsers can reject duplicate headers.

### 2. nginx or Caddy on a VPS

Build the site and copy `dist/` to a directory such as `/var/www/privapdf`. Check the destination before running `rsync --delete`. It removes files from the destination if they don't exist in the source.

```bash
npm run build
rsync -a --delete dist/ user@server:/var/www/privapdf/
```

Example nginx configuration for `/etc/nginx/conf.d/privapdf.conf`

```nginx
server {
    listen 80;
    server_name your-domain.example;
    root /var/www/privapdf;
    index index.html;

    add_header Cross-Origin-Opener-Policy same-origin always;
    add_header Cross-Origin-Embedder-Policy require-corp always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header X-Frame-Options DENY always;
    add_header Permissions-Policy "camera=(self), microphone=(), geolocation=()" always;

    gzip_static on;

    location / {
        try_files $uri $uri.html $uri/ =404;
        expires epoch;
    }

    location ~ ^/(assets|wasm|models|imgly|tesseract)/ {
        try_files $uri =404;
    }
}
```

Example `Caddyfile`

```caddyfile
your-domain.example {
    root * /var/www/privapdf
    @page not path /assets/* /wasm/* /models/* /imgly/* /tesseract/*
    try_files @page {path} {path}.html
    header {
        Cross-Origin-Opener-Policy same-origin
        Cross-Origin-Embedder-Policy require-corp
        X-Content-Type-Options nosniff
        Referrer-Policy strict-origin-when-cross-origin
        X-Frame-Options DENY
        Permissions-Policy "camera=(self), microphone=(), geolocation=()"
    }
    file_server {
        precompressed gzip br
    }
}
```

Caddy sets up HTTPS automatically. For nginx, install a TLS certificate with a tool such as Certbot. With `brotli_static on;` in nginx or `precompressed br` in Caddy, the Office download takes about 50 MB with Brotli compared with 75 MB with gzip.

### 3. Cloudflare Pages, Vercel, or Netlify

The repository includes `public/_headers` and `vercel.json` for COOP/COEP and other security headers. Set the build command to `npm run build` and the output directory to `dist`. Check that the host serves HTML pages at extensionless URLs.

If your host supports build caching, cache `public/models/` and `public/imgly/` to avoid downloading the AI models on every deployment.

If the host limits individual files to 25 MB, some LibreOffice files won't fit. To deploy without Office, exclude `dist/wasm/office/` when uploading the build.

Office to PDF will be unavailable on that deployment. Other tools work as long as their own files are present. Serving the Office files separately would also require changes to the loader.

### Hosting requirements by feature

| Feature | Requirements |
| --- | --- |
| 26 PDF and image tools, including both attachment tools | Standard static hosting. |
| Scan documents | Standard static hosting. Device camera opens the native camera app on supported phones. |
| OCR for scans | Serve the `dist/tesseract/` directory generated by the build. No special headers required. |
| AI background removal | Serve the model files and ONNX. The Cache API needs a secure context. Without it, the browser may need to download the model again each session. |
| Office to PDF | Serve the WASM files over HTTPS or localhost with COOP/COEP. Open the site directly in a current version of Chrome, Edge, or Firefox. Embedded previews and WebViews aren't supported. |

### Checking the build and deployment

`npm run build` runs `scripts/check-dist.mjs`. It checks for raw `.ts` and `.tsx` files in `dist/`, references to `assets/*.ts`, `data:` URLs passed to `new Worker(<var>)`, and missing worker bundles. These issues can pass type checks and local tests, then break workers in production. Run `npm run check:dist` to inspect an existing build.

Replace the example domain with your own and check the server responses after deployment.

```bash
curl -sI https://your-domain.example/ | grep -i cross-origin
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' \
  https://your-domain.example/wasm/office/soffice.wasm
curl -s -o /dev/null -w '%{http_code}\n' \
  https://your-domain.example/assets/tidak-ada.js
curl -s -o /dev/null -w '%{http_code}\n' \
  https://your-domain.example/tesseract/worker.min.js
curl -s https://your-domain.example/ | grep -c googleapis
```

Look for both cross-origin headers, a 200 response with `application/wasm`, a 404 for the missing script, and a 200 for the OCR worker if installed. The last command should print 0.

## Development

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with COOP/COEP. |
| `npm run serve` | Serve the production build on one port. |
| `npm run setup:office` | Copy LibreOffice WASM, extend the timeout, and create gzip and Brotli files. |
| `npm run setup:models` | Download u2netp and ONNX. |
| `npm run setup:imgly` | Download the imgly models. The script verifies the manifest SHA-256 and checks each chunk before writing it. Review the new manifest and update `MANIFEST_SHA256` when upgrading. |
| `npm run setup:ocr` | Copy Tesseract and the language data. |
| `npm run check` | Check TypeScript types. |
| `npm run check:dist` | Inspect the current build without rebuilding. |
| `npm test` | Run all Vitest tests. |
| `npm run build` | Set up Office, OCR, and the AI models, then build and check the production site in `dist/`. |
| `npm audit` | Check dependencies for known vulnerabilities. |

Before pushing, run `npm run check`, `npm test`, and `npm audit`. Check that all tests pass and the audit reports zero vulnerabilities.

For a tunnel or custom development domain, set `VITE_ALLOWED_HOSTS` to a comma-separated list of hostnames. For example, run `VITE_ALLOWED_HOSTS=dev.example.com npm run dev`. Avoid `allowedHosts: true` because Vite checks the `Host` header to prevent DNS rebinding.

Keep `new URL(...)` inside `new Worker(...)`. If you store the URL in a variable first, Vite can treat the TypeScript source as a regular asset and the worker will fail in production.

```ts
// Vite bundles this worker with a hashed filename.
new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

// Avoid this pattern. Vite may copy the raw .ts file into dist.
const url = new URL('./worker.ts', import.meta.url);
new Worker(url, { type: 'module' });
```

### Files omitted from the repository

| Location | Contents | Command |
| --- | --- | --- |
| `public/wasm/office/` | LibreOffice WASM, about 237 MB plus gzip and Brotli copies. Some files exceed GitHub's 100 MB file limit. | `npm run setup:office` |
| `public/models/bg/` | u2netp and ONNX, about 40 MB | `npm run setup:models` |
| `public/imgly/` | Three ISNet variants, about 330 MB | `npm run setup:imgly` |
| `public/tesseract/` | Tesseract and language data, about 16 MB | `npm run setup:ocr` |
| `dist/` | The production site | `npm run build` |

## Privacy and security

PrivaPDF processes documents and passwords in browser memory. It doesn't collect telemetry or send documents to a server. PDF tools clear session data when you leave the tool or the browser sends `pagehide` or `beforeunload`. Browsers and operating systems can't guarantee immediate erasure of every copy in memory. Follow your organization's procedures for documents that require data loss prevention (DLP) controls or forensic erasure.

The scanner keeps a temporary draft in IndexedDB so you can recover photos after a reload. It clears the draft when you leave the scanner or the browser signals the end of the session. If the browser closes unexpectedly, leftover drafts expire after 24 hours. The scanner clears expired drafts the next time it opens.

Your browser also saves your default view, Quick access shortcuts, and supporting files for the tools. Downloads stay on your device until you delete them. Only open attachments from sources you trust.

The [security audit](./SECURITY-AUDIT.md) covers the version available on the audit date. It doesn't cover later changes.

### What changes inside a PDF?

- **Edit PDF text** replaces original text operators with empty `TJ` operations of the same width so other text stays in place. It tries to match the original font, size, color, angle, and weight. Font names, `FontDescriptor`, and stroke rendering help identify bold or italic text. PrivaPDF also removes corresponding replacement text in `/ActualText`, `/Alt`, and `/E` and cleans related structure elements. qpdf rewrites the file and PDF.js checks the result.
- **Redact PDF** turns marked pages into 144 dpi images. It removes annotations, links, forms, bookmarks, and metadata throughout the output because they can carry sensitive information. qpdf prunes unused shared resources.
- **Sanitize PDF** removes document information, XMP, `PieceInfo`, attachments including those referenced by comments or structure elements, XFA packets, automatic actions, and JavaScript in Rendition, 3D, and RichMedia. qpdf rewrites the file to discard past revisions. Page content, links, ordinary forms, and bookmarks remain. PrivaPDF rejects dynamic XFA forms because removing XFA would erase the form contents.

## Troubleshooting

### Files and scans

- **A file was rejected.** Check the format, extension, and size. PrivaPDF compares the file signature with the expected format. For Excel, use `.xls` or `.xlsx`. Without a file extension or a MIME type from the browser, PrivaPDF can't identify the file.
- **A photo is missing.** Confirm the photo in the camera app. Once it appears in the list, check the markers in **Adjust corners**. If automatic correction fails, the original stays in the session. PrivaPDF strips location data from JPEGs and uses the source resolution for corrections and filters when the browser and device can handle it.
- **Dragging on a phone scrolls the page.** Hold the card for about a quarter of a second until it lifts, then drag it.
- **OCR won't load.** Run `npm run build` and check that the server serves the files in `dist/tesseract/`. For recognition errors, check for blur, tilted pages, or low resolution. OCR supports Indonesian and English.
- **OCR skips a page.** To avoid duplicate text, OCR skips pages with at least 100 non-whitespace characters.

### PDF output

- **Annotations look different.** Medium and Strong compression, PDF to image, and Redact PDF use the print view. Only annotations with the `Print` flag appear, including print-only annotations. This lets processing continue in an inactive tab. The redaction preview uses the same print view.
- **Compression didn't start a download.** If Medium or Strong produces a file at least as large as the original, try Light. This is common with text and vector graphics.
- **The font changed.** Embedded fonts often contain only the original characters. For missing letters, PrivaPDF tries Helvetica, Times, or Courier in a similar style using the font name, `/FontWeight`, `ForceBold`, and `Italic`. Characters outside WinAnsi may appear as `?`.
- **Text in a scan can't be edited.** Selectable text may be an invisible OCR layer. Editing it would leave the image unchanged. Use Redact PDF to cover sensitive information.
- **Original text remains or nearby text changed.** PDF.js checks each edit after saving. Inspect the page in the warning, especially if a Form XObject contains the text or a single text operator spans multiple lines. Use Redact PDF for sensitive information.
- **A page is too large to convert.** Choose Standard (1x) or High (2x) to stay within the browser's canvas limits.
- **No form fields appear.** Check that the PDF has AcroForm fields. On a regular page, use Edit PDF text or Sign / stamp. Use Flatten forms to make annotations part of the page.

### Server and browser

- **Office reports `SharedArrayBuffer` or `crossOriginIsolated` errors.** Open the site directly in a browser over HTTPS or `localhost`. Check that the server sends exactly one COOP and one COEP header.
- **Office conversion is slow or fails.** Run `npm run setup:office` and restart the development server. The first download starts when you select a document. With Brotli, the browser downloads about 50 MB and compiles the WASM code. Conversions time out after 10 minutes.
- **Processing stalls.** After about 20 seconds without progress, check the status message. If processing doesn't resume, reload the page and try again.
- **The build fails in `scripts/check-dist.mjs` or the server returns `video/mp2t` for `.ts`.** Check the worker example under Development. Fix the reference to the TypeScript source and rebuild before deploying.
- **“Blocked request. This host is not allowed”.** Restart the server with `VITE_ALLOWED_HOSTS=yourdomain.example npm run dev`.
- **A direct link returns 404.** Check for the route's HTML file in `dist/`. For nginx, check `try_files $uri $uri.html $uri/ =404`.
- **An old version still appears.** The built-in server and the configurations above return 404 for deleted assets. If the browser still shows the old version, unregister the service worker and reload.
