document.getElementById('imageUpload').addEventListener('change', function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const img = document.getElementById('uploadedImage');
  const preview = document.getElementById('preview');
  const result = document.getElementById('result');
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');

  // إعادة ضبط العناصر
  result.style.display = 'none';
  error.style.display = 'none';
  loading.style.display = 'block';
  preview.style.display = 'block';

  const reader = new FileReader();
  reader.onload = function (event) {
    img.src = event.target.result;
    img.onload = function () {
      analyzeImage(img);
    };
  };
  reader.readAsDataURL(file);
});

function analyzeImage(image) {
  const colorThief = new ColorThief();
  try {
    const dominantColor = colorThief.getColor(image);
    const hex = rgbToHex(...dominantToSafe(dominantColor));
    const colorName = getColorName(dominantColor);

    document.getElementById('colorName').textContent = colorName;
    document.getElementById('hexCode').textContent = hex;

    fetchOutfits(colorName);
    document.getElementById('loading').style.display = 'none';
    document.getElementById('result').style.display = 'block';
  } catch (err) {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('error').textContent = 'فشل تحليل الصورة. تأكد من اختيار صورة صالحة.';
    document.getElementById('error').style.display = 'block';
  }
}

// تحويل RGB إلى HEX
function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// تجنب أخطاء ColorThief في الصور الصغيرة
function dominantToSafe([r, g, b]) {
  return [
    Math.min(255, Math.max(0, r)),
    Math.min(255, Math.max(0, g)),
    Math.min(255, Math.max(0, b))
  ];
}

// تصنيف اللون إلى فئة بسيطة
function getColorName([r, g, b]) {
  // تحويل إلى HSL للتصنيف الدقيق (مختصر هنا)
  if (r > 180 && g < 100 && b < 100) return "red";
  if (g > 180 && r < 100 && b < 100) return "green";
  if (b > 180 && r < 100 && g < 100) return "blue";
  if (r > 200 && g > 200 && b > 200) return "white";
  if (r < 50 && g < 50 && b < 50) return "black";
  if (r > 100 && g > 100 && b < 120 && Math.abs(r - g) < 30) return "denim";
  return "neutral"; // رمادي، بيج، إلخ
}

// جلب الإطلالات من JSON
async function fetchOutfits(colorKey) {
  try {
    const response = await fetch('outfits.json');
    const allOutfits = await response.json();
    const outfits = allOutfits[colorKey] || allOutfits["neutral"] || [];

    const list = document.getElementById('outfitsList');
    list.innerHTML = '';

    if (outfits.length === 0) {
      list.innerHTML = '<p>لا توجد اقتراحات لهذا اللون بعد. جرب لونًا آخر!</p>';
      return;
    }

    outfits.forEach((outfit, idx) => {
      const div = document.createElement('div');
      div.className = 'outfit-card';
      div.innerHTML = `
        <h4>الإطلالة ${idx + 1}</h4>
        <div class="outfit-item"><strong>قميص:</strong> ${outfit.shirt}</div>
        <div class="outfit-item"><strong>حذاء:</strong> ${outfit.shoes}</div>
        <div class="outfit-item"><strong>معطف:</strong> ${outfit.coat}</div>
      `;
      list.appendChild(div);
    });
  } catch (err) {
    document.getElementById('outfitsList').innerHTML = '<p>حدث خطأ في تحميل الاقتراحات.</p>';
  }
}