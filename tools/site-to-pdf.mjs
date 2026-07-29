#!/usr/bin/env node
/**
 * site-to-pdf — Xuất 1 file PDF offline từ một trang HTML (static site).
 * Render bằng Chromium (Puppeteer), KHÔNG dùng Paged.js.
 *
 * Tính năng:
 *   • Số trang ở chân trang (footer) do Chromium sinh.
 *   • Mục lục tổng quan có SỐ TRANG CHÍNH XÁC của từng chương:
 *     chạy 2 lượt — lượt 1 xuất PDF rồi đọc text từng trang (pdfjs) để biết
 *     mỗi chương ở trang nào, điền vào .pnum, rồi xuất lượt 2.
 *   • Bookmark/outline trong PDF (nếu Chromium hỗ trợ).
 *
 * Cách hoạt động phụ thuộc 2 quy ước trong HTML (xem src/pages/print.astro):
 *   • Mỗi chương có 1 neo ẩn:      <span class="pdf-anchor">@@id@@</span>
 *   • Mục lục có ô số trang rỗng:  <span class="pnum" data-target="id"></span>
 *
 * Dùng cho site khác: chỉ cần trang gộp tuân theo 2 quy ước trên
 * (đổi --anchor-class / --pnum-class nếu muốn tên khác).
 *
 * Ví dụ:
 *   node tools/site-to-pdf.mjs --serve dist --route /print/ --out DevOps_Ebook.pdf
 *   node tools/site-to-pdf.mjs --url http://localhost:4321/print/ --out out.pdf
 *   node tools/site-to-pdf.mjs --file dist/print/index.html --out out.pdf
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// ── Đọc tham số dòng lệnh ───────────────────────────────────────
function parseArgs(argv) {
  const a = {
    serve: null, route: '/print/', url: null, file: null,
    out: 'output.pdf', title: '',
    format: 'A4', port: 0,
    anchorClass: 'pdf-anchor', pnumClass: 'pnum',
    toc: true,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    switch (k) {
      case '--serve': a.serve = v; i++; break;
      case '--route': a.route = v; i++; break;
      case '--url': a.url = v; i++; break;
      case '--file': a.file = v; i++; break;
      case '--out': a.out = v; i++; break;
      case '--title': a.title = v; i++; break;
      case '--format': a.format = v; i++; break;
      case '--port': a.port = parseInt(v, 10); i++; break;
      case '--anchor-class': a.anchorClass = v; i++; break;
      case '--pnum-class': a.pnumClass = v; i++; break;
      case '--no-toc': a.toc = false; break;
      case '-h': case '--help': a.help = true; break;
    }
  }
  return a;
}

// ── Static server tối giản (cho --serve) ────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
function startServer(root) {
  const rootAbs = path.resolve(root);
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      try {
        let urlPath = decodeURIComponent(req.url.split('?')[0]);
        let fp = path.join(rootAbs, urlPath);
        if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
        if (!fp.startsWith(rootAbs) || !fs.existsSync(fp)) {
          res.writeHead(404); res.end('Not found'); return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      } catch (e) {
        res.writeHead(500); res.end(String(e));
      }
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

// ── Đọc PDF, trả về text đã bỏ khoảng trắng của từng trang ──────
async function extractPageTexts(buffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  try {
    // workerSrc phải là URL file:// (trên Windows, đường dẫn "D:\..." bị ESM loader từ chối)
    pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
      require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs')
    ).href;
  } catch { /* Node dùng fake worker cũng được */ }
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buffer), isEvalSupported: false, useSystemFonts: false,
  }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    pages.push(tc.items.map((it) => it.str).join('').replace(/\s+/g, ''));
  }
  return pages;
}

