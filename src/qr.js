(function (global) {
  'use strict';

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function renderQrSvg(payload, sizePx) {
    const size = 25; // Version 2 (25x25) crisp matrix
    const px = sizePx || 156;
    const matrix = Array.from({ length: size }, () => Array(size).fill(null));

    function drawFinder(r0, c0) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          if (r === -1 || r === 7 || c === -1 || c === 7) {
            matrix[rr][cc] = 0;
          } else if (
            r === 0 || r === 6 || c === 0 || c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            matrix[rr][cc] = 1;
          } else {
            matrix[rr][cc] = 0;
          }
        }
      }
    }

    function drawAlignment(r0, c0) {
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0)) {
            matrix[rr][cc] = 1;
          } else {
            matrix[rr][cc] = 0;
          }
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);
    drawAlignment(size - 7, size - 7);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
    }

    // Deterministic pseudo-random bit stream seeded from payload
    let seed = hashString(payload || 'SWAYAM-IR-UTS');
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c] === null) {
          seed ^= seed << 13;
          seed ^= seed >>> 17;
          seed ^= seed << 5;
          matrix[r][c] = ((seed >>> 0) % 100) < 48 ? 1 : 0;
        }
      }
    }

    const quiet = 2;
    const total = size + quiet * 2;
    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c] === 1) {
          rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="#090D16"/>`;
        }
      }
    }

    return `<svg viewBox="0 0 ${total} ${total}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${total}" height="${total}" fill="#FFFFFF"/>${rects}</svg>`;
  }

  global.SWAYAM_QR = { renderQrSvg };
})(window);
