import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Trash2, Edit2, Save, X, Mail, Eye, Copy, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toaster";
import { formatDate } from "@/lib/utils";

interface EmailTemplate {
  id: string;
  title: string;
  subject: string;
  body: string;
  category?: string;
  variables?: string[];
  createdAt: Date;
  updatedAt: Date;
}



const VARIABLE_PATTERNS = [
  { name: "İsim", pattern: "{{name}}", description: "Alıcının adı" },
  { name: "Tarih", pattern: "{{date}}", description: "Bugünün tarihi" },
  { name: "Firma", pattern: "{{company}}", description: "Firma adı" },
  { name: "Email", pattern: "{{email}}", description: "E-posta adresi" },
  { name: "Telefon", pattern: "{{phone}}", description: "Telefon numarası" },
];

export default function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    body: "",
    category: "",
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await window.electronAPI.emailTemplates.getAll();
      setTemplates(data as EmailTemplate[]);
    } catch (error) {
      console.error("Failed to load templates:", error);
      toast({
        title: "Hata",
        description: "Şablonlar yüklenirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  const filteredTemplates = templates.filter(
    (template) =>
      template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (template.category && template.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCreate = () => {
    setEditingTemplate(null);
    setFormData({ title: "", subject: "", body: "", category: "" });
    setIsDialogOpen(true);
  };

  const handleEdit = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setFormData({
      title: template.title,
      subject: template.subject,
      body: template.body,
      category: template.category || "",
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.subject.trim()) {
      toast({
        title: "Uyarı",
        description: "Başlık ve konu gereklidir",
        variant: "destructive",
      });
      return;
    }

    const variables = extractVariables(formData.body + formData.subject);
    const variablesJson = JSON.stringify(variables);

    try {
      if (editingTemplate) {
        await window.electronAPI.emailTemplates.update(editingTemplate.id, {
          title: formData.title,
          subject: formData.subject,
          body: formData.body,
          category: formData.category || undefined,
          variables: variablesJson,
        });
        toast({ title: "Başarılı", description: "Şablon güncellendi" });
      } else {
        await window.electronAPI.emailTemplates.create({
          title: formData.title,
          subject: formData.subject,
          body: formData.body,
          category: formData.category || undefined,
          variables: variablesJson,
        });
        toast({ title: "Başarılı", description: "Şablon oluşturuldu" });
      }
      setIsDialogOpen(false);
      loadTemplates();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Şablon kaydedilirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);

  const handleDeleteClick = (id: string) => {
    setTemplateToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!templateToDelete) return;
    
      try {
      await window.electronAPI.emailTemplates.delete(templateToDelete);
        toast({ title: "Başarılı", description: "Şablon silindi" });
        loadTemplates();
      } catch (error) {
        toast({
          title: "Hata",
          description: "Şablon silinirken bir hata oluştu",
          variant: "destructive",
        });
    } finally {
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    }
  };

  const handleCopy = (template: EmailTemplate) => {
    const text = `Konu: ${template.subject}\n\n${template.body}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Kopyalandı", description: "Şablon panoya kopyalandı" });
  };

  const handleCreateExamplesClick = () => {
    setIsConfirmDialogOpen(true);
  };

  const handleCreateExamples = async () => {
    try {
      await window.electronAPI.emailTemplates.createExamples();
      toast({ 
        title: "Başarılı", 
        description: "5 adet örnek şablon başarıyla eklendi" 
      });
      loadTemplates();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Örnek şablonlar eklenirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  const extractVariables = (text: string): string[] => {
    const matches = text.match(/{{(\w+)}}/g);
    return matches ? [...new Set(matches.map((m) => m.replace(/[{}]/g, "")))] : [];
  };

  const getTemplateVariables = (template: EmailTemplate): string[] => {
    if (!template.variables) return [];
    try {
      const parsed = JSON.parse(String(template.variables));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
 };

  const handlePreview = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setIsPreviewOpen(true);
  };

  const insertVariable = (pattern: string) => {
    const textarea = document.getElementById("body-textarea") as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = formData.body;
      const newText = text.substring(0, start) + pattern + text.substring(end);
      setFormData({ ...formData, body: newText });
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + pattern.length, start + pattern.length);
      }, 0);
    }
  };

  const categories = Array.from(new Set(templates.map((t) => t.category).filter(Boolean))) as string[];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between flex-wrap gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Mail className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            E-posta Şablonları
          </h1>
          </div>
          <p className="text-muted-foreground">
            Profesyonel e-posta şablonları oluşturun, düzenleyin ve yönetin
          </p>
        </div>
        <div className="flex gap-2">
          {templates.length === 0 && (
            <Button onClick={handleCreateExamplesClick} variant="outline" className="gap-2">
              <Sparkles className="h-4 w-4" />
              Örnek Şablonlar Ekle
            </Button>
          )}
        <Button onClick={handleCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Yeni Şablon
        </Button>
      </div>
      </motion.div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Şablonlarda ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {categories.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={searchQuery === "" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Tümü
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={searchQuery === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSearchQuery(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredTemplates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50 bg-gradient-to-br from-card to-muted/20 group">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="line-clamp-2 flex-1 group-hover:text-primary transition-colors">
                      {template.title}
                    </CardTitle>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-primary/10 hover:text-primary"
                        onClick={() => handlePreview(template)}
                        title="Önizle"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-secondary/10 hover:text-secondary"
                        onClick={() => handleCopy(template)}
                        title="Kopyala"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-accent/10 hover:text-accent"
                        onClick={() => handleEdit(template)}
                        title="Düzenle"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleDeleteClick(template.id)}
                        title="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {template.category && (
                    <Badge 
                      variant="secondary" 
                      className="w-fit mt-2 bg-primary/10 text-primary border-primary/20"
                    >
                      {template.category}
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 bg-muted/50 rounded-lg border border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Konu:</p>
                    <p className="text-sm line-clamp-2 font-medium">
                      {template.subject}
                  </p>
                  </div>
                  {getTemplateVariables(template).length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">Değişkenler:</p>
                      <div className="flex flex-wrap gap-1">
                      {getTemplateVariables(template).map((v) => (
                          <Badge 
                            key={v} 
                            variant="outline" 
                            className="text-xs bg-background border-primary/20 text-primary"
                          >
                          {`{{${v}}}`}
                        </Badge>
                      ))}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    {formatDate(new Date(template.updatedAt))}
                  </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs gap-1"
                      onClick={() => handleCopy(template)}
                    >
                      <Copy className="h-3 w-3" />
                      Kopyala
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredTemplates.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="text-center py-16 bg-gradient-to-br from-card to-muted/20 border-2 border-dashed">
          <CardContent>
              <Mail className="h-20 w-20 mx-auto mb-6 text-muted-foreground opacity-50" />
              <h3 className="text-xl font-semibold mb-2">
              {searchQuery ? "Arama sonucu bulunamadı" : "Henüz şablon eklenmemiş"}
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {searchQuery 
                  ? "Farklı bir arama terimi deneyin veya yeni bir şablon oluşturun."
                  : "Hemen başlamak için örnek şablonlar ekleyebilir veya kendi şablonunuzu oluşturabilirsiniz."
                }
              </p>
              <div className="flex gap-3 justify-center flex-wrap">
                {!searchQuery && (
                  <Button onClick={handleCreateExamplesClick} variant="outline" className="gap-2">
                    <Sparkles className="h-4 w-4" />
                    Örnek Şablonlar Ekle
                  </Button>
                )}
                <Button onClick={handleCreate} className="gap-2">
                  <Plus className="h-4 w-4" />
                  {searchQuery ? "Yeni Şablon Oluştur" : "İlk Şablonu Oluştur"}
            </Button>
              </div>
          </CardContent>
        </Card>
        </motion.div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTemplate ? "Şablonu Düzenle" : "Yeni Şablon"}</DialogTitle>
            <DialogClose onClick={() => setIsDialogOpen(false)} />
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Başlık *</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Şablon başlığı..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Kategori (isteğe bağlı)</label>
              <Input
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Örn: İş, Kişisel, Pazarlama..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">E-posta Konusu *</label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Örn: Toplantı daveti..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                E-posta İçeriği
                <span className="text-xs text-muted-foreground ml-2">
                  (Değişkenler için: {VARIABLE_PATTERNS.map((v) => v.pattern).join(", ")})
                </span>
              </label>
              <div className="mb-2 flex flex-wrap gap-2">
                {VARIABLE_PATTERNS.map((variable) => (
                  <Button
                    key={variable.pattern}
                    variant="outline"
                    size="sm"
                    onClick={() => insertVariable(variable.pattern)}
                    title={variable.description}
                  >
                    {variable.pattern}
                  </Button>
                ))}
              </div>
              <Textarea
                id="body-textarea"
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="E-posta içeriğini buraya yazın..."
                className="min-h-[300px] font-mono text-sm"
              />
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">
                <strong>İpucu:</strong> Değişkenleri eklemek için yukarıdaki butonları kullanın veya
                manuel olarak {`{{değişkenAdı}}`} formatında yazın.
              </p>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                <X className="h-4 w-4 mr-2" />
                İptal
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Kaydet
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {selectedTemplate && (
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedTemplate.title}</DialogTitle>
              <DialogClose onClick={() => setIsPreviewOpen(false)} />
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Konu:</label>
                <p className="p-2 bg-muted rounded">{selectedTemplate.subject}</p>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">İçerik:</label>
                <div className="p-4 bg-muted rounded whitespace-pre-wrap font-mono text-sm">
                  {selectedTemplate.body || "İçerik yok"}
                </div>
              </div>
              {getTemplateVariables(selectedTemplate).length > 0 && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Kullanılan Değişkenler:</label>
                  <div className="flex flex-wrap gap-2">
                    {getTemplateVariables(selectedTemplate).map((v) => (
                      <Badge key={v} variant="outline">
                        {`{{${v}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog
        open={isConfirmDialogOpen}
        onOpenChange={setIsConfirmDialogOpen}
        title="Örnek Şablonlar Ekle"
        description="5 adet örnek şablon eklenecek. Devam etmek istiyor musunuz?"
        confirmText="Ekle"
        cancelText="İptal"
        onConfirm={handleCreateExamples}
      />

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Şablonu Sil"
        description="Bu şablonu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
        confirmText="Sil"
        cancelText="İptal"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </div>
  );
}

