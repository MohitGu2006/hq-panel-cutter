let img = new Image();
let loaded = false;

const dropZone = document.getElementById("dropZone");
const uploadInput = document.getElementById("upload");
const progressBar = document.getElementById("progressBar");

dropZone.onclick = () => uploadInput.click();

dropZone.ondragover = (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
};

dropZone.ondragleave = () => dropZone.classList.remove("dragover");

dropZone.ondrop = (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (e.dataTransfer.files.length) {
        handleFile(e.dataTransfer.files[0]);
    }
};

uploadInput.onchange = (e) => {
    if (e.target.files.length) {
        handleFile(e.target.files[0]);
    }
};

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert("Please upload an image file.");
        return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
        img.src = ev.target.result;
        const preview = document.getElementById("preview");
        preview.src = ev.target.result;
        preview.style.display = "block";
        dropZone.querySelector('p').innerText = file.name;
    };
    reader.readAsDataURL(file);
}

img.onload = () => (loaded = true);

function cutPanels() {
    if (!loaded) {
        alert("Pehle image upload karo");
        return;
    }

    const sensitivity = parseInt(document.getElementById("sens").value);
    const minH = parseInt(document.getElementById("minH").value);
    const result = document.getElementById("result");
    const processBtn = document.querySelector('button[onclick="cutPanels()"]');
    
    result.innerHTML = '<div class="loading">Processing...</div>';
    processBtn.disabled = true;
    progressBar.style.width = "30%";

    setTimeout(() => {
        try {
            const temp = document.createElement("canvas");
            const ctx = temp.getContext("2d");

            temp.width = img.naturalWidth;
            temp.height = img.naturalHeight;

            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, temp.width, temp.height);
            const pixels = imageData.data;
            
            progressBar.style.width = "60%";

            let panels = [];
            let startY = -1;
            let blankRun = 0;

            for (let y = 0; y < temp.height; y++) {
                let blank = true;
                for (let x = 0; x < temp.width; x += 10) { // Slightly tighter scan
                    const i = (y * temp.width + x) * 4;
                    const r = pixels[i];
                    const g = pixels[i + 1];
                    const b = pixels[i + 2];

                    if (!(r > sensitivity && g > sensitivity && b > sensitivity)) {
                        blank = false;
                        break;
                    }
                }

                if (blank) {
                    if (startY !== -1) {
                        blankRun++;
                        if (blankRun > 15) { // Adjusted for tighter detection
                            let end = y - blankRun;
                            if (end - startY > minH) {
                                panels.push([startY, end]);
                            }
                            startY = -1;
                            blankRun = 0;
                        }
                    }
                } else {
                    if (startY === -1) {
                        startY = y;
                    }
                    blankRun = 0;
                }
            }

            if (startY !== -1 && temp.height - startY > minH) {
                panels.push([startY, temp.height]);
            }

            progressBar.style.width = "90%";
            result.innerHTML = "";
            
            if (panels.length === 0) {
                result.innerHTML = "<p style='text-align:center; padding: 40px;'>No panels detected. Try lowering sensitivity or Min Height.</p>";
                document.getElementById("downloadAllBtn").style.display = "none";
                return;
            }

            document.getElementById("downloadAllBtn").style.display = "block";
            window.currentPanels = [];

            panels.forEach((p, i) => {
                const card = document.createElement("div");
                card.className = "panel-card";

                const canvas = document.createElement("canvas");
                const c = canvas.getContext("2d");

                canvas.width = img.naturalWidth;
                canvas.height = p[1] - p[0];
                c.imageSmoothingEnabled = false;

                c.drawImage(
                    img,
                    0, p[0], img.naturalWidth, p[1] - p[0],
                    0, 0, img.naturalWidth, p[1] - p[0]
                );

                const dataUrl = canvas.toDataURL("image/png");
                window.currentPanels.push({ name: `panel_${i + 1}.png`, data: dataUrl });

                const link = document.createElement("a");
                link.href = dataUrl;
                link.download = `panel_${i + 1}.png`;
                link.className = "download-btn";
                link.innerHTML = `<span>⬇</span> Download Panel ${i + 1}`;

                card.appendChild(canvas);
                card.appendChild(link);
                result.appendChild(card);
            });
            
            progressBar.style.width = "100%";
            setTimeout(() => progressBar.style.width = "0%", 500);
            
        } catch (err) {
            console.error(err);
            result.innerHTML = "<p>Error processing image. Make sure it's a valid format.</p>";
        } finally {
            processBtn.disabled = false;
        }
    }, 100);
}

async function downloadAll() {
  if (!window.currentPanels || window.currentPanels.length === 0) return;

  const btn = document.getElementById("downloadAllBtn");
  const originalText = btn.innerText;
  btn.innerText = "Creating ZIP...";
  btn.disabled = true;

  try {
    const zip = new JSZip();
    window.currentPanels.forEach((panel) => {
      const base64Data = panel.data.split(",")[1];
      zip.file(panel.name, base64Data, { base64: true });
    });

    const content = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(content);
    link.download = "all_panels.zip";
    link.click();
  } catch (error) {
    console.error("ZIP creation failed", error);
    alert("ZIP file banane mein error aaya");
  } finally {
    btn.innerText = originalText;
    btn.disabled = false;
  }
}

