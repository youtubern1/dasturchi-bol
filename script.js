// Tema (light/dark) boshqaruvi
(function themeInit() {
  const body = document.body;
  const toggleBtn = document.getElementById('themeToggle');
  const saved = localStorage.getItem('theme');

  function applyTheme(mode) {
    if (mode === 'light') {
      body.classList.add('light');
      toggleBtn && (toggleBtn.textContent = '🌙');
    } else {
      body.classList.remove('light');
      toggleBtn && (toggleBtn.textContent = '☀️');
    }
  }

  applyTheme(saved || 'dark');

  toggleBtn?.addEventListener('click', () => {
    const isLight = body.classList.toggle('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    applyTheme(isLight ? 'light' : 'dark');
  });
})();

// Assignment Runner & Validator
(function assignmentInit(){
  const assHtml = document.getElementById('assHtml');
  const assCss = document.getElementById('assCss');
  const assJs = document.getElementById('assJs');
  const assRun = document.getElementById('assRun');
  const assValidate = document.getElementById('assValidate');
  const assResult = document.getElementById('assResult');
  const assFrame = document.getElementById('assFrame');
  if (!assHtml || !assCss || !assJs || !assRun || !assValidate || !assResult || !assFrame) return;

  function buildDoc(html, css, js){
    return `<!doctype html><html><head><meta charset='utf-8'><style>${css}</style></head><body>${html}<script>\n${js}\n<\/script></body></html>`;
  }

  function runPreview(){
    assFrame.style.display = 'block';
    assResult.textContent = '';
    const doc = buildDoc(assHtml.value, assCss.value, assJs.value);
    assFrame.srcdoc = doc;
  }

  function validate(){
    runPreview();
    setTimeout(() => {
      const doc = assFrame.contentDocument;
      if (!doc) { assResult.textContent = 'Xatolik: preview yuklanmadi.'; return; }
      const hasH1 = !!doc.querySelector('h1');
      const hasP = !!doc.querySelector('p');
      const btn = doc.getElementById('action');
      const hasBtn = !!btn;
      const cssHasBtn = /\.btn\b/.test(assCss.value);
      const cssHasBg = /background\s*:/.test(assCss.value);
      const before = doc.body.innerHTML;
      btn?.click();
      setTimeout(() => {
        const after = doc.body.innerHTML;
        const changed = before !== after;
        const passHtml = hasH1 && hasP && hasBtn;
        const passCss = cssHasBtn && cssHasBg;
        const passJs = changed;
        const lines = [];
        lines.push(`HTML: ${passHtml ? '✅' : '❌'} (h1, p, #action)`);
        lines.push(`CSS: ${passCss ? '✅' : '❌'} (.btn va background)`);
        lines.push(`JS: ${passJs ? '✅' : '❌'} (#action bosilganda o'zgarish)`);
        if (passHtml && passCss && passJs) {
          assResult.style.color = 'var(--success)';
          assResult.textContent = 'Tabriklaymiz! Vazifa bajarildi.\n' + lines.join('\n');
          try { localStorage.setItem('assignmentComplete','1'); } catch {}
        } else {
          assResult.style.color = 'var(--danger)';
          assResult.textContent = 'Hali baʼzi shartlar bajarilmadi.\n' + lines.join('\n');
        }
      }, 200);
    }, 50);
  }

  assRun.addEventListener('click', runPreview);
  assValidate.addEventListener('click', validate);
})();

// Login, Greeting, Languages and Lessons Flow
(function learningFlow(){
  // Elements
  const overlay = document.getElementById('loginOverlay');
  const loginForm = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginName = document.getElementById('loginName');
  const loginError = document.getElementById('loginError');
  const toast = document.getElementById('greetToast');
  const langGrid = document.querySelector('.lang-grid');
  const lessonSection = document.getElementById('lesson');
  const lessonTitle = document.getElementById('lessonTitle');
  const lessonBody = document.getElementById('lessonBody');
  const lessonProgress = document.getElementById('lessonProgress');
  const askBtn = document.getElementById('askQuestion');
  const qModal = document.getElementById('questionModal');
  const qText = document.getElementById('questionText');
  const qForm = document.getElementById('questionForm');
  const qAnswer = document.getElementById('answerInput');
  const qClose = document.getElementById('closeQuestion');
  const qFeedback = document.getElementById('questionFeedback');
  const logoutBtn = document.getElementById('logoutBtn');

  if (!overlay || !loginForm || !langGrid) return;

  // Helper: toast show/hide
  function showToast(message, ms = 3000){
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    // force reflow for transition
    void toast.offsetWidth;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(()=> toast.classList.add('hidden'), 220);
    }, ms);
  }

  // Helpers
  function validateEmail(email){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function lockUI(lock){
    const b = document.body;
    if (lock) b.classList.add('no-scroll'); else b.classList.remove('no-scroll');
  }

  // Show login if any credential is missing
  try {
    const storedName = localStorage.getItem('userName');
    const storedEmail = localStorage.getItem('userEmail');
    const storedPass = localStorage.getItem('userPassword');
    const ok = !!(storedName && storedEmail && storedPass);
    if (!ok) {
      overlay.classList.remove('hidden');
      lockUI(true);
      setTimeout(()=> (loginEmail?.focus?.()), 50);
    } else {
      showToast(`Salom dasturchi, ${storedName}! 👋`, 3000);
    }
  } catch {
    overlay.classList.remove('hidden');
    lockUI(true);
  }

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = (loginEmail?.value || '').trim();
    const pass = (loginPassword?.value || '').trim();
    const name = (loginName?.value || '').trim();

    // Basic validation
    if (!validateEmail(email)) {
      if (loginError) loginError.textContent = 'Email formati noto\'g\'ri.';
      loginEmail?.focus();
      return;
    }
    if (!pass || pass.length < 6) {
      if (loginError) loginError.textContent = 'Parol kamida 6 belgidan iborat bo\'lishi kerak.';
      loginPassword?.focus();
      return;
    }
    if (!name) {
      if (loginError) loginError.textContent = 'Ismni kiriting.';
      loginName?.focus();
      return;
    }

    // Save credentials (demo maqsadida — haqiqiy loyihada server tarafda saqlash kerak)
    try {
      localStorage.setItem('userEmail', email);
      localStorage.setItem('userPassword', pass);
      localStorage.setItem('userName', name);
    } catch {}

    overlay.classList.add('hidden');
    lockUI(false);
    if (loginError) loginError.textContent = '';
    showToast(`Salom dasturchi, ${name}! 👋`, 3000);
  });

  // Logout: clear credentials and force overlay
  logoutBtn?.addEventListener('click', () => {
    try {
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userPassword');
      localStorage.removeItem('userName');
    } catch {}
    overlay.classList.remove('hidden');
    lockUI(true);
    setTimeout(()=> (loginEmail?.focus?.()), 50);
    showToast('Chiqdingiz. Qayta kirish uchun ma\'lumotlarni kiriting.', 2500);
  });

  // Lessons data (HTML track) — kengaytirilgan (18+ mavzu)
  const htmlLessons = [
    {
      title: '1. HTMLga kirish: h1 dan p gacha',
      content: `
        <h3>HTML nima?</h3>
        <p>HTML (HyperText Markup Language) — veb sahifaning <strong>tuzilmasini</strong> belgilovchi belgilash tili. U teglar orqali ishlaydi.</p>
        <p>Teglar odatda ochilish va yopilish juftligidan iborat: <code>&lt;teg&gt; ... &lt;/teg&gt;</code>.</p>
        <h3>Sarlavhalar — h1 ... h6</h3>
        <p><code>h1</code> eng katta, <code>h6</code> eng kichik sarlavha. Har sahifada odatda bitta <code>h1</code> bo'ladi.</p>
        <pre><code>&lt;h1&gt;Bu eng katta sarlavha&lt;/h1&gt;
&lt;h2&gt;Bo'lim sarlavhasi&lt;/h2&gt;
&lt;h3&gt;Kichikroq sarlavha&lt;/h3&gt;</code></pre>
        <h3>Paragraf — p</h3>
        <p>Matn bo'laklari <code>&lt;p&gt;</code> tegi bilan yoziladi.</p>
        <pre><code>&lt;p&gt;Bu paragraf — matn bo'lagi.&lt;/p&gt;</code></pre>
        <h3>Qalin va kursiv</h3>
        <p><code>&lt;strong&gt;</code> qalin, <code>&lt;em&gt;</code> kursiv uchun ishlatiladi.</p>
        <pre><code>&lt;p&gt;Bu &lt;strong&gt;muhim&lt;/strong&gt; matn va bu &lt;em&gt;urg'ulu&lt;/em&gt; matn.&lt;/p&gt;</code></pre>
        <ul>
          <li>Sarlavhalar tartibini saqlang (h1 → h2 → h3 ...).</li>
          <li>Matnni mazmunli paragraflarga bo'ling.</li>
        </ul>
      `,
      question: { text: `Eng katta sarlavha tegi? (faqat tegi nomi)`, answer: 'h1' }
    },
    {
      title: '2. HTML hujjat tuzilishi: html, head, body',
      content: `
        <p>Har bir HTML hujjat quyidagi asosiy tuzilishga ega:</p>
        <pre><code>&lt;!doctype html&gt;
&lt;html lang="uz"&gt;
  &lt;head&gt;
    &lt;meta charset="utf-8"&gt;
    &lt;title&gt;Sarlavha&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    Kontent shu yerda.
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
        <p><code>&lt;head&gt;</code> metadata uchun, <code>&lt;body&gt;</code> esa ko'rinadigan kontent uchun.</p>
      `,
      question: { text: `Ko'rinadigan kontent qaysi teg ichida bo'ladi?`, answer: 'body' }
    },
    {
      title: '3. Matn va inline teglar: b, strong, i, em, mark, small, br',
      content: `
        <p><code>&lt;strong&gt;</code> semantik qalin, <code>&lt;b&gt;</code> vizual qalin. <code>&lt;em&gt;</code> urg'u (semantik), <code>&lt;i&gt;</code> kursiv (vizual).</p>
        <pre><code>&lt;p&gt;Bu &lt;strong&gt;muhim&lt;/strong&gt; va bu &lt;em&gt;urg\'u&lt;/em&gt;.&lt;/p&gt;</code></pre>
        <p><code>&lt;mark&gt;</code> — ajratish, <code>&lt;small&gt;</code> — kichik matn, <code>&lt;br&gt;</code> — satr uzilishi.</p>
      `,
      question: { text: `Semantik urg'u beruvchi teg? (faqat nomi)`, answer: 'em' }
    },
    {
      title: '4. Havolalar: a va atributlar (href, target, rel)',
      content: `
        <p>Havola: <code>&lt;a href="URL"&gt;matn&lt;/a&gt;</code>. Tashqi sahifaga: <code>target="_blank"</code> va <code>rel="noopener"</code> bilan.</p>
        <pre><code>&lt;a href="https://example.com" target="_blank" rel="noopener"&gt;Tashqi sayt&lt;/a&gt;</code></pre>
      `,
      question: { text: `Yangi oynada ochish uchun qaysi atribut? (qiymat emas, atribut nomi)`, answer: 'target' }
    },
    {
      title: '5. Rasmlar: img (src, alt, width/height)',
      content: `
        <p>Rasm: <code>&lt;img src="..." alt="..."&gt;</code>. <code>alt</code> — ekranni o'quvchilar va SEO uchun muhim.</p>
        <pre><code>&lt;img src="photo.jpg" alt="Tabiat manzarasi" width="300"&gt;</code></pre>
      `,
      question: { text: `Rasmga tavsif beruvchi atribut?`, answer: 'alt' }
    },
    {
      title: '6. Ro‘yxatlar: ul/ol/li va description list: dl/dt/dd',
      content: `
        <pre><code>&lt;ul&gt; &lt;li&gt;meva&lt;/li&gt; &lt;li&gt;sharbat&lt;/li&gt; &lt;/ul&gt;
&lt;ol&gt; &lt;li&gt;bir&lt;/li&gt; &lt;li&gt;ikki&lt;/li&gt; &lt;/ol&gt;</code></pre>
        <pre><code>&lt;dl&gt;
  &lt;dt&gt;HTML&lt;/dt&gt; &lt;dd&gt;Tuzilma&lt;/dd&gt;
&lt;/dl&gt;</code></pre>
      `,
      question: { text: `Tartibli ro'yxat qaysi teg bilan boshlanadi?`, answer: 'ol' }
    },
    {
      title: '7. Jadval: table, thead, tbody, tr, th, td',
      content: `
        <pre><code>&lt;table&gt;
  &lt;thead&gt;&lt;tr&gt;&lt;th&gt;Ism&lt;/th&gt;&lt;th&gt;Yosh&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
  &lt;tbody&gt;&lt;tr&gt;&lt;td&gt;Ali&lt;/td&gt;&lt;td&gt;20&lt;/td&gt;&lt;/tr&gt;&lt;/tbody&gt;
&lt;/table&gt;</code></pre>
      `,
      question: { text: `Jadval sarlavha hujayrasi tegi?`, answer: 'th' }
    },
    {
      title: '8. Blok va inline elementlar, div/span',
      content: `
        <p>Blok elementlar yangi qatorga o‘tadi (masalan, <code>div</code>). Inline elementlar qator ichida (<code>span</code>).</p>
        <pre><code>&lt;div&gt;blok&lt;/div&gt; matn &lt;span&gt;inline&lt;/span&gt;</code></pre>
      `,
      question: { text: `Matn ichidagi kichik bo'lak uchun ko'pincha qaysi teg ishlatiladi?`, answer: 'span' }
    },
    {
      title: '9. Semantik teglar: header, nav, main, section, article, aside, footer',
      content: `
        <p>Semantik teglar mazmunni anglashni osonlashtiradi (SEO/A11y). Masalan, sahifa sarlavhasi uchun <code>&lt;header&gt;</code>, asosiy kontent uchun <code>&lt;main&gt;</code>.</p>
      `,
      question: { text: `Asosiy kontent joylashadigan semantik teg?`, answer: 'main' }
    },
    {
      title: '10. Formlar: form, input, label, textarea, select, option',
      content: `
        <pre><code>&lt;form&gt;
  &lt;label for="ism"&gt;Ismingiz&lt;/label&gt;
  &lt;input id="ism" name="ism" type="text" required&gt;
  &lt;button type="submit"&gt;Yuborish&lt;/button&gt;
&lt;/form&gt;</code></pre>
        <p><code>label</code>dagi <code>for</code> atributi inputning <code>id</code> si bilan bog'lanadi.</p>
      `,
      question: { text: `Labelni inputga bog'lash uchun qaysi atribut ishlatiladi?`, answer: 'for' }
    },
    {
      title: '11. Input turlari: text, email, number, checkbox, radio, date, file',
      content: `
        <pre><code>&lt;input type="email" required&gt;
&lt;input type="number" min="0" max="10"&gt;
&lt;input type="checkbox" checked&gt;</code></pre>
        <p>Validatsiya atributlari: <code>required</code>, <code>min</code>, <code>max</code>, <code>pattern</code>.</p>
      `,
      question: { text: `Elektron pochta uchun maxsus input turi?`, answer: 'email' }
    },
    {
      title: '12. Atributlar: id, class, title, data-*',
      content: `
        <p><code>id</code> — noyob identifikator; <code>class</code> — guruhlash; <code>data-*</code> — maxsus ma'lumot saqlash.</p>
        <pre><code>&lt;div id="hero" class="card" data-tip="salom"&gt;...&lt;/div&gt;</code></pre>
      `,
      question: { text: `Elementni noyob aniqlovchi atribut nomi?`, answer: 'id' }
    },
    {
      title: '13. Rasm, audio, video va media atributlari',
      content: `
        <pre><code>&lt;audio controls src="audio.mp3"&gt;&lt;/audio&gt;
&lt;video controls width="320" src="video.mp4"&gt;&lt;/video&gt;</code></pre>
        <p><code>controls</code> — boshqaruv elementlarini ko'rsatadi.</p>
      `,
      question: { text: `Audio/video boshqaruvlarini ko'rsatadigan atribut?`, answer: 'controls' }
    },
    {
      title: '14. Iframe va o‘rnatilgan kontent',
      content: `
        <pre><code>&lt;iframe src="https://example.com" title="Misol"&gt;&lt;/iframe&gt;</code></pre>
        <p><code>title</code> attributi — accessibility uchun muhim.</p>
      `,
      question: { text: `Iframe uchun a11y nuqtai nazardan muhim atribut?`, answer: 'title' }
    },
    {
      title: '15. Head bo‘limi: meta, title, link, script',
      content: `
        <pre><code>&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Mavzu&lt;/title&gt;
  &lt;link rel="stylesheet" href="style.css"&gt;
  &lt;script src="script.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;</code></pre>
      `,
      question: { text: `Sahifa nomini belgilovchi teg?`, answer: 'title' }
    },
    {
      title: '16. Komментарlar va HTML entity',
      content: `
        <pre><code>&lt;!-- Bu kommentariya --&gt;
&amp;lt; va &amp;gt; — mos ravishda &lt; va &gt; belgilarini ifodalaydi.</code></pre>
      `,
      question: { text: `Kommentariya boshlanishi qanday yoziladi? (3 belgini kiriting)`, answer: '<!--' }
    },
    {
      title: '17. Accessibility (A11y) asoslari: alt, label, semantic',
      content: `
        <p>Har bir rasmga mazmunli <code>alt</code> yozing, form elementlari uchun <code>label</code> qo'llang, semantik teglar ishlating.</p>
      `,
      question: { text: `Rasm mazmunini tavsiflash uchun qaysi atribut?`, answer: 'alt' }
    },
    {
      title: '18. SEO asoslari: title, meta description, semantika',
      content: `
        <p>SEO uchun <code>&lt;title&gt;</code> va <code>meta name="description"</code> muhim. Semantik tuzilma qidiruvchilarga yordam beradi.</p>
        <pre><code>&lt;meta name="description" content="Sahifa haqida qisqa tavsif"&gt;</code></pre>
      `,
      question: { text: `Qidiruv natijalarida ko'p ko'rinadigan qisqa tavsif qaysi meta atribut bilan belgilanadi? (name qiymati)`, answer: 'description' }
    },
    {
      title: '19. Amaliy loyiha: oddiy sahifa skeletoni',
      content: `
        <p>O'rganganlaringizni qo'llab, sarlavha, matn, rasm, havola va ro'yxat bilan kichik sahifa yarating.</p>
        <pre><code>&lt;header&gt;&lt;h1&gt;Mening sahifam&lt;/h1&gt;&lt;/header&gt;
&lt;main&gt;
  &lt;section&gt;
    &lt;p&gt;Salom! Bu mening birinchi sahifam.&lt;/p&gt;
    &lt;img src="photo.jpg" alt="Tabiat"&gt;
    &lt;ul&gt;&lt;li&gt;HTML&lt;/li&gt;&lt;li&gt;CSS&lt;/li&gt;&lt;/ul&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;footer&gt;&amp;copy; 2025&lt;/footer&gt;</code></pre>
      `,
      question: { text: `Asosiy kontent qaysi teg ichida?`, answer: 'main' }
    }
  ];
  
  // Lessons data (Java track) — kengaytirilgan (20 mavzu)
  const javaLessons = [
    {
      title: '1. Java ga kirish: Hello World',
      content: `
        <p>Java — kuchli, ko'p platformali til. Birinchi dastur:</p>
        <pre><code>public class Main {
  public static void main(String[] args) {
    System.out.println("Hello, World!");
  }
}</code></pre>
        <p>Kompilyatsiya: <code>javac Main.java</code>, ishga tushirish: <code>java Main</code>.</p>
      `,
      question: { text: 'Kirish nuqtasi bo\'lgan metod nomi?', answer: 'main' }
    },
    {
      title: '2. O\'zgaruvchilar va primitiv turlar',
      content: `
        <pre><code>int yosh = 20;
double pi = 3.14;
boolean ok = true;
char ch = 'A';
long katta = 100000L;
float f = 1.23f;</code></pre>
      `,
      question: { text: 'Mantiqiy qiymat uchun primitiv tur?', answer: 'boolean' }
    },
    {
      title: '3. String va metodlar',
      content: `
        <pre><code>String s = "salom";
s.toUpperCase(); // "SALOM"
s.length();</code></pre>
      `,
      question: { text: 'Matn uzunligini qaytaruvchi metod?', answer: 'length' }
    },
    {
      title: '4. Operatorlar va taqqoslash',
      content: `
        <pre><code>int a = 5 + 2; // 7
boolean eq = (2 == 2);
boolean katta = (3 > 1);
boolean va = true && false;</code></pre>
      `,
      question: { text: 'Ikki qiymat tengligini tekshiruvchi operator?', answer: '==' }
    },
    {
      title: '5. Shart operatorlari: if/else va switch',
      content: `
        <pre><code>if (yosh >= 18) {
  System.out.println("kattalar");
} else {
  System.out.println("yoshlar");
}

int d = 2;
switch (d) {
  case 1: System.out.println("bir"); break;
  case 2: System.out.println("ikki"); break;
  default: System.out.println("boshqa");
}</code></pre>
      `,
      question: { text: 'Bir nechta holatni tekshiruvchi konstruktsiya?', answer: 'switch' }
    },
    {
      title: '6. Sikllar: for, while, enhanced for',
      content: `
        <pre><code>for (int i=0; i<3; i++) { System.out.println(i); }
int j=0; while (j<3) { System.out.println(j); j++; }
for (int x : new int[]{1,2,3}) { System.out.println(x); }</code></pre>
      `,
      question: { text: 'Massiv elementlarini soddalashtirilgan aylantiruvchi sikl turi?', answer: 'enhanced for' }
    },
    {
      title: '7. Massivlar va ArrayList',
      content: `
        <pre><code>int[] a = {1,2,3};
java.util.ArrayList<Integer> list = new java.util.ArrayList<>();
list.add(10);</code></pre>
      `,
      question: { text: 'Dinamik o\'suvchi ro\'yxat turi?', answer: 'arraylist' }
    },
    {
      title: '8. Metodlar: parametr va qaytish',
      content: `
        <pre><code>static int kvadrat(int n) { return n*n; }
int x = kvadrat(5);</code></pre>
      `,
      question: { text: 'Qaytariladigan qiymat turi metod sarlavhasida qayerda ko\'rsatiladi?', answer: 'metod boshida' }
    },
    {
      title: '9. Klass va obyektlar',
      content: `
        <pre><code>class User {
  String ism;
  int yosh;
}
User u = new User(); u.ism = "Ali";</code></pre>
      `,
      question: { text: 'Obyekt yaratish uchun qaysi kalit so\'z?', answer: 'new' }
    },
    {
      title: '10. Konstruktor va this',
      content: `
        <pre><code>class User {
  String ism; int yosh;
  User(String ism, int yosh){ this.ism = ism; this.yosh = yosh; }
}</code></pre>
      `,
      question: { text: 'Joriy obyekt maydoniga murojaat kalit so\'zi?', answer: 'this' }
    },
    {
      title: '11. Access modifierlar: public, private, protected',
      content: `
        <pre><code>public class A { private int x; protected int y; public int z; }</code></pre>
      `,
      question: { text: 'Faqat sinf ichida ko\'rinadigan maydon uchun modifier?', answer: 'private' }
    },
    {
      title: '12. Meros olish (extends) va super',
      content: `
        <pre><code>class Hayvon { void ovoz(){ System.out.println("?"); } }
class It extends Hayvon { void ovoz(){ System.out.println("vov"); } }</code></pre>
      `,
      question: { text: 'Sinf meros olishi uchun kalit so\'z?', answer: 'extends' }
    },
    {
      title: '13. Polimorfizm va override',
      content: `
        <pre><code>class A { void ish(){ System.out.println("A"); } }
class B extends A { @Override void ish(){ System.out.println("B"); } }</code></pre>
      `,
      question: { text: 'Bazadagi metodni qayta ta\'riflash nima deb ataladi?', answer: 'override' }
    },
    {
      title: '14. Interface va implements',
      content: `
        <pre><code>interface Chiqish { void yoz(String s); }
class Konsol implements Chiqish { public void yoz(String s){ System.out.println(s); } }</code></pre>
      `,
      question: { text: 'Interfeysni amalga oshirish uchun kalit so\'z?', answer: 'implements' }
    },
    {
      title: '15. static va final',
      content: `
        <pre><code>class Mathx { static final double PI = 3.14159; }</code></pre>
      `,
      question: { text: 'O\'zgarmas constant e\'lon qilish uchun kalit so\'z?', answer: 'final' }
    },
    {
      title: '16. Kolleksiyalar: List, Set, Map',
      content: `
        <pre><code>java.util.List<String> l = new java.util.ArrayList<>();
java.util.Set<String> s = new java.util.HashSet<>();
java.util.Map<String,Integer> m = new java.util.HashMap<>();</code></pre>
      `,
      question: { text: 'Takror elementlarni saqlamaydigan to\'plam turi?', answer: 'set' }
    },
    {
      title: '17. Generics',
      content: `
        <pre><code>java.util.List<Integer> l = new java.util.ArrayList<>();</code></pre>
      `,
      question: { text: 'Umumiy tiplar tizimi inglizcha atama?', answer: 'generics' }
    },
    {
      title: '18. Istisnolar: try/catch/finally',
      content: `
        <pre><code>try {
  int x = Integer.parseInt("xato");
} catch (NumberFormatException e) {
  System.out.println("xato");
} finally {
  System.out.println("yakun");
}</code></pre>
      `,
      question: { text: 'Xatoni ushlash bloki kalit so\'zi?', answer: 'catch' }
    },
    {
      title: '19. Fayl bilan ishlash: Files API',
      content: `
        <pre><code>java.nio.file.Files.writeString(java.nio.file.Path.of("data.txt"), "salom");
String t = java.nio.file.Files.readString(java.nio.file.Path.of("data.txt"));</code></pre>
      `,
      question: { text: 'Matnni faylga yozish uchun yuqorida qaysi metod ishlatildi?', answer: 'writestring' }
    },
    {
      title: '20. Lambda va stream (Java 8+)',
      content: `
        <pre><code>java.util.List<Integer> l = java.util.Arrays.asList(1,2,3);
java.util.List<Integer> d = l.stream().map(x -> x*2).toList();</code></pre>
      `,
      question: { text: 'Oqimlar bilan ishlash uchun API nomi?', answer: 'stream' }
    }
  ];

  // Lessons data (Python track) — kengaytirilgan (20 mavzu)
  const pythonLessons = [
    {
      title: '1. Python ga kirish: print va asoslar',
      content: `
        <p>Python — sodda va kuchli yuqori darajadagi til. Birinchi dastur:</p>
        <pre><code>print("Salom, Python!")</code></pre>
        <p>Interpreter: <code>python main.py</code> yoki <code>py main.py</code> (Windows).</p>
      `,
      question: { text: 'Konsolga chiqarish uchun qaysi funksiya ishlatiladi?', answer: 'print' }
    },
    {
      title: '2. O\'zgaruvchilar va turlar: int, float, str, bool',
      content: `
        <pre><code>yosh = 20
pi = 3.14
ism = "Ali"
ok = True</code></pre>
      `,
      question: { text: 'Mantiqiy qiymat uchun Python dagi true qiymati?', answer: 'true' }
    },
    {
      title: '3. Operatorlar: arifmetik, taqqoslash, mantiqiy',
      content: `
        <pre><code>1 + 2; 3 * 4; 10 % 3
2 == 2; 2 != 3; 2 &lt; 5
True and False; True or False; not True</code></pre>
      `,
      question: { text: 'Mantiqiy inkor operatori so\'zi?', answer: 'not' }
    },
    {
      title: '4. Shartlar: if/elif/else',
      content: `
        <pre><code>if yosh &gt;= 18:
    print("kattalar")
elif yosh &gt;= 13:
    print("o\'smirlar")
else:
    print("bolalar")</code></pre>
      `,
      question: { text: 'Ikkinchi shart bloki uchun kalit so\'z?', answer: 'elif' }
    },
    {
      title: '5. Sikllar: for va while',
      content: `
        <pre><code>for i in range(3):
    print(i)

j = 0
while j &lt; 3:
    print(j)
    j += 1</code></pre>
      `,
      question: { text: '0..n-1 oraliqni beruvchi funksiya?', answer: 'range' }
    },
    {
      title: '6. Funksiyalar: def va qaytarish',
      content: `
        <pre><code>def kvadrat(n):
    return n*n

print(kvadrat(5))</code></pre>
      `,
      question: { text: 'Funksiya e\'lon qilish uchun kalit so\'z?', answer: 'def' }
    },
    {
      title: '7. Ro\'yxatlar (list) va metodlar',
      content: `
        <pre><code>a = [1, 2, 3]
a.append(4)  # [1,2,3,4]
a.pop()      # [1,2,3]
2 in a       # True</code></pre>
      `,
      question: { text: 'Oxiriga element qo\'shuvchi list metodi?', answer: 'append' }
    },
    {
      title: '8. Kesim (slicing) va qatorlar (strings)',
      content: `
        <pre><code>s = "salom"
s[0:3]  # 'sal'
s.upper()  # 'SALOM'</code></pre>
      `,
      question: { text: 'Kesim olishda boshlanish:yakun formati?', answer: 'start:stop' }
    },
    {
      title: '9. Lug\'atlar (dict) va to\'plamlar (set)',
      content: `
        <pre><code>user = {"ism": "Ali", "yosh": 20}
user["yosh"] = 21

sett = {1,2,3}
sett.add(4)</code></pre>
      `,
      question: { text: 'Kalit-qiymat juftligi saqlovchi tuzilma?', answer: 'dict' }
    },
    {
      title: '10. Tuple va unpacking',
      content: `
        <pre><code>t = (1, 2, 3)
a, b, c = t</code></pre>
      `,
      question: { text: 'O\'zgarmas ketma-ketlik turi?', answer: 'tuple' }
    },
    {
      title: '11. Ro\'yxat tushunchasi (list comprehension)',
      content: `
        <pre><code>[x*x for x in range(5)]  # [0,1,4,9,16]</code></pre>
      `,
      question: { text: 'Bir qatorda list hosil qilish usuli?', answer: 'list comprehension' }
    },
    {
      title: '12. Parametrlar: default, *args, **kwargs',
      content: `
        <pre><code>def salom(ism="mehmon"): print("Salom", ism)
def yigindi(*args): return sum(args)
def sozlar(**kwargs): return kwargs.get("x")</code></pre>
      `,
      question: { text: 'Ixtiyoriy kalit-qiymat parametrlarini yig\'uvchi ifoda?', answer: '**kwargs' }
    },
    {
      title: '13. Modullar va import',
      content: `
        <pre><code>import math
from math import sqrt
print(math.pi, sqrt(9))</code></pre>
      `,
      question: { text: 'Moduldan bitta funksiya/nomni olish uchun ishlatiladigan kalit so\'z?', answer: 'from' }
    },
    {
      title: '14. Istisnolar: try/except/finally',
      content: `
        <pre><code>try:
    x = int("xato")
except ValueError as e:
    print("xato", e)
finally:
    print("yakun")</code></pre>
      `,
      question: { text: 'Xatoni ushlash uchun kalit so\'z?', answer: 'except' }
    },
    {
      title: '15. Fayl bilan ishlash: with open',
      content: `
        <pre><code>with open("data.txt", "w", encoding="utf-8") as f:
    f.write("salom")</code></pre>
      `,
      question: { text: 'Faylni avtomatik yopish uchun ishlatiladigan kalit so\'z?', answer: 'with' }
    },
    {
      title: '16. Klass va obyektlar',
      content: `
        <pre><code>class Hisob:
    def __init__(self, v):
        self.v = v
    def ol(self):
        return self.v

h = Hisob(5); print(h.ol())</code></pre>
      `,
      question: { text: 'Konstruktor usuli nomi?', answer: '__init__' }
    },
    {
      title: '17. Meros va override',
      content: `
        <pre><code>class Hayvon:
    def ovoz(self):
        print("?")

class It(Hayvon):
    def ovoz(self):
        print("vov")</code></pre>
      `,
      question: { text: 'Meros olish uchun sintaksisdagi kalit so\'z?', answer: 'class' }
    },
    {
      title: '18. Virtual muhit va pip',
      content: `
        <pre><code>python -m venv .venv
pip install requests</code></pre>
      `,
      question: { text: 'Paket o\'rnatish uchun buyruq?', answer: 'pip' }
    },
    {
      title: '19. Dataclass (bonus) va typing',
      content: `
        <pre><code>from dataclasses import dataclass

@dataclass
class User:
    ism: str
    yosh: int</code></pre>
      `,
      question: { text: 'Ma\'lumot klassi yaratish uchun dekorator?', answer: 'dataclass' }
    },
    {
      title: '20. Async/await (bonus)',
      content: `
        <pre><code>import asyncio

async def ish():
    await asyncio.sleep(1)
    return 42

print(asyncio.run(ish()))</code></pre>
      `,
      question: { text: 'Asinxron funksiya kalit so\'zi?', answer: 'async' }
    }
  ];

  // Lessons data (C++ track) — kengaytirilgan (20 mavzu)
  const cppLessons = [
    {
      title: '1. C++ga kirish va Hello World',
      content: `
        <p>C++ — tezkor va kuchli tizim tili. Oddiy dastur quyidagicha yoziladi:</p>
        <pre><code>#include &lt;iostream&gt;
using namespace std;
int main(){
  cout &lt;&lt; "Hello, World!" &lt;&lt; endl;
  return 0;
}</code></pre>
        <p>Kompilyatsiya: <code>g++ main.cpp -o app</code>, ishga tushirish: <code>./app</code>.</p>
      `,
      question: { text: 'Konsolga chiqarish uchun qaysi obyekt ishlatiladi? (cout/cin)', answer: 'cout' }
    },
    {
      title: '2. O‘zgaruvchilar va turlar: int, double, char, bool',
      content: `
        <pre><code>int a = 10; double b = 3.14; char c = 'A'; bool ok = true;</code></pre>
      `,
      question: { text: 'Haqiqiy sonlarni saqlash turi?', answer: 'double' }
    },
    {
      title: '3. Kiritish/chiqarish: cin va cout',
      content: `
        <pre><code>int x; cin &gt;&gt; x; cout &lt;&lt; x &lt;&lt; endl;</code></pre>
      `,
      question: { text: 'Foydalanuvchidan kirituv olish uchun obyekt?', answer: 'cin' }
    },
    {
      title: '4. Operatorlar: arifmetik, taqqoslash, mantiqiy',
      content: `
        <pre><code>+, -, *, /, % ;  ==, !=, &lt;, &gt;, &lt;=, &gt;= ;  &&, ||, !</code></pre>
      `,
      question: { text: 'Mantiqiy inkor operatori?', answer: '!' }
    },
    {
      title: '5. Shartlar: if/else va switch',
      content: `
        <pre><code>if(a &gt; 0){ /* ... */ } else { /* ... */ }
switch(op){ case 1: /* ... */ break; default: break; }</code></pre>
      `,
      question: { text: 'Bir nechta holatni tekshirish uchun qaysi konstruksiya?', answer: 'switch' }
    },
    {
      title: '6. Sikllar: for, while, do-while',
      content: `
        <pre><code>for(int i=0;i&lt;3;i++){}
int j=0; while(j&lt;3){ j++; }
int k=0; do { k++; } while(k&lt;3);</code></pre>
      `,
      question: { text: 'Kamida bir marta bajariladigan sikl turi?', answer: 'do-while' }
    },
    {
      title: '7. Funksiyalar: eʼlon va chaqirish',
      content: `
        <pre><code>int kvadrat(int n){ return n*n; }
int x = kvadrat(5);</code></pre>
      `,
      question: { text: 'Qiymat qaytaruvchi funksiya sarlavhasida qaysi qism turi ko‘rsatiladi?', answer: 'qaytish turi' }
    },
    {
      title: '8. Massiv va vector',
      content: `
        <pre><code>int a[3] = {1,2,3};
#include &lt;vector&gt;
vector&lt;int&gt; v = {1,2,3}; v.push_back(4);</code></pre>
      `,
      question: { text: 'O‘lchami dinamik bo‘lgan konteyner?', answer: 'vector' }
    },
    {
      title: '9. String bilan ishlash',
      content: `
        <pre><code>#include &lt;string&gt;
string s = "salom"; s += " dunyo";</code></pre>
      `,
      question: { text: 'Matn saqlash uchun STL tipi?', answer: 'string' }
    },
    {
      title: '10. Ko‘rsatkichlar (pointer) va havolalar (reference)',
      content: `
        <pre><code>int x=10; int* p = &amp;x; int&amp; r = x; // p - ko'rsatkich, r - havola</code></pre>
      `,
      question: { text: 'O‘zgaruvchining manzilini saqlovchi tur?', answer: 'pointer' }
    },
    {
      title: '11. Struct: oddiy maʼlumot tuzilmasi',
      content: `
        <pre><code>struct User { string ism; int yosh; };
User u{"Ali", 20};</code></pre>
      `,
      question: { text: 'Bir nechta xossalardan iborat foydalanuvchi tipini eʼlon qilish uchun qaysi kalit so‘z?', answer: 'struct' }
    },
    {
      title: '12. Class va inkapsulyatsiya',
      content: `
        <pre><code>class Hisob {
  int qiymat; // private by default
public:
  Hisob(int v): qiymat(v) {}
  int ol(){ return qiymat; }
};</code></pre>
      `,
      question: { text: 'Sinf ichida tashqi kirish uchun bo‘lim belgisi?', answer: 'public' }
    },
    {
      title: '13. Konstruktor va destruktor',
      content: `
        <pre><code>class A {
public:
  A(){ /* konstruktor */ }
  ~A(){ /* destruktor */ }
};</code></pre>
      `,
      question: { text: 'Obyekt yo‘q qilinayotganda chaqiladigan maxsus funksiya?', answer: 'destruktor' }
    },
    {
      title: '14. Meros olish va polimorfizm',
      content: `
        <pre><code>class Hayvon{ public: virtual void ovoz(){ cout &lt;&lt; "?"; } };
class It: public Hayvon{ public: void ovoz() override { cout &lt;&lt; "vov"; } };</code></pre>
      `,
      question: { text: 'Dinamik ko‘rinish (run-time) uchun bazada qaysi so‘z ishlatiladi?', answer: 'virtual' }
    },
    {
      title: '15. STL: vector, map, set',
      content: `
        <pre><code>#include &lt;map&gt;
map&lt;string,int&gt; m; m["Ali"] = 20;</code></pre>
      `,
      question: { text: 'Kalit-qiymat juftliklarini saqlovchi konteyner?', answer: 'map' }
    },
    {
      title: '16. Algoritmlar: sort, find',
      content: `
        <pre><code>#include &lt;algorithm&gt;
vector&lt;int&gt; v{3,1,2}; sort(v.begin(), v.end());</code></pre>
      `,
      question: { text: 'Massiv yoki vectorni tartiblash funksiyasi?', answer: 'sort' }
    },
    {
      title: '17. Istisnolar: try/catch',
      content: `
        <pre><code>try { throw runtime_error("xato"); } catch(const exception&amp; e){ cout &lt;&lt; e.what(); }</code></pre>
      `,
      question: { text: 'Xatoni ushlash bloki nimadan boshlanadi?', answer: 'try' }
    },
    {
      title: '18. Fayl bilan ishlash: fstream',
      content: `
        <pre><code>#include &lt;fstream&gt;
ofstream out("data.txt"); out &lt;&lt; "salom"; out.close();</code></pre>
      `,
      question: { text: 'Faylga yozish uchun qaysi oqim turi ishlatiladi?', answer: 'ofstream' }
    },
    {
      title: '19. Shablonlar (templates)',
      content: `
        <pre><code>template&lt;typename T&gt;
T add(T a, T b){ return a+b; }</code></pre>
      `,
      question: { text: 'Andozali funksiya eʼlonida kalit so‘z?', answer: 'template' }
    },
    {
      title: '20. Zamonaviy C++: auto, range-based for, smart pointer',
      content: `
        <pre><code>#include &lt;memory&gt;
auto x = 10;
for (auto v : vector&lt;int&gt;{1,2,3}){}
unique_ptr&lt;int&gt; p = make_unique&lt;int&gt;(5);</code></pre>
      `,
      question: { text: 'Dinamik xotirani xavfsiz boshqaruvchi ko‘p ishlatiladigan smart pointer?', answer: 'unique_ptr' }
    }
  ];

  // Lessons data (JavaScript track) — kengaytirilgan (20 mavzu)
  const jsLessons = [
    {
      title: '1. JavaScriptga kirish: konsol va asoslar',
      content: `
        <p>JavaScript — brauzerda ishlovchi dinamik til. Birinchi kod:</p>
        <pre><code>console.log('Salom, JS!');</code></pre>
        <p>Skriptni ulash: <code>&lt;script src="script.js" defer&gt;&lt;/script&gt;</code></p>
      `,
      question: { text: 'Konsolga matn chiqarish uchun qaysi funksiyadan foydalaniladi?', answer: 'console.log' }
    },
    {
      title: '2. O‘zgaruvchilar: let, const, var',
      content: `
        <pre><code>let yosh = 20;  // o'zgaruvchi
const PI = 3.14; // o'zgarmas
var eski = 'var'; // eski uslub, tavsiya etilmaydi</code></pre>
        <p><code>const</code> qayta tayinlanmaydi, <code>let</code> blok doirasida ishlaydi.</p>
      `,
      question: { text: 'Qayta tayinlanmaydigan o‘zgaruvchi qaysi kalit so‘z bilan eʼlon qilinadi?', answer: 'const' }
    },
    {
      title: '3. Maʼlumot turlari: number, string, boolean, null, undefined, object',
      content: `
        <pre><code>typeof 42 === 'number'
typeof 'matn' === 'string'
typeof true === 'boolean'
typeof undefined === 'undefined'
typeof null === 'object' // tarixiy xatolik
typeof {} === 'object'</code></pre>
      `,
      question: { text: 'Bo‘sh qiymatni ifodalovchi maxsus qiymat?', answer: 'null' }
    },
    {
      title: '4. Operatorlar: arifmetik, taqqoslash, mantiqiy',
      content: `
        <pre><code>1 + 2, 3 * 4, 10 % 3
2 === '2' // false (qatʼiy taqqoslash)
2 == '2'  // true (bo'shashgan)
true && false, true || false, !true</code></pre>
      `,
      question: { text: 'Qatʼiy tenglik operatori qaysi?', answer: '===' }
    },
    {
      title: '5. Shart operatorlari: if/else, ternary',
      content: `
        <pre><code>if (yosh >= 18) { console.log('kattalar'); } else { console.log('yoshlar'); }
const tip = yosh >= 18 ? 'katta' : 'yosh';</code></pre>
      `,
      question: { text: 'Qisqa shart ifodasi operatori (ternary) belgisi?', answer: '?' }
    },
    {
      title: '6. Sikllar: for, while, for...of',
      content: `
        <pre><code>for (let i=0; i<3; i++) console.log(i)
let j=0; while (j<3) { console.log(j); j++; }
for (const x of [10,20]) console.log(x)</code></pre>
      `,
      question: { text: 'Massiv elementlarini qulay aylantiruvchi tsikl?', answer: 'for...of' }
    },
    {
      title: '7. Funksiyalar: deklaratsiya va ifoda',
      content: `
        <pre><code>function kvadrat(n){ return n*n }
const kub = function(n){ return n*n*n }
const ikki = (n) => n*2</code></pre>
      `,
      question: { text: 'Pichoqli (arrow) funksiya belgisi?', answer: '=>' }
    },
    {
      title: '8. Scope va hoisting',
      content: `
        <p><code>let/const</code> blok scope, <code>var</code> funksiya scope. Deklaratsiya ko‘tarilishi — hoisting.</p>
      `,
      question: { text: 'Blok darajasida ko‘rinish beruvchi kalit so‘z?', answer: 'let' }
    },
    {
      title: '9. Massivlar: yaratish va asosiy metodlar',
      content: `
        <pre><code>const a = [1,2,3];
a.push(4); // [1,2,3,4]
a.pop();   // [1,2,3]
a.includes(2) // true</code></pre>
      `,
      question: { text: 'Oxiriga element qo‘shuvchi metod?', answer: 'push' }
    },
    {
      title: '10. Massiv metodlari: map, filter, reduce',
      content: `
        <pre><code>[1,2,3].map(x=>x*2)
[1,2,3].filter(x=>x%2===1)
[1,2,3].reduce((s,x)=>s+x,0)</code></pre>
      `,
      question: { text: 'Massiv elementlarini o‘zgartirib qaytaruvchi metod?', answer: 'map' }
    },
    {
      title: '11. Obyektlar: literal, kirish, destrukturizatsiya',
      content: `
        <pre><code>const user = { ism: 'Ali', yosh: 20 };
user.ism; user['yosh'];
const { ism, yosh } = user;</code></pre>
      `,
      question: { text: 'Obyekt xossasini kalit orqali olish usullaridan birini yozing (nuqta yoki qavs)?', answer: '.' }
    },
    {
      title: '12. Template literal va string metodlari',
      content: `
        <pre><code>const ism = 'Ali';
\`Salom, \${ism}!\`;
'salom'.toUpperCase();</code></pre>
      `,
      question: { text: 'Interpolatsiya qiluvchi qavslar qanday yoziladi?', answer: '${}' }
    },
    {
      title: '13. DOM: elementlarni tanlash (querySelector)',
      content: `
        <pre><code>const el = document.querySelector('#id .class');</code></pre>
      `,
      question: { text: 'ID bo‘yicha elementni tanlash uchun prefiks?', answer: '#' }
    },
    {
      title: '14. Hodisalar: addEventListener',
      content: `
        <pre><code>button.addEventListener('click', () => console.log('bosildi'));</code></pre>
      `,
      question: { text: 'Klik hodisasini tinglash uchun qaysi hodisa nomi ishlatiladi?', answer: 'click' }
    },
    {
      title: '15. DOM o‘zgartirish: textContent, classList',
      content: `
        <pre><code>el.textContent = 'Yangi matn';
el.classList.add('active');</code></pre>
      `,
      question: { text: 'Klass qo‘shish uchun qaysi API ishlatiladi?', answer: 'classList' }
    },
    {
      title: '16. JSON va localStorage',
      content: `
        <pre><code>localStorage.setItem('user', JSON.stringify({ ism: 'Ali' }));
const u = JSON.parse(localStorage.getItem('user'));</code></pre>
      `,
      question: { text: 'Obyektni matnga aylantirish uchun qaysi funksiya?', answer: 'JSON.stringify' }
    },
    {
      title: '17. Fetch API: so‘rov yuborish',
      content: `
        <pre><code>fetch('https://api.example.com/data')
  .then(r => r.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));</code></pre>
      `,
      question: { text: 'Fetch natijasini JSON ga o‘tkazuvchi metod?', answer: 'json' }
    },
    {
      title: '18. Promise va async/await',
      content: `
        <pre><code>async function yukla(){
  try {
    const r = await fetch('/api');
    const data = await r.json();
    console.log(data);
  } catch(e) { console.error(e); }
}</code></pre>
      `,
      question: { text: 'Asinxron funksiya qaysi kalit so‘z bilan eʼlon qilinadi?', answer: 'async' }
    },
    {
      title: '19. Xatolarni ushlash: try/catch',
      content: `
        <pre><code>try { JSON.parse('xato'); } catch(e) { console.error('xato', e); }</code></pre>
      `,
      question: { text: 'Xatoni ushlash blokini boshlovchi kalit so‘z?', answer: 'try' }
    },
    {
      title: '20. Modullar: export/import (ES Modules)',
      content: `
        <pre><code>// lib.js
export function salom(){ return 'hi'; }
// main.js
import { salom } from './lib.js';</code></pre>
      `,
      question: { text: 'Moduldan tashqariga chiqarish uchun ishlatiladigan kalit so‘z?', answer: 'export' }
    }
  ];

  // Lessons data (CSS track) — kengaytirilgan (18+ mavzu)
  const cssLessons = [
    {
      title: '1. CSSga kirish: uslub qanday ulanadi',
      content: `
        <p>CSS (Cascading Style Sheets) — HTML elementlarining <strong>ko'rinishi</strong>ni belgilaydi.</p>
        <pre><code>/* 1) Tashqi fayl */
&lt;link rel="stylesheet" href="style.css"&gt;
/* 2) Ichki */
&lt;style&gt; p { color: blue; } &lt;/style&gt;
/* 3) Inline */
&lt;p style="color:red"&gt;Matn&lt;/p&gt;</code></pre>
      `,
      question: { text: 'Tashqi CSS faylini ulash uchun qaysi teg ishlatiladi?', answer: 'link' }
    },
    {
      title: '2. Selektorlar: element, class, id, atribut',
      content: `
        <pre><code>h1 { color: #2563eb; }   /* element */
.card { padding: 1rem; } /* class */
#hero { margin: 0; }     /* id */
a[target="_blank"] { text-decoration: none; } /* atribut */</code></pre>
      `,
      question: { text: 'Class selektorini yozish uchun qaysi belgi ishlatiladi?', answer: '.' }
    },
    {
      title: '3. Ranf va birliklar: hex, rgb, hsl; px, rem, em, %',
      content: `
        <pre><code>color: #2563eb; color: rgb(37,99,235); color: hsl(221,83%,53%);
font-size: 16px; margin: 2rem; padding: 1em; width: 50%;</code></pre>
      `,
      question: { text: 'Ildiz shriftiga nisbiy birlik qaysi?', answer: 'rem' }
    },
    {
      title: '4. Box model: content, padding, border, margin',
      content: `
        <pre><code>.box { padding: 10px; border: 1px solid #e5e7eb; margin: 12px; }</code></pre>
        <p><code>box-sizing: border-box</code> qo'llash ichki hisobni qulaylashtiradi.</p>
      `,
      question: { text: 'Element atrofidagi tashqi bo‘shliq nima deb ataladi?', answer: 'margin' }
    },
    {
      title: '5. Display va visibility: block, inline, inline-block, none',
      content: `
        <pre><code>.a { display: block; } .b { display: inline; } .c { display: inline-block; } .d { display: none; }</code></pre>
      `,
      question: { text: 'Elementni butunlay ko‘rinmas va joy egallamas qilish uchun?', answer: 'display: none' }
    },
    {
      title: '6. Pozitsiyalash: static, relative, absolute, fixed, sticky',
      content: `
        <pre><code>.abs { position: absolute; top: 10px; left: 10px; }
.fix { position: fixed; bottom: 0; }</code></pre>
      `,
      question: { text: 'Sahifaning pastiga yopishgan holda qolishi uchun qaysi position?', answer: 'fixed' }
    },
    {
      title: '7. Flexbox asoslari',
      content: `
        <pre><code>.row { display: flex; gap: 12px; }
.row { justify-content: center; align-items: center; }</code></pre>
      `,
      question: { text: 'Flex konteynerni yoqish uchun qaysi xossa?', answer: 'display: flex' }
    },
    {
      title: '8. Grid asoslari',
      content: `
        <pre><code>.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }</code></pre>
      `,
      question: { text: 'Uch ustunli grid uchun qaysi xossa ishlatiladi? (nomini yozing)', answer: 'grid-template-columns' }
    },
    {
      title: '9. Tipografiya: font-family, size, weight, line-height',
      content: `
        <pre><code>body { font-family: Inter, system-ui; line-height: 1.6; }
h1 { font-size: clamp(1.8rem, 2.5vw + 1rem, 2.6rem); font-weight: 700; }</code></pre>
      `,
      question: { text: 'Qator balandligini belgilovchi xossa?', answer: 'line-height' }
    },
    {
      title: '10. Fon va gradientlar: background, linear-gradient',
      content: `
        <pre><code>.box { background: linear-gradient(135deg, #2563eb, #1e40af); }</code></pre>
      `,
      question: { text: 'Chiziqli gradient yaratish uchun qaysi funksiyadan foydalaniladi?', answer: 'linear-gradient' }
    },
    {
      title: '11. Chegaralar va radius: border, border-radius',
      content: `
        <pre><code>.card { border: 1px solid #e5e7eb; border-radius: 12px; }</code></pre>
      `,
      question: { text: 'Burchaklarni yumaloqlash uchun xossa?', answer: 'border-radius' }
    },
    {
      title: '12. Soyalar: box-shadow, text-shadow',
      content: `
        <pre><code>.card { box-shadow: 0 10px 30px rgba(0,0,0,.15); }
h1 { text-shadow: 1px 1px 2px rgba(0,0,0,.25); }</code></pre>
      `,
      question: { text: 'Element atrofida tashqi soya beruvchi xossa?', answer: 'box-shadow' }
    },
    {
      title: '13. O‘tishlar va transformlar: transition, transform',
      content: `
        <pre><code>.btn { transition: transform .2s ease; }
.btn:hover { transform: translateY(-2px) scale(1.02); }</code></pre>
      `,
      question: { text: 'Holatlar orasidagi animatsiyali o‘tish uchun qaysi xossa?', answer: 'transition' }
    },
    {
      title: '14. Animatsiyalar: @keyframes, animation',
      content: `
        <pre><code>@keyframes paydo { from { opacity: 0 } to { opacity: 1 } }
.toast { animation: paydo .3s ease; }</code></pre>
      `,
      question: { text: 'Kadrlar ketma-ketligini eʼlon qilish uchun qaysi at-rule?', answer: '@keyframes' }
    },
    {
      title: '15. Responsiv dizayn: media queries',
      content: `
        <pre><code>@media (max-width: 700px) {
  .grid { grid-template-columns: 1fr; }
}</code></pre>
      `,
      question: { text: 'Ekran kengligiga qarab uslub qo‘llash texnikasi?', answer: 'media query' }
    },
    {
      title: '16. O‘zgaruvchilar: :root va var()',
      content: `
        <pre><code>:root { --primary: #2563eb; }
.btn { background: var(--primary); }</code></pre>
      `,
      question: { text: 'CSS o‘zgaruvchisini chaqirish uchun qaysi funksiya?', answer: 'var' }
    },
    {
      title: '17. Cascade, inheritance, specificity',
      content: `
        <p>Specificity tartibi: inline &gt; id &gt; class/atribut/pseudo-class &gt; element. Oxirgi qoidalar ustun.</p>
      `,
      question: { text: 'Specificityda qaysi selektor kuchliroq: id yoki class?', answer: 'id' }
    },
    {
      title: '18. Psevdo-klass va psevdo-elementlar',
      content: `
        <pre><code>a:hover { color: red; }  /* psevdo-klass */
p::first-line { font-weight: 700; } /* psevdo-element */</code></pre>
      `,
      question: { text: 'Biror holatni ifodalovchi selektor turi?', answer: 'psevdo-klass' }
    },
    {
      title: '19. Amaliy loyiha: kartalar grid layouti',
      content: `
        <pre><code>.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.card { padding: 12px; border: 1px solid #e5e7eb; border-radius: 12px; }</code></pre>
      `,
      question: { text: 'Moslashuvchan ustunlar uchun qaysi funksiyadan foydalanildi?', answer: 'minmax' }
    }
  ];

  // Generic lesson engine state
  let currentTrack = null; // 'html' | 'css' | ...
  let idx = 0;

  const lessonsByTrack = { html: htmlLessons, css: cssLessons, js: jsLessons, cpp: cppLessons, python: pythonLessons, java: javaLessons };

  // Progress helpers
  function saveProgress() {
    if (!currentTrack) return;
    try { localStorage.setItem(currentTrack + 'Progress', String(idx)); } catch {}
  }
  function loadProgress(track) {
    try {
      const list = lessonsByTrack[track] || [];
      const v = localStorage.getItem(track + 'Progress');
      const n = v != null ? parseInt(v, 10) : 0;
      return Number.isFinite(n) ? Math.max(0, Math.min(n, list.length - 1)) : 0;
    } catch { return 0; }
  }

  function renderLesson() {
    const list = lessonsByTrack[currentTrack] || [];
    const data = list[idx];
    if (!data) return;
    lessonTitle.textContent = data.title;
    lessonBody.innerHTML = data.content;
    lessonProgress.textContent = `Dars ${idx + 1} / ${list.length}`;
    lessonSection.classList.remove('hidden');
    // Scroll to lesson
    lessonSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    saveProgress();
    updateLocks();
  }

  // Randomized questions per lesson
  let currentCorrect = '';
  function pickRandom(arr){ return arr[Math.floor(Math.random() * arr.length)]; }
  function buildParaphrases(baseText, lessonTitle){
    const variants = [
      baseText,
      `${lessonTitle} bo'yicha: ${baseText}`,
      `Quyidagi savolga javob bering — ${baseText}`,
      `Tekshiruv: ${baseText}`,
      `Mavzu: ${lessonTitle}. ${baseText}`,
    ];
    return variants;
  }
  function getQuestionForLesson(track, index){
    const list = lessonsByTrack[track] || [];
    const data = list[index];
    if (!data || !data.question) return { text: 'Savol topilmadi.', answer: '' };
    const q = data.question;
    if (Array.isArray(q.pool) && q.pool.length) {
      return pickRandom(q.pool);
    }
    const variants = buildParaphrases(q.text, data.title);
    return { text: pickRandom(variants), answer: q.answer };
  }

  function openQuestion() {
    const qObj = getQuestionForLesson(currentTrack, idx);
    currentCorrect = (qObj.answer || '').toString();
    qText.textContent = qObj.text;
    qAnswer.value = '';
    qFeedback.textContent = '';
    qModal.classList.remove('hidden');
    setTimeout(()=> qAnswer.focus(), 50);
  }

  function closeQuestion() {
    qModal.classList.add('hidden');
  }

  function normalize(s){ return (s || '').trim().toLowerCase(); }

  qForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const list = lessonsByTrack[currentTrack] || [];
    const ok = normalize(qAnswer.value) === normalize(currentCorrect);
    if (ok) {
      const wasLast = idx === list.length - 1;
      qFeedback.textContent = wasLast ? 'Ajoyib! Kurs yakunlandi.' : 'To\'g\'ri! Keyingi darsga o\'tdik.';
      idx = Math.min(idx + 1, list.length - 1);
      setTimeout(() => {
        closeQuestion();
        renderLesson();
        if (wasLast) {
          const name = (currentTrack || '').toUpperCase();
          showToast(`${name} kursi yakunlandi! 🎉`);
          try { localStorage.setItem(currentTrack + 'Complete', '1'); } catch {}
          updateLocks();
        }
      }, 500);
    } else {
      qFeedback.textContent = 'Noto\'g\'ri. Oldingi darsga qaytdik.';
      idx = Math.max(idx - 1, 0);
      setTimeout(() => { closeQuestion(); renderLesson(); }, 600);
    }
  });

  qClose?.addEventListener('click', closeQuestion);
  askBtn?.addEventListener('click', openQuestion);

  // Language selection
  // Lock/Unlock logic for language cards and assignment
  function isComplete(track){
    try { return localStorage.getItem(track + 'Complete') === '1'; } catch { return false; }
  }
  function updateLocks(){
    const htmlOk = isComplete('html');
    const cssOk = isComplete('css');
    const jsOk = isComplete('js');
    const cards = document.querySelectorAll('.lang-card');
    cards.forEach(card => {
      const lang = card.getAttribute('data-lang');
      let locked = false;
      if (lang === 'js' || lang === 'cpp' || lang === 'python' || lang === 'java') {
        locked = !(htmlOk && cssOk);
      }
      if (locked) {
        card.classList.add('locked');
        card.setAttribute('aria-disabled','true');
        if (!card.querySelector('.lock')) {
          const span = document.createElement('span');
          span.className = 'lock'; span.textContent = '🔒'; card.appendChild(span);
        }
      } else {
        card.classList.remove('locked');
        card.removeAttribute('aria-disabled');
      }
    });
    // Assignment unlock after HTML+CSS+JS
    const assign = document.getElementById('assignment');
    const assignStatus = document.getElementById('assignStatus');
    if (assign && assignStatus) {
      if (htmlOk && cssOk && jsOk) {
        assign.classList.remove('hidden');
        assignStatus.textContent = 'Ochiq';
      } else {
        assign.classList.add('hidden');
        assignStatus.textContent = 'HTML+CSS+JS tugagach ochiladi';
      }
    }
  }
  updateLocks();

  langGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.lang-card');
    if (!btn) return;
    const lang = btn.getAttribute('data-lang');
    if (btn.classList.contains('locked')) {
      showToast('Avval HTML va CSS kurslarini tugating.');
      return;
    }
    if (lessonsByTrack[lang]) {
      currentTrack = lang;
      idx = loadProgress(lang);
      renderLesson();
      const name = lang.toUpperCase();
      showToast(`${name} darslari boshlandi!`);
    } else {
      showToast('Bu til uchun darslar tez orada qo\'shiladi.');
    }
  });
})();

