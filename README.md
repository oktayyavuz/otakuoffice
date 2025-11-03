# Otaku Office

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/oktaydev)

Modern ve şık masaüstü ofis uygulaması. Electron, React ve TypeScript ile geliştirilmiştir.

## 🚀 Özellikler

- **📝 Not Defteri**: Notlarınızı düzenleyin, kategorilere ayırın ve kolayca arayın
- **📄 PDF Dönüştürücü**: Metinleri PDF'e dönüştürün, PDF dosyalarını birleştirin
- **✅ Yapılacaklar Listesi**: Görevlerinizi takip edin ve işlerinizi organize edin
- **🧮 Hesap Makinesi**: Hızlı ve kolay hesaplamalar (klavye ve numpad desteği)
- **✉️ E-posta Şablonları**: Hızlı e-posta gönderimi için hazır şablonlar
- **🎨 Modern UI**: Güzel, şık ve animasyonlu arayüz (Light/Dark/System tema desteği)
- **🥚 Easter Egg'ler**: Özel animasyonlu efektler (Nyan Cat ve Bongo Cat)
- **💾 SQLite Veritabanı**: Prisma ile güçlü veri yönetimi

## 🛠️ Teknolojiler

- **Electron.js** - Masaüstü uygulama framework
- **React 18** - UI kütüphanesi
- **TypeScript** - Tip güvenli kod
- **Vite** - Hızlı build tool
- **Tailwind CSS** - Modern CSS framework
- **Prisma** - ORM ve veritabanı yönetimi
- **SQLite** - Hafif ve güvenilir veritabanı
- **Framer Motion** - Animasyonlar
- **pdf-lib** - PDF işlemleri
- **Radix UI** - Erişilebilir UI bileşenleri

## 📦 Kurulum

### Gereksinimler

- **Node.js** 18 veya üzeri ([İndir](https://nodejs.org/))
- **npm** veya **yarn**
- **Git** (opsiyonel)

### Adımlar

1. **Projeyi klonlayın**
```bash
git clone https://github.com/oktayyavuz/otakuoffice.git
cd otakuoffice
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Veritabanını hazırlayın**
```bash
# Prisma client'ı oluştur
npx prisma generate

# İlk migration'ı çalıştır ve veritabanını oluştur
npx prisma migrate dev
```

4. **Geliştirme modunda çalıştırın**
```bash
npm run dev
```

Bu komut Vite development server'ı başlatır ve Electron uygulamasını açar.

## 🏗️ Build

### Production Build

```bash
npm run build
```

Bu komut:
- TypeScript kodlarını derler
- React uygulamasını build eder
- Electron uygulamasını paketler

### Windows Installer Oluşturma

```bash
npm run build:win
```

Windows NSIS installer'ı oluşturur. Çıktı `release` klasöründe bulunur.

### Inno Setup Installer (Alternatif)

Daha özelleştirilebilir installer için Inno Setup kullanılabilir:

1. [Inno Setup](https://jrsoftware.org/isdl.php) indirin ve kurun
2. Inno Setup Compiler'ı açın
3. `build/installer/inno/setup.iss` dosyasını compile edin

Veya komut satırından:
```bash
"C:\Program Files (x86)\Inno Setup 6\ISCC.exe" build\installer\inno\setup.iss
```

## 📁 Proje Yapısı

```
otakuoffice/
├── electron/              # Electron main process
│   ├── main.ts           # Ana Electron dosyası
│   ├── preload.ts        # Preload script
│   └── database.ts       # Veritabanı işlemleri
├── src/                  # React uygulama kaynak kodları
│   ├── components/       # React bileşenleri
│   │   ├── ui/          # Temel UI bileşenleri
│   │   └── layout/      # Layout bileşenleri
│   ├── pages/           # Sayfa bileşenleri
│   ├── lib/             # Yardımcı fonksiyonlar
│   ├── store/           # State management (Zustand)
│   └── types/            # TypeScript tip tanımlamaları
├── assets/              # Statik dosyalar (ikonlar, görseller)
├── build/               # Build konfigürasyonları
│   └── installer/       # Installer script'leri
├── data/                # Veri dosyaları
├── release/             # Build çıktıları (gitignore'da)
└── package.json         # Proje konfigürasyonu
```

## 🔧 Geliştirme

### Prisma Studio

Veritabanını görsel olarak yönetmek için:

```bash
npx prisma studio
```

Bu komut bir web arayüzü açar (http://localhost:5555) ve veritabanınızı görüntülemenize/düzenlemenize olanak tanır.

### Yeni Migration Oluşturma

Veritabanı şemasını değiştirdiğinizde:

```bash
npx prisma migrate dev
```

### Kod Yapısı

- **IPC İletişimi**: Main process ve renderer process arasındaki iletişim `electron/main.ts` içinde tanımlıdır
- **Veritabanı**: SQLite veritabanı Prisma ile yönetilir. Development'ta `prisma/app.db`, production'da user data klasöründe saklanır
- **Tema Yönetimi**: Zustand store ile yönetilir (`src/store/themeStore.ts`)

## 🎨 Özelleştirme

### Tema

Uygulama üç tema modunu destekler:
- **Light**: Açık tema
- **Dark**: Koyu tema
- **System**: Sistem temasını takip eder

Tema değiştirme TitleBar'daki buton ile yapılabilir.

### Easter Eggs

Ayarlar sayfasından easter egg'leri etkinleştirebilirsiniz:
- **Nyan Cat ve Arkadaşları**: Ekranın üst kısmında animasyonlu kediler
- **Bongo Cat**: Üst çubukta sevimli bir kedi

## 📝 Scripts

- `npm run dev` - Geliştirme modu (hot reload)
- `npm run build` - Production build
- `npm run build:win` - Windows installer oluştur
- `npm run preview` - Build önizleme
- `npm run generate-installer-images` - Inno Setup installer görselleri oluştur

## 🐛 Sorun Giderme

### Prisma Client Generate Hatası

```bash
npx prisma generate
```

### Electron Penceresi Açılmıyor

- Port 5173'ün kullanılabilir olduğundan emin olun
- Console'da hata mesajları olup olmadığına bakın

### Build Hatası

- Node.js versiyonunuzun 18+ olduğundan emin olun
- `node_modules` klasörünü silip `npm install` yapın
- TypeScript hatalarını kontrol edin: `npx tsc --noEmit`

## 📄 Lisans

MIT License

## 👨‍💻 Geliştirici

**oktayyavuz**

- GitHub: [@oktayyavuz](https://github.com/oktayyavuz)
- Buy Me a Coffee: [buymeacoffee.com/oktaydev](https://buymeacoffee.com/oktaydev)

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/AmazingFeature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add some AmazingFeature'`)
4. Branch'inizi push edin (`git push origin feature/AmazingFeature`)
5. Pull Request açın

## 🔮 Gelecek Özellikler

- [ ] PDF split (ayırma) özelliği
- [ ] Notlara Markdown desteği
- [ ] Cloud sync (opsiyonel)
- [ ] Gelişmiş arama ve filtreleme
- [ ] Export/Import özellikleri
- [ ] Daha fazla easter egg
- [ ] Plugin sistemi

---

**Otaku Office** - Modern ofis çözümleri için tek platform 🚀

---

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-FFDD00?style=flat-square&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/oktaydev) 

Made with ❤️ by [oktayyavuz](https://github.com/oktayyavuz)
