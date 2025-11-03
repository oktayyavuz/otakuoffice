import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sun, Moon, Monitor, Github, Coffee } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { useThemeStore } from "@/store/themeStore";

export default function SettingsPage() {
  const [nyanEnabled, setNyanEnabled] = useState(false);
  const [bongoEnabled, setBongoEnabled] = useState(false);
  const [dancingEnabled, setDancingEnabled] = useState(false);
  const [floatingEnabled, setFloatingEnabled] = useState(false);
  const [partyEnabled, setPartyEnabled] = useState(false);
  const { theme, setTheme } = useThemeStore();

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const prefs = await window.electronAPI.preferences.get();
      setNyanEnabled(prefs["easter.nyan"] === "true");
      setBongoEnabled(prefs["easter.bongo"] === "true");
      setDancingEnabled(prefs["easter.dancing"] === "true");
      setFloatingEnabled(prefs["easter.floating"] === "true");
      setPartyEnabled(prefs["easter.party"] === "true");
    } catch (error) {
      console.error("Failed to load preferences:", error);
    }
  };

  const handleToggleNyan = async () => {
    const newValue = !nyanEnabled;
    setNyanEnabled(newValue);
    try {
      await window.electronAPI.preferences.set("easter.nyan", String(newValue));
      toast({
        title: newValue ? "Nyan Cat Aktif!" : "Nyan Cat Kapatıldı",
        description: newValue ? "Animasyonlu kediler görünecek 🐱" : "",
      });
    } catch (error) {
      setNyanEnabled(!newValue);
      toast({ title: "Hata", description: "Ayar kaydedilemedi", variant: "destructive" });
    }
  };

  const handleToggleBongo = async () => {
    const newValue = !bongoEnabled;
    setBongoEnabled(newValue);
    try {
      await window.electronAPI.preferences.set("easter.bongo", String(newValue));
      toast({
        title: newValue ? "Bongo Cat Aktif!" : "Bongo Cat Kapatıldı",
        description: newValue ? "Üstte sevimli bir kedi görünecek 🥁" : "",
      });
    } catch (error) {
      setBongoEnabled(!newValue);
      toast({ title: "Hata", description: "Ayar kaydedilemedi", variant: "destructive" });
    }
  };

  const handleToggleDancing = async () => {
    const newValue = !dancingEnabled;
    setDancingEnabled(newValue);
    try {
      await window.electronAPI.preferences.set("easter.dancing", String(newValue));
      toast({
        title: newValue ? "Dans Eden Kedi Aktif!" : "Dans Eden Kedi Kapatıldı",
        description: newValue ? "Sağ alt köşede dans eden bir kedi görünecek 💃" : "",
      });
    } catch (error) {
      setDancingEnabled(!newValue);
      toast({ title: "Hata", description: "Ayar kaydedilemedi", variant: "destructive" });
    }
  };

  const handleToggleFloating = async () => {
    const newValue = !floatingEnabled;
    setFloatingEnabled(newValue);
    try {
      await window.electronAPI.preferences.set("easter.floating", String(newValue));
      toast({
        title: newValue ? "Uçan Kedi Aktif!" : "Uçan Kedi Kapatıldı",
        description: newValue ? "Ekranda uçan bir kedi görünecek 🎈" : "",
      });
    } catch (error) {
      setFloatingEnabled(!newValue);
      toast({ title: "Hata", description: "Ayar kaydedilemedi", variant: "destructive" });
    }
  };

  const handleToggleParty = async () => {
    const newValue = !partyEnabled;
    setPartyEnabled(newValue);
    try {
      await window.electronAPI.preferences.set("easter.party", String(newValue));
      toast({
        title: newValue ? "Parti Kedisi Aktif!" : "Parti Kedisi Kapatıldı",
        description: newValue ? "Ekranın ortasında parti yapan kedi görünecek 🎉" : "",
      });
    } catch (error) {
      setPartyEnabled(!newValue);
      toast({ title: "Hata", description: "Ayar kaydedilemedi", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Ayarlar
        </h1>
        <p className="text-muted-foreground mt-2">
          Uygulama ayarlarınızı buradan yönetebilirsiniz
        </p>
      </motion.div>

      <Card>
        <CardHeader>
          <CardTitle>Tema Ayarları</CardTitle>
          <CardDescription>
            Uygulamanın görünümünü değiştirin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant={theme === "light" ? "default" : "outline"}
              onClick={() => {
                setTheme("light");
                toast({ title: "Açık tema aktif" });
              }}
              className="h-20 flex flex-col gap-2"
            >
              <Sun className="h-6 w-6" />
              <span>Açık</span>
            </Button>
            <Button
              variant={theme === "dark" ? "default" : "outline"}
              onClick={() => {
                setTheme("dark");
                toast({ title: "Koyu tema aktif" });
              }}
              className="h-20 flex flex-col gap-2"
            >
              <Moon className="h-6 w-6" />
              <span>Koyu</span>
            </Button>
            <Button
              variant={theme === "system" ? "default" : "outline"}
              onClick={() => {
                setTheme("system");
                toast({ title: "Sistem teması aktif" });
              }}
              className="h-20 flex flex-col gap-2"
            >
              <Monitor className="h-6 w-6" />
              <span>Sistem</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Easter Egg'ler 🎉</CardTitle>
          <CardDescription>
            Özel animasyonlu efektleri etkinleştirin veya devre dışı bırakın
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">Nyan Cat ve Arkadaşları</h3>
              <p className="text-sm text-muted-foreground">
                Ekranın üst kısmında animasyonlu kediler koşacak
              </p>
            </div>
            <Button
              variant={nyanEnabled ? "default" : "outline"}
              onClick={handleToggleNyan}
            >
              {nyanEnabled ? "Aktif" : "Pasif"}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">Bongo Cat</h3>
              <p className="text-sm text-muted-foreground">
                Üst çubukta sevimli bir kedi görünecek
              </p>
            </div>
            <Button
              variant={bongoEnabled ? "default" : "outline"}
              onClick={handleToggleBongo}
            >
              {bongoEnabled ? "Aktif" : "Pasif"}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">Dans Eden Kedi</h3>
              <p className="text-sm text-muted-foreground">
                Sağ alt köşede dans eden bir kedi görünecek
              </p>
            </div>
            <Button
              variant={dancingEnabled ? "default" : "outline"}
              onClick={handleToggleDancing}
            >
              {dancingEnabled ? "Aktif" : "Pasif"}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">Uçan Kedi</h3>
              <p className="text-sm text-muted-foreground">
                Ekranda etrafında uçan bir kedi görünecek
              </p>
            </div>
            <Button
              variant={floatingEnabled ? "default" : "outline"}
              onClick={handleToggleFloating}
            >
              {floatingEnabled ? "Aktif" : "Pasif"}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">Parti Kedisi</h3>
              <p className="text-sm text-muted-foreground">
                Ekranın ortasında parti yapan kedi görünecek
              </p>
            </div>
            <Button
              variant={partyEnabled ? "default" : "outline"}
              onClick={handleToggleParty}
            >
              {partyEnabled ? "Aktif" : "Pasif"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hakkında</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>Versiyon:</strong> 1.0.0</p>
            <p><strong>Lisans:</strong> MIT</p>
            <p className="text-muted-foreground mt-4">
              Otaku Office, ofis çalışanları için tasarlanmış modern bir masaüstü uygulamasıdır.
              Notlar, PDF dönüştürme, yapılacaklar listesi ve daha fazlası için tek bir platform.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Support & Links */}
      <Card>
        <CardHeader>
          <CardTitle>Destek & Bağlantılar</CardTitle>
          <CardDescription>
            Bu projeyi beğendiyseniz, geliştiricisini destekleyin!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <button
            onClick={async () => {
              await window.electronAPI.openExternal('https://buymeacoffee.com/oktaydev');
            }}
            className="flex items-center gap-3 p-4 rounded-lg border-2 border-yellow-400/50 bg-gradient-to-r from-yellow-400/10 to-yellow-500/10 hover:from-yellow-400/20 hover:to-yellow-500/20 transition-all duration-300 group w-full text-left"
          >
            <div className="p-2 rounded-lg bg-yellow-400/20 group-hover:bg-yellow-400/30 transition-colors">
              <Coffee className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Buy Me a Coffee</h3>
              <p className="text-sm text-muted-foreground">
                Geliştiricisini desteklemek için bir kahve ısmarlayın ☕
              </p>
            </div>
          </button>

          <button
            onClick={async () => {
              await window.electronAPI.openExternal('https://github.com/oktayyavuz');
            }}
            className="flex items-center gap-3 p-4 rounded-lg border-2 border-border hover:border-primary/50 bg-gradient-to-r from-card to-muted/20 hover:from-card hover:to-primary/5 transition-all duration-300 group w-full text-left"
          >
            <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
              <Github className="h-6 w-6 text-foreground group-hover:text-primary transition-colors" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">GitHub</h3>
              <p className="text-sm text-muted-foreground">
                Projeyi GitHub'da inceleyin ve takip edin
              </p>
            </div>
          </button>

          <div className="pt-4 border-t border-border">
            <p className="text-xs text-center text-muted-foreground">
              Yıl 2025 - Otaku Office v1.0.0<br />
              Made with ❤️ by <strong>oktayyavuz</strong>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