// Mobil menyu
(function navInit() {
  const menuBtn = document.getElementById('menuToggle');
  const nav = document.getElementById('navLinks');
  menuBtn?.addEventListener('click', () => nav?.classList.toggle('show'));
  // Havola bosilganda yopish
  nav?.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') nav.classList.remove('show');
  });
})();

// Scroll reveal animations
(function revealInit(){
  const sel = ['.section', '.card', '.step', '.lang-card', '.hero-text', '.hero-card'];
  const nodes = document.querySelectorAll(sel.join(','));
  nodes.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('show');
        obs.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
  nodes.forEach(el => io.observe(el));
})();

// Scroll progress bar logic
(function scrollProgressInit(){
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  function onScroll(){
    const st = document.documentElement.scrollTop || document.body.scrollTop;
    const sh = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const p = sh > 0 ? (st / sh) * 100 : 0;
    bar.style.width = p + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// Typing effect for code blocks inside lessons (progressive reveal)
(function typingEffectInit(){
  const container = document.getElementById('lessonBody');
  if (!container) return;
  const observer = new MutationObserver(() => {
    const blocks = container.querySelectorAll('pre code');
    blocks.forEach(block => {
      if (block.dataset.typed) return;
      block.dataset.typed = '1';
      const full = block.textContent;
      block.textContent = '';
      let i = 0;
      const speed = 12; // characters per tick
      function tick(){
        if (i < full.length) {
          block.textContent += full.slice(i, i + speed);
          i += speed;
          setTimeout(tick, 20);
        } else {
          block.textContent = full;
        }
      }
      tick();
    });
  });
  observer.observe(container, { childList: true });
})();

// Back to top FAB
(function backToTopInit(){
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  function toggle(){
    const st = document.documentElement.scrollTop || document.body.scrollTop;
    if (st > 300) btn.classList.remove('hidden'); else btn.classList.add('hidden');
  }
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// Footer yil
(function yearInit() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// Kod maydoni: sandboxed iframe orqali ishga tushirish
(function playgroundInit() {
  const codeInput = document.getElementById('codeInput');
  const runBtn = document.getElementById('runCode');
  const clearBtn = document.getElementById('clearOutput');
  const output = document.getElementById('output');
  if (!codeInput || !runBtn || !output) return;

  // Natijani chiqarish yordamchi
  function print(line, type = 'log') {
    const div = document.createElement('div');
    div.textContent = line;
    if (type === 'error') div.style.color = '#fca5a5';
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  clearBtn?.addEventListener('click', () => {
    output.textContent = '';
  });

  // Iframe yaratish (har ishga tushirishda yangilaymiz)
  function createSandbox() {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';
    const srcdoc = `<!doctype html><html><body><script>
      (function(){
        function send(type, args){
          parent.postMessage({__oson: true, type, args}, '*');
        }
        // console loglarni tutib olish
        const orig = console.log;
        console.log = function(){
          try { send('log', Array.from(arguments).map(String)); } catch(e){}
          orig.apply(console, arguments);
        };
        window.onerror = function(msg, url, line, col, err){
          send('error', [String(msg)]);
        };
        window.addEventListener('message', (ev)=>{
          if(!ev.data || !ev.data.__run) return;
          try { new Function(ev.data.code)(); }
          catch(e){ send('error', [String(e && e.message || e)]); }
        });
        send('ready', ['ready']);
      })();
    <\/script></body></html>`;
    iframe.srcdoc = srcdoc;
    return iframe;
  }

  let iframe = null;
  function resetSandbox() {
    if (iframe) iframe.remove();
    iframe = createSandbox();
    document.body.appendChild(iframe);
  }

  window.addEventListener('message', (e) => {
    const data = e.data;
    if (!data || !data.__oson) return;
    if (data.type === 'log') {
      data.args.forEach((a) => print(String(a), 'log'));
    } else if (data.type === 'error') {
      data.args.forEach((a) => print(String(a), 'error'));
    }
  });

  runBtn.addEventListener('click', () => {
    output.textContent = '';
    resetSandbox();
    // Iframe tayyor bo'lgach, kodni yuboramiz (kichik kechikish bilan)
    setTimeout(() => {
      iframe?.contentWindow?.postMessage({__run: true, code: codeInput.value}, '*');
    }, 30);
  });
})();

// Quiz
(function quizInit(){
  const form = document.getElementById('quizForm');
  const result = document.getElementById('quizResult');
  const resetBtn = document.getElementById('resetQuiz');
  if (!form || !result) return;

  const answers = { q1: 'b', q2: 'b', q3: 'c' };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let score = 0;
    let total = Object.keys(answers).length;
    for (const k in answers) {
      const picked = form.querySelector(`input[name="${k}"]:checked`);
      if (picked && picked.value === answers[k]) score++;
    }
    const percent = Math.round((score / total) * 100);
    result.textContent = `Natija: ${score}/${total} (${percent}%)`;
    result.style.color = percent >= 67 ? 'var(--success)' : percent >= 34 ? '#eab308' : 'var(--danger)';
    // Saqlash
    try { localStorage.setItem('quizScore', String(percent)); } catch {}
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    result.textContent = '';
  });

  // Oldingi natijani ko'rsatish (bo'lsa)
  try {
    const prev = localStorage.getItem('quizScore');
    if (prev) {
      result.textContent = `Oxirgi natija: ${prev}%`;
      result.style.color = prev >= 67 ? 'var(--success)' : prev >= 34 ? '#eab308' : 'var(--danger)';
    }
  } catch {}
})();

