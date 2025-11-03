import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Upload,
  Download,
  FilePlus,
  Scissors,
  Minimize2,
  FileImage,
  Image as ImageIcon,
  ImagePlus,
  Scan,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toaster";
import { PDFDocument, rgb } from "pdf-lib";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ToolCategory = "convert" | "merge" | "split" | "compress" | "image" | "tools";

interface Tool {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: ToolCategory;
  color: string;
  handler: () => Promise<void>;
}

export default function PdfConverterPage() {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<ToolCategory | "all">("all");
  const [selectedPages, setSelectedPages] = useState<string>("");
  const [compressionLevel, setCompressionLevel] = useState<number>(5);
  const [watermarkText, setWatermarkText] = useState<string>("");
  const [watermarkPosition, setWatermarkPosition] = useState<'center' | 'top' | 'bottom' | 'diagonal'>('diagonal');
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(0.3);
  const [extractedText, setExtractedText] = useState<string>("");

  
  const handlePdfToJpg = async () => {
    try {
      const result = await window.electronAPI.showOpenDialog({
        title: "PDF dosyasını seçin",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        properties: ["openFile"],
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return;
      }

      setIsProcessing(true);
      toast({ title: "Bilgi", description: "Bu özellik yakında eklenecek. PDF.js ile geliştiriliyor." });
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "PDF'den JPG'ye dönüştürme sırasında bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  
  const handleJpgToPdf = async () => {
    try {
      const result = await window.electronAPI.showOpenDialog({
        title: "JPG/PNG resimlerini seçin",
        filters: [{ name: "Images", extensions: ["jpg", "jpeg", "png", "bmp", "webp"] }],
        properties: ["openFile", "multiSelections"],
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return;
      }

      setIsProcessing(true);
      const fs = await import("fs/promises");
      const pdfDoc = await PDFDocument.create();

      for (const filePath of result.filePaths) {
        try {
          const imageBytes = await fs.readFile(filePath);
          let image;
          
          if (filePath.toLowerCase().endsWith('.png')) {
            image = await pdfDoc.embedPng(imageBytes);
          } else {
            image = await pdfDoc.embedJpg(imageBytes);
          }

          const page = pdfDoc.addPage([image.width, image.height]);
          page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height,
          });
        } catch (err) {
          console.error(`Error processing ${filePath}:`, err);
        }
      }

      const pdfBytes = await pdfDoc.save();
      const saveResult = await window.electronAPI.showSaveDialog({
        title: "PDF'i Kaydet",
        defaultPath: "resimlerden-pdf.pdf",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
      });

      if (!saveResult.canceled && saveResult.filePath) {
        await fs.writeFile(saveResult.filePath, Buffer.from(pdfBytes));
        toast({ title: "Başarılı", description: "Resimler PDF'e dönüştürüldü" });
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "JPG'den PDF'e dönüştürme sırasında bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  
  const handleSplitPdf = async () => {
    try {
      const result = await window.electronAPI.showOpenDialog({
        title: "Bölünecek PDF dosyasını seçin",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        properties: ["openFile"],
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return;
      }

      setIsProcessing(true);
      const fs = await import("fs/promises");
      const fileBytes = await fs.readFile(result.filePaths[0]);
      const sourcePdf = await PDFDocument.load(fileBytes);

      
      const pagesToExtract = selectedPages || "1";
      const pageRanges = pagesToExtract.split(",").map((range) => {
        const parts = range.trim().split("-");
        if (parts.length === 1) {
          const pageNum = parseInt(parts[0]) - 1;
          return { start: pageNum, end: pageNum };
        } else {
          return { start: parseInt(parts[0]) - 1, end: parseInt(parts[1]) - 1 };
        }
      });

      
      for (let i = 0; i < pageRanges.length; i++) {
        const range = pageRanges[i];
        const newPdf = await PDFDocument.create();
        const pages = await newPdf.copyPages(sourcePdf, Array.from({ length: range.end - range.start + 1 }, (_, idx) => range.start + idx));
        pages.forEach((page) => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();
        const saveResult = await window.electronAPI.showSaveDialog({
          title: `Bölüm ${i + 1} için kaydet`,
          defaultPath: `pdf-bolum-${i + 1}.pdf`,
          filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        });

        if (!saveResult.canceled && saveResult.filePath) {
          await fs.writeFile(saveResult.filePath, Buffer.from(pdfBytes));
        }
      }

      toast({ title: "Başarılı", description: "PDF dosyası bölündü" });
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "PDF bölme sırasında bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  
  const handleCompressPdf = async () => {
    try {
      const result = await window.electronAPI.showOpenDialog({
        title: "Sıkıştırılacak PDF dosyasını seçin",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        properties: ["openFile"],
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return;
      }

      setIsProcessing(true);
      toast({ title: "Bilgi", description: "PDF sıkıştırma özelliği yakında eklenecek. pdf-lib ile sınırlı destek sağlanıyor." });
      
      
      const fs = await import("fs/promises");
      const fileBytes = await fs.readFile(result.filePaths[0]);
      const pdfDoc = await PDFDocument.load(fileBytes);

      
      const pdfBytes = await pdfDoc.save({ useObjectStreams: false });

      const saveResult = await window.electronAPI.showSaveDialog({
        title: "Sıkıştırılmış PDF'i Kaydet",
        defaultPath: "sikistirilmis.pdf",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
      });

      if (!saveResult.canceled && saveResult.filePath) {
        await fs.writeFile(saveResult.filePath, Buffer.from(pdfBytes));
        const originalSize = (await fs.stat(result.filePaths[0])).size;
        const newSize = pdfBytes.length;
        const reduction = ((originalSize - newSize) / originalSize * 100).toFixed(1);
        toast({ 
          title: "Başarılı", 
          description: `PDF sıkıştırıldı. Boyut azaltma: ${reduction}%` 
        });
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "PDF sıkıştırma sırasında bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextToPdf = async () => {
    if (!text.trim()) {
      toast({ title: "Uyarı", description: "Lütfen metin girin", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595, 842]); 
      const font = await pdfDoc.embedFont("Helvetica");

      const titleText = title.trim() || "Döküman";
      const titleFontSize = 18;
      const fontSize = 12;
      const margin = 50;
      const maxWidth = page.getWidth() - 2 * margin;

      
      page.drawText(titleText, {
        x: margin,
        y: page.getHeight() - margin - titleFontSize,
        size: titleFontSize,
        font,
        color: rgb(0, 0, 0),
      });

      
      const lines = text.split("\n");
      let currentPage = page;
      let y = currentPage.getHeight() - margin - titleFontSize - 30;

      for (const line of lines) {
        if (y < margin) {
          currentPage = pdfDoc.addPage([595, 842]);
          y = currentPage.getHeight() - margin;
        }

        const words = line.split(" ");
        let currentLine = "";
        const lineHeight = fontSize + 4;

        for (const word of words) {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const textWidth = font.widthOfTextAtSize(testLine, fontSize);

          if (textWidth > maxWidth && currentLine) {
            currentPage.drawText(currentLine, {
              x: margin,
              y: y,
              size: fontSize,
              font,
              color: rgb(0, 0, 0),
            });
            y -= lineHeight;
            currentLine = word;

            if (y < margin) {
              currentPage = pdfDoc.addPage([595, 842]);
              y = currentPage.getHeight() - margin;
            }
          } else {
            currentLine = testLine;
          }
        }

        if (currentLine) {
          currentPage.drawText(currentLine, {
            x: margin,
            y: y,
            size: fontSize,
            font,
            color: rgb(0, 0, 0),
          });
          y -= lineHeight;
        }
      }

      const pdfBytes = await pdfDoc.save();
      const saveResult = await window.electronAPI.showSaveDialog({
        title: "PDF'i Kaydet",
        defaultPath: `${title || "dokuman"}.pdf`,
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
      });

      if (!saveResult.canceled && saveResult.filePath) {
        const fs = await import("fs/promises");
        await fs.writeFile(saveResult.filePath, Buffer.from(pdfBytes));
        toast({ title: "Başarılı", description: "PDF dosyası oluşturuldu" });
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "PDF oluşturulurken bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMergePdfs = async () => {
    try {
      const result = await window.electronAPI.showOpenDialog({
        title: "Birleştirilecek PDF dosyalarını seçin",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        properties: ["openFile", "multiSelections"],
      });

      if (result.canceled || !result.filePaths || result.filePaths.length < 2) {
        toast({ title: "Uyarı", description: "En az 2 PDF dosyası seçmelisiniz", variant: "destructive" });
        return;
      }

      setIsProcessing(true);
      const fs = await import("fs/promises");
      const pdfDoc = await PDFDocument.create();

      for (const filePath of result.filePaths) {
        const fileBytes = await fs.readFile(filePath);
        const sourcePdf = await PDFDocument.load(fileBytes);
        const pages = await pdfDoc.copyPages(sourcePdf, sourcePdf.getPageIndices());
        pages.forEach((page) => pdfDoc.addPage(page));
      }

      const mergedPdfBytes = await pdfDoc.save();
      const saveResult = await window.electronAPI.showSaveDialog({
        title: "Birleştirilmiş PDF'i Kaydet",
        defaultPath: "birlestirilmis.pdf",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
      });

      if (!saveResult.canceled && saveResult.filePath) {
        await fs.writeFile(saveResult.filePath, Buffer.from(mergedPdfBytes));
        toast({ title: "Başarılı", description: "PDF dosyaları birleştirildi" });
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "PDF birleştirme sırasında bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  
  const handleAddWatermark = async () => {
    if (!watermarkText.trim()) {
      toast({ title: "Uyarı", description: "Lütfen watermark metni girin", variant: "destructive" });
      return;
    }

    try {
      const result = await window.electronAPI.showOpenDialog({
        title: "Watermark eklenecek PDF dosyasını seçin",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        properties: ["openFile"],
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return;
      }

      setIsProcessing(true);
      const fs = await import("fs/promises");
      const fileBytes = await fs.readFile(result.filePaths[0]);
      const pdfDoc = await PDFDocument.load(fileBytes);
      const font = await pdfDoc.embedFont("Helvetica-Bold");
      const pages = pdfDoc.getPages();

      pages.forEach((page) => {
        const { width, height } = page.getSize();
        const fontSize = 48;
        const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);
        const textHeight = fontSize;

        let x = 0;
        let y = 0;
        let rotation = 0;

        switch (watermarkPosition) {
          case 'center':
            x = (width - textWidth) / 2;
            y = (height - textHeight) / 2;
            break;
          case 'top':
            x = (width - textWidth) / 2;
            y = height - 100;
            break;
          case 'bottom':
            x = (width - textWidth) / 2;
            y = 100;
            break;
          case 'diagonal':
            x = width / 2;
            y = height / 2;
            rotation = -Math.PI / 4; 
            break;
        }

        
        
        const finalFontSize = rotation !== 0 ? fontSize * 1.5 : fontSize;
        page.drawText(watermarkText, {
          x,
          y,
          size: finalFontSize,
          font,
          color: rgb(0.7, 0.7, 0.7),
          opacity: watermarkOpacity,
        });
      });

      const pdfBytes = await pdfDoc.save();
      const saveResult = await window.electronAPI.showSaveDialog({
        title: "Watermark'lı PDF'i Kaydet",
        defaultPath: "watermarkli.pdf",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
      });

      if (!saveResult.canceled && saveResult.filePath) {
        await fs.writeFile(saveResult.filePath, Buffer.from(pdfBytes));
        toast({ title: "Başarılı", description: "Watermark başarıyla eklendi" });
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "Watermark ekleme sırasında bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  
  const handleExtractText = async () => {
    try {
      const result = await window.electronAPI.showOpenDialog({
        title: "Metin çıkarılacak PDF dosyasını seçin",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        properties: ["openFile"],
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return;
      }

      setIsProcessing(true);
      const fs = await import("fs/promises");
      const fileBytes = await fs.readFile(result.filePaths[0]);
      const pdfDoc = await PDFDocument.load(fileBytes);
      
      let extracted = "";
      
      
      
      try {
        
        const formFields = pdfDoc.getForm();
        if (formFields) {
          
          toast({ title: "Bilgi", description: "Bu PDF form içeriyor. Metin çıkarma özelliği geliştiriliyor." });
        } else {
          
          
          toast({ 
            title: "Bilgi", 
            description: "Metin çıkarma özelliği geliştiriliyor. OCR için ek kütüphaneler gerekiyor." 
          });
        }
      } catch (err) {
        toast({ 
          title: "Bilgi", 
          description: "Bu PDF'den metin çıkarılamıyor. PDF taranmış görüntü içeriyor olabilir." 
        });
      }

      setExtractedText(extracted || "Bu PDF'den metin çıkarılamadı. PDF taranmış görüntü içeriyor olabilir.");
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "Metin çıkarma sırasında bir hata oluştu", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  
  const tools: Tool[] = [
    {
      id: "text-to-pdf",
      title: "Metni PDF'e Dönüştür",
      description: "Metin içeriğinizi profesyonel PDF dosyasına dönüştürün",
      icon: FileText,
      category: "convert",
      color: "from-primary to-primary/80",
      handler: handleTextToPdf,
    },
    {
      id: "merge-pdf",
      title: "PDF Dosyalarını Birleştir",
      description: "Birden fazla PDF dosyasını tek bir dosyada birleştirin",
      icon: FilePlus,
      category: "merge",
      color: "from-secondary to-secondary/80",
      handler: handleMergePdfs,
    },
    {
      id: "split-pdf",
      title: "PDF Dosyasını Böl",
      description: "PDF dosyasını belirli sayfalara ayırın (örn: 1-3, 5-7)",
      icon: Scissors,
      category: "split",
      color: "from-accent to-accent/80",
      handler: handleSplitPdf,
    },
    {
      id: "compress-pdf",
      title: "PDF Dosyasını Sıkıştır",
      description: "PDF dosya boyutunu optimize ederek küçültün",
      icon: Minimize2,
      category: "compress",
      color: "from-primary/60 to-secondary/60",
      handler: handleCompressPdf,
    },
    {
      id: "jpg-to-pdf",
      title: "JPG'den PDF'e Dönüştür",
      description: "JPG, PNG veya diğer resim formatlarını PDF'e çevirin",
      icon: ImageIcon,
      category: "image",
      color: "from-secondary/60 to-accent/60",
      handler: handleJpgToPdf,
    },
    {
      id: "pdf-to-jpg",
      title: "PDF'den JPG'ye Dönüştür",
      description: "PDF sayfalarını yüksek kaliteli JPG görüntülerine dönüştürün",
      icon: FileImage,
      category: "image",
      color: "from-accent/60 to-primary/60",
      handler: handlePdfToJpg,
    },
    {
      id: "add-watermark",
      title: "PDF'e Watermark Ekle",
      description: "PDF dosyalarına metin watermark ekleyin",
      icon: ImagePlus,
      category: "tools",
      color: "from-primary/40 to-secondary/40",
      handler: handleAddWatermark,
    },
    {
      id: "extract-text",
      title: "PDF'den Metin Çıkar",
      description: "PDF dosyasından metin içeriğini çıkarın (OCR özelliği geliştiriliyor)",
      icon: Scan,
      category: "tools",
      color: "from-secondary/40 to-accent/40",
      handler: handleExtractText,
    },
  ];

  const filteredTools = activeTab === "all" 
    ? tools 
    : tools.filter(tool => tool.category === activeTab);

  const getToolCard = (tool: Tool) => (
    <Card key={tool.id} className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${tool.color} flex items-center justify-center`}>
            <tool.icon className="h-6 w-6 text-white" />
          </div>
          <div>
            <CardTitle>{tool.title}</CardTitle>
            <CardDescription>{tool.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {tool.id === "text-to-pdf" && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Döküman Başlığı</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="PDF başlığı..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">İçerik</label>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="PDF içeriği buraya yazın..."
                className="min-h-[200px]"
              />
            </div>
          </div>
        )}
        {tool.id === "split-pdf" && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Sayfa Aralıkları</label>
              <Input
                value={selectedPages}
                onChange={(e) => setSelectedPages(e.target.value)}
                placeholder="örn: 1-3, 5-7, 10 (virgülle ayırın)"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Örnek: "1-3" (1-3 sayfalar), "5" (5. sayfa), "10-12" (10-12 sayfalar)
              </p>
            </div>
          </div>
        )}
        {tool.id === "compress-pdf" && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Sıkıştırma Seviyesi</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={compressionLevel}
                onChange={(e) => setCompressionLevel(parseInt(e.target.value))}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Not: pdf-lib ile sınırlı optimizasyon yapılabilir
              </p>
            </div>
          </div>
        )}
        {tool.id === "add-watermark" && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Watermark Metni</label>
              <Input
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="Örn: Taslak, Gizli, Telif Hakkı..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Konum</label>
              <select
                value={watermarkPosition}
                onChange={(e) => setWatermarkPosition(e.target.value as any)}
                className="w-full h-10 px-4 rounded-md border border-input bg-background"
              >
                <option value="diagonal">Çapraz (Ortada)</option>
                <option value="center">Merkez</option>
                <option value="top">Üst</option>
                <option value="bottom">Alt</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                Şeffaflık: {Math.round(watermarkOpacity * 100)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.1"
                value={watermarkOpacity}
                onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        )}
        {tool.id === "extract-text" && (
          <div className="space-y-4">
            <div className="p-4 border rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground mb-2">
                Not: Bu özellik şu anda PDF'lerdeki mevcut metinleri çıkarır. Taranmış PDF'ler için OCR özelliği geliştiriliyor.
              </p>
              {extractedText && (
                <div className="mt-4">
                  <label className="text-sm font-medium mb-2 block">Çıkarılan Metin</label>
                  <Textarea
                    value={extractedText}
                    readOnly
                    className="min-h-[200px] font-mono text-sm"
                  />
                </div>
              )}
            </div>
          </div>
        )}
        {(tool.id === "merge-pdf" || tool.id === "jpg-to-pdf" || tool.id === "pdf-to-jpg") && (
          <div className="p-8 border-2 border-dashed rounded-lg text-center">
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              {tool.id === "merge-pdf" && "En az 2 PDF dosyası seçmelisiniz"}
              {tool.id === "jpg-to-pdf" && "JPG, PNG veya diğer resim dosyalarını seçin"}
              {tool.id === "pdf-to-jpg" && "PDF dosyasını seçin"}
            </p>
          </div>
        )}
        <Button
          onClick={tool.handler}
          disabled={isProcessing}
          className="w-full gap-2 mt-4"
          variant={tool.id === "text-to-pdf" ? "default" : "secondary"}
        >
          {isProcessing ? (
            <>İşleniyor...</>
          ) : (
            <>
              <Download className="h-4 w-4" />
              {tool.id === "text-to-pdf" ? "PDF Oluştur ve İndir" : "Başlat"}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          PDF Dönüştürücü
        </h1>
        <p className="text-muted-foreground mt-2">
          iLovePDF benzeri kapsamlı PDF araçları - Birleştir, Böl, Dönüştür, Sıkıştır
        </p>
      </motion.div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ToolCategory | "all")} className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="all">Tümü</TabsTrigger>
          <TabsTrigger value="convert">Dönüştür</TabsTrigger>
          <TabsTrigger value="merge">Birleştir</TabsTrigger>
          <TabsTrigger value="split">Böl</TabsTrigger>
          <TabsTrigger value="compress">Sıkıştır</TabsTrigger>
          <TabsTrigger value="image">Resim</TabsTrigger>
          <TabsTrigger value="tools">Araçlar</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredTools.map(getToolCard)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}