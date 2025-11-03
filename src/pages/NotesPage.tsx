import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Trash2, Edit2, Save, X, Tag, Download, FileText, FileCode, Hash } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toaster";
import { formatDate } from "@/lib/utils";
import ReactMarkdown from 'react-markdown';
import type { Note } from "@/types/electron";

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [formData, setFormData] = useState({ title: "", content: "", category: "", tags: "" });

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await window.electronAPI.notes.getAll();
      setNotes(data);
    } catch (error) {
      toast({ title: "Hata", description: "Notlar yüklenirken bir hata oluştu", variant: "destructive" });
    }
  };

  const getAllTags = (): string[] => {
    const tagSet = new Set<string>();
    notes.forEach(note => {
      if (note.tags) {
        note.tags.split(',').forEach(tag => {
          const trimmed = tag.trim();
          if (trimmed) tagSet.add(trimmed);
        });
      }
    });
    return Array.from(tagSet).sort();
  };

  const filteredNotes = notes.filter((note) => {
    const matchesSearch = 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (note.category && note.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (note.tags && note.tags.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag = !selectedTag || (note.tags && note.tags.split(',').some(t => t.trim().toLowerCase() === selectedTag.toLowerCase()));

    return matchesSearch && matchesTag;
  });

  const handleCreate = () => {
    setEditingNote(null);
    setFormData({ title: "", content: "", category: "", tags: "" });
    setViewMode('edit');
    setIsDialogOpen(true);
  };

  const handleEdit = (note: Note) => {
    setEditingNote(note);
    setFormData({ 
      title: note.title, 
      content: note.content, 
      category: note.category || "",
      tags: note.tags || ""
    });
    setViewMode('edit');
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast({ title: "Uyarı", description: "Başlık gereklidir", variant: "destructive" });
      return;
    }

    try {
      if (editingNote) {
        await window.electronAPI.notes.update(editingNote.id, formData);
        toast({ title: "Başarılı", description: "Not güncellendi" });
      } else {
        await window.electronAPI.notes.create(formData);
        toast({ title: "Başarılı", description: "Not oluşturuldu" });
      }
      setIsDialogOpen(false);
      loadNotes();
    } catch (error) {
      toast({ title: "Hata", description: "Not kaydedilirken bir hata oluştu", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bu notu silmek istediğinizden emin misiniz?")) {
      try {
        await window.electronAPI.notes.delete(id);
        toast({ title: "Başarılı", description: "Not silindi" });
        loadNotes();
      } catch (error) {
        toast({ title: "Hata", description: "Not silinirken bir hata oluştu", variant: "destructive" });
      }
    }
  };

  const handleExport = async (note: Note, format: 'txt' | 'md' | 'json') => {
    try {
      let content = '';
      let filename = note.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      let extension = '';

      if (format === 'txt') {
        content = `${note.title}\n\n${note.content}`;
        extension = 'txt';
      } else if (format === 'md') {
        content = `# ${note.title}\n\n${note.content}`;
        if (note.category) content += `\n\n**Kategori:** ${note.category}`;
        if (note.tags) content += `\n\n**Etiketler:** ${note.tags}`;
        extension = 'md';
      } else if (format === 'json') {
        content = JSON.stringify({
          title: note.title,
          content: note.content,
          category: note.category,
          tags: note.tags,
          createdAt: note.createdAt,
          updatedAt: note.updatedAt,
        }, null, 2);
        extension = 'json';
      }

      const result = await window.electronAPI.showSaveDialog({
        title: "Notu Kaydet",
        defaultPath: `${filename}.${extension}`,
        filters: [
          { name: format === 'md' ? 'Markdown' : format === 'json' ? 'JSON' : 'Metin Dosyası', extensions: [extension] },
          { name: "Tüm Dosyalar", extensions: ["*"] }
        ],
      });

      if (!result.canceled && result.filePath) {
        const fs = await import("fs/promises");
        await fs.writeFile(result.filePath, content, 'utf-8');
        toast({ title: "Başarılı", description: "Not başarıyla dışa aktarıldı" });
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "Not dışa aktarılırken bir hata oluştu", variant: "destructive" });
    }
  };

  const handleExportAll = async (format: 'txt' | 'md' | 'json') => {
    try {
      let content = '';
      let extension = '';

      if (format === 'txt') {
        content = notes.map(note => `=== ${note.title} ===\n\n${note.content}\n\n`).join('\n---\n\n');
        extension = 'txt';
      } else if (format === 'md') {
        content = notes.map(note => {
          let md = `# ${note.title}\n\n${note.content}`;
          if (note.category) md += `\n\n**Kategori:** ${note.category}`;
          if (note.tags) md += `\n\n**Etiketler:** ${note.tags}`;
          return md;
        }).join('\n\n---\n\n');
        extension = 'md';
      } else if (format === 'json') {
        content = JSON.stringify(notes, null, 2);
        extension = 'json';
      }

      const result = await window.electronAPI.showSaveDialog({
        title: "Tüm Notları Kaydet",
        defaultPath: `notlar_${new Date().toISOString().split('T')[0]}.${extension}`,
        filters: [
          { name: format === 'md' ? 'Markdown' : format === 'json' ? 'JSON' : 'Metin Dosyası', extensions: [extension] },
          { name: "Tüm Dosyalar", extensions: ["*"] }
        ],
      });

      if (!result.canceled && result.filePath) {
        const fs = await import("fs/promises");
        await fs.writeFile(result.filePath, content, 'utf-8');
        toast({ title: "Başarılı", description: `${notes.length} not başarıyla dışa aktarıldı` });
      }
    } catch (error) {
      console.error(error);
      toast({ title: "Hata", description: "Notlar dışa aktarılırken bir hata oluştu", variant: "destructive" });
    }
  };

  const categories = Array.from(new Set(notes.map((n) => n.category).filter(Boolean))) as string[];
  const tags = getAllTags();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Not Defteri
          </h1>
          <p className="text-muted-foreground mt-2">
            Notlarınızı organize edin, markdown ile yazın ve dışa aktarın
          </p>
        </div>
        <div className="flex gap-2">
          {notes.length > 0 && (
            <Button variant="outline" onClick={() => handleExportAll('md')} className="gap-2">
              <Download className="h-4 w-4" />
              Tümünü Dışa Aktar
            </Button>
          )}
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Yeni Not
          </Button>
        </div>
      </div>

      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Notlarda ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {categories.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={!selectedTag && searchQuery === "" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setSelectedTag(null);
                setSearchQuery("");
              }}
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

      {tags.length > 0 && (
        <div className="flex gap-2 flex-wrap items-center">
          <Hash className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground mr-2">Etiketler:</span>
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant={selectedTag === tag ? "default" : "secondary"}
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filteredNotes.map((note, index) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
            >
              <Card
                className="h-full cursor-pointer hover:shadow-lg transition-all duration-200"
                onClick={() => setSelectedNote(note)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="line-clamp-2">{note.title}</CardTitle>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(note);
                        }}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(note.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap mt-2">
                    {note.category && (
                      <Badge variant="secondary" className="w-fit">
                        <Tag className="h-3 w-3 mr-1" />
                        {note.category}
                      </Badge>
                    )}
                    {note.tags && note.tags.split(',').map((tag, idx) => {
                      const trimmed = tag.trim();
                      return trimmed ? (
                        <Badge key={idx} variant="outline" className="w-fit">
                          <Hash className="h-3 w-3 mr-1" />
                          {trimmed}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground line-clamp-3 mb-2 prose prose-sm max-w-none">
                    <ReactMarkdown>{note.content || "İçerik yok"}</ReactMarkdown>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(new Date(note.updatedAt))}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredNotes.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground">
              {searchQuery || selectedTag ? "Arama sonucu bulunamadı" : "Henüz not eklenmemiş"}
            </p>
          </CardContent>
        </Card>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingNote ? "Notu Düzenle" : "Yeni Not"}</DialogTitle>
            <DialogClose onClick={() => setIsDialogOpen(false)} />
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            <div>
              <label className="text-sm font-medium mb-2 block">Başlık</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Not başlığı..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Kategori (isteğe bağlı)</label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="Kategori adı..."
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Etiketler (virgülle ayırın)</label>
                <Input
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="etiket1, etiket2, etiket3..."
                />
              </div>
            </div>
            <div>
              <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'edit' | 'preview')}>
                <TabsList>
                  <TabsTrigger value="edit">Düzenle</TabsTrigger>
                  <TabsTrigger value="preview">Önizleme</TabsTrigger>
                </TabsList>
                <TabsContent value="edit" className="mt-4">
                  <label className="text-sm font-medium mb-2 block">İçerik (Markdown desteklenir)</label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Not içeriği... Markdown kullanabilirsiniz: **kalın**, *italik*, # başlık, vb."
                    className="min-h-[400px] font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Markdown örnekleri: **kalın**, *italik*, `kod`, # Başlık, - liste, [link](url)
                  </p>
                </TabsContent>
                <TabsContent value="preview" className="mt-4">
                  <div className="min-h-[400px] p-4 border rounded-lg bg-card">
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown>{formData.content || "*İçerik yok*"}</ReactMarkdown>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
            <div className="flex gap-2 justify-end pt-4 border-t">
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

      {selectedNote && (
        <Dialog open={!!selectedNote} onOpenChange={() => setSelectedNote(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-start justify-between">
                <DialogTitle>{selectedNote.title}</DialogTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExport(selectedNote, 'md')}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    MD
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExport(selectedNote, 'txt')}
                    className="gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    TXT
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExport(selectedNote, 'json')}
                    className="gap-2"
                  >
                    <FileCode className="h-4 w-4" />
                    JSON
                  </Button>
                </div>
              </div>
              <DialogClose onClick={() => setSelectedNote(null)} />
            </DialogHeader>
            <div className="flex gap-2 flex-wrap mb-4">
              {selectedNote.category && (
                <Badge variant="secondary" className="w-fit">
                  <Tag className="h-3 w-3 mr-1" />
                  {selectedNote.category}
                </Badge>
              )}
              {selectedNote.tags && selectedNote.tags.split(',').map((tag, idx) => {
                const trimmed = tag.trim();
                return trimmed ? (
                  <Badge key={idx} variant="outline" className="w-fit">
                    <Hash className="h-3 w-3 mr-1" />
                    {trimmed}
                  </Badge>
                ) : null;
              })}
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{selectedNote.content || "*İçerik yok*"}</ReactMarkdown>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Güncellenme: {formatDate(new Date(selectedNote.updatedAt))}
            </p>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}