function footerTemplate() {
  return `<div style="font-family: Georgia, serif; font-size:9px; color:#777; width:100%; padding:0 15mm; text-align:center;">
    Trang <span class="pageNumber"></span> / <span class="totalPages"></span>
  </div>`;
}
function headerTemplate(title) {
  const t = (title || '').replace(/</g, '&lt;');
  return `<div style="font-family: Georgia, serif; font-size:8px; color:#bbb; width:100%; padding:0 15mm; text-align:right;">${t}</div>`;
}

async function renderPdf(page, opts, withHeaderFooter) {
  const base = {
    format: opts.format,
    printBackground: true,
    displayHeaderFooter: withHeaderFooter,
    headerTemplate: withHeaderFooter ? headerTemplate(opts.title) : '<span></span>',
    footerTemplate: withHeaderFooter ? footerTemplate() : '<span></span>',
    margin: { top: '16mm', bottom: '18mm', left: '15mm', right: '15mm' },
  };
  // Bổ sung outline/tagged nếu phiên bản Chromium hỗ trợ (bookmark trong PDF)
  try {
    return await page.pdf({ ...base, tagged: true, outline: true });
  } catch {
    return await page.pdf(base);
  }
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('Xem hướng dẫn ở đầu file tools/site-to-pdf.mjs');
    return;
  }

  let puppeteer;
  try {
    puppeteer = (await import('puppeteer')).default;
  } catch {
    console.error('✗ Thiếu puppeteer. Chạy:  npm install -D puppeteer pdfjs-dist');
    process.exit(1);
  }

  // Xác định URL nguồn
  let server = null;
  let targetUrl = opts.url;
  if (opts.serve) {
    server = await startServer(opts.serve);
    const { port } = server.address();
    targetUrl = `http://127.0.0.1:${port}${opts.route}`;
  } else if (opts.file) {
    targetUrl = pathToFileURL(path.resolve(opts.file)).href;
  }
  if (!targetUrl) {
    console.error('✗ Cần một trong: --serve <dir> | --url <url> | --file <path>');
    process.exit(1);
  }

  console.log(`▶ Nguồn:  ${targetUrl}`);
  console.log(`▶ Xuất:   ${opts.out}`);

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    // Ảnh ngoài có thể lỗi khi offline — không chờ vô hạn
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 45000 }).catch(async () => {
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    });
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});

    if (opts.toc) {
      // ── Lượt 1: render để dò trang bắt đầu mỗi chương ──
      console.log('  • Lượt 1: dò số trang các chương…');
      const buf1 = await renderPdf(page, opts, true);
      const pageTexts = await extractPageTexts(buf1);

      // Lấy danh sách target cần điền số + neo tương ứng
      const targets = await page.$$eval(`.${opts.pnumClass}[data-target]`, (els) =>
        els.map((el) => el.getAttribute('data-target'))
      );
      const mapping = {};
      for (const id of targets) {
        const token = ('@@' + id + '@@').replace(/\s+/g, '');
        const pageIdx = pageTexts.findIndex((t) => t.includes(token));
        if (pageIdx >= 0) mapping[id] = pageIdx + 1; // 1-based
      }
      const found = Object.keys(mapping).length;
      console.log(`    → khớp ${found}/${targets.length} chương`);

      // Điền số trang vào mục lục
      await page.evaluate((map, pnumClass) => {
        document.querySelectorAll(`.${pnumClass}[data-target]`).forEach((el) => {
          const id = el.getAttribute('data-target');
          if (map[id]) el.textContent = String(map[id]);
        });
      }, mapping, opts.pnumClass);
    }

    // ── Lượt cuối: xuất PDF hoàn chỉnh ──
    console.log('  • Lượt cuối: xuất PDF…');
    const finalBuf = await renderPdf(page, opts, true);
    fs.writeFileSync(path.resolve(opts.out), finalBuf);

    const kb = (finalBuf.length / 1024).toFixed(0);
    console.log(`✓ Xong: ${opts.out} (${kb} KB)`);
  } finally {
    await browser.close();
    if (server) server.close();
  }
}

main().catch((e) => { console.error('✗ Lỗi:', e); process.exit(1); });
