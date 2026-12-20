import { getBackendRootUrl } from '../../api/config';

export const getVideoPlayerConfig = (videoInfo: {
  embedUrl: string | null;
  isDirectVideo?: boolean;
  isGoogleDrive?: boolean;
  isYouTube?: boolean;
  videoId?: string;
}) => {
  if (videoInfo.isDirectVideo && videoInfo.embedUrl) {
    return {
      source: {
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
              <style>
                * { margin:0; padding:0; box-sizing:border-box; }
                body, html { width:100%; height:100%; background:#000; overflow:hidden; display:flex; align-items:center; justify-content:center; }
                video { width:100%; height:100%; object-fit:contain; }
              </style>
            </head>
            <body>
              <video controls playsinline webkit-playsinline src="${videoInfo.embedUrl}"></video>
            </body>
          </html>
        `
      }
    };
  }

  if (videoInfo.isGoogleDrive && videoInfo.embedUrl) {
    return {
      source: {
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
              <style>
                * { margin:0; padding:0; box-sizing:border-box; }
                body, html { width:100%; height:100%; background:#000; overflow:hidden; }
                iframe { width:100%; height:100%; border:none; }
              </style>
            </head>
            <body>
              <iframe
                src="${videoInfo.embedUrl}"
                frameborder="0"
                allow="autoplay; encrypted-media; fullscreen"
                allowfullscreen
              ></iframe>
            </body>
          </html>
        `,
        baseUrl: 'https://drive.google.com'
      }
    };
  }

  // YouTube / Other Embeds
  const ytEmbed =
    videoInfo.embedUrl ||
    `https://www.youtube-nocookie.com/embed/${videoInfo.videoId}?enablejsapi=1&playsinline=1&rel=0&modestbranding=1`;
  return {
    source: {
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
            <style>
              * { margin:0; padding:0; box-sizing:border-box; }
              body, html { width:100%; height:100%; background:#000; overflow:hidden; }
              iframe { width:100%; height:100%; border:none; }
            </style>
          </head>
          <body>
            <iframe
              src="${ytEmbed}"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
              webkitallowfullscreen
              mozallowfullscreen
            ></iframe>
          </body>
        </html>
      `,
      baseUrl: 'https://www.youtube-nocookie.com'
    }
  };
};

export const getPdfViewerHtml = (docUrl: string, fileName?: string) => {
  const backendRoot = getBackendRootUrl();
  const localPdfJs = `${backendRoot}/lib/pdfjs/pdf.min.js`;
  const localWorker = `${backendRoot}/lib/pdfjs/pdf.worker.min.js`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background-color: #334155;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      width: 100%;
      min-height: 100%;
      padding: 10px 8px;
    }
    #loading-container {
      color: #FFFFFF;
      font-size: 13px;
      font-weight: 600;
      padding: 40px 10px;
      text-align: center;
    }
    .spinner {
      border: 3px solid rgba(255,255,255,0.2);
      border-top: 3px solid #38BDF8;
      border-radius: 50%;
      width: 28px;
      height: 28px;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 12px auto;
    }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    #canvas-container {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .pdf-page-canvas {
      width: 100% !important;
      max-width: 650px;
      height: auto !important;
      background: #FFFFFF;
      border-radius: 6px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.35);
    }
    .page-indicator {
      color: #CBD5E1;
      font-size: 11px;
      font-weight: 700;
      margin-top: 4px;
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    #error-container {
      display: none;
      background-color: #FEF2F2;
      border: 1px solid #FCA5A5;
      border-radius: 8px;
      padding: 14px;
      margin: 16px 8px;
      color: #991B1B;
      text-align: center;
      font-size: 12px;
      line-height: 18px;
    }
  </style>
  <script src="${localPdfJs}"></script>
</head>
<body>
  <div id="loading-container">
    <div class="spinner"></div>
    <span>Đang hiển thị đề cương trực tiếp...</span>
  </div>
  <div id="error-container"></div>
  <div id="canvas-container"></div>

  <script>
    (function() {
      try {
        if (typeof pdfjsLib === 'undefined') {
          var script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
          script.onload = initPdf;
          script.onerror = function() {
            showError('Không thể tải thư viện đọc PDF.');
          };
          document.head.appendChild(script);
        } else {
          initPdf();
        }

        function initPdf() {
          pdfjsLib.GlobalWorkerOptions.workerSrc = '${localWorker}';
          var loadingTask = pdfjsLib.getDocument({
            url: '${docUrl}',
            cMapPacked: true
          });

          loadingTask.promise.then(function(pdf) {
            var loader = document.getElementById('loading-container');
            if (loader) loader.style.display = 'none';
            var container = document.getElementById('canvas-container');

            for (var pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
              (function(pNum) {
                pdf.getPage(pNum).then(function(page) {
                  var scale = 2.0;
                  var viewport = page.getViewport({ scale: scale });

                  var canvas = document.createElement('canvas');
                  canvas.className = 'pdf-page-canvas';
                  var context = canvas.getContext('2d');
                  canvas.height = viewport.height;
                  canvas.width = viewport.width;

                  if (pdf.numPages > 1) {
                    var label = document.createElement('div');
                    label.className = 'page-indicator';
                    label.innerText = 'Trang ' + pNum + ' / ' + pdf.numPages;
                    container.appendChild(label);
                  }

                  container.appendChild(canvas);

                  page.render({
                    canvasContext: context,
                    viewport: viewport
                  });
                });
              })(pageNum);
            }
          }).catch(function(err) {
            showError('Lỗi đọc tài liệu: ' + (err.message || 'Không thể hiển thị PDF'));
          });
        }

        function showError(msg) {
          var loader = document.getElementById('loading-container');
          if (loader) loader.style.display = 'none';
          var errDiv = document.getElementById('error-container');
          if (errDiv) {
            errDiv.style.display = 'block';
            errDiv.innerText = msg;
          }
        }
      } catch (ex) {
        showError('Lỗi ứng dụng: ' + ex.message);
      }
    })();
  </script>
</body>
</html>
  `;
};
