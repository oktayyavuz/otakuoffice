import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, CheckCircle2, Circle, Edit2, Flag, Calendar, Bell, X, Save } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toaster";
import { formatDateShort } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Todo } from "@/types/electron";

type Priority = 'low' | 'medium' | 'high';

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    priority: 'medium' as Priority,
    deadline: "",
    reminder: "",
  });

  useEffect(() => {
    loadTodos();
    
    const interval = setInterval(checkReminders, 60000);
    checkReminders(); 
    return () => clearInterval(interval);
  }, []);

  const loadTodos = async () => {
    try {
      const data = await window.electronAPI.todos.getAll();
      setTodos(data);
    } catch (error) {
      toast({ title: "Hata", description: "Yapılacaklar yüklenirken bir hata oluştu", variant: "destructive" });
    }
  };

  const checkReminders = () => {
    const now = new Date();
    todos.forEach(todo => {
      if (todo.reminder && !todo.completed) {
        const reminderDate = new Date(todo.reminder);
        const diff = reminderDate.getTime() - now.getTime();
        
        if (diff >= 0 && diff <= 60000) {
          toast({
            title: "🔔 Hatırlatıcı",
            description: `"${todo.title}" görevi için hatırlatıcı zamanı geldi!`,
          });
        }
      }
    });
  };

  const handleAdd = async () => {
    if (!newTodo.trim()) {
      toast({ title: "Uyarı", description: "Lütfen bir görev girin", variant: "destructive" });
      return;
    }

    try {
      await window.electronAPI.todos.create({ title: newTodo, priority: 'medium' });
      setNewTodo("");
      toast({ title: "Başarılı", description: "Görev eklendi" });
      loadTodos();
    } catch (error) {
      toast({ title: "Hata", description: "Görev eklenirken bir hata oluştu", variant: "destructive" });
    }
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setFormData({
      title: todo.title,
      priority: (todo.priority || 'medium') as Priority,
      deadline: todo.deadline ? new Date(todo.deadline).toISOString().slice(0, 16) : "",
      reminder: todo.reminder ? new Date(todo.reminder).toISOString().slice(0, 16) : "",
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast({ title: "Uyarı", description: "Görev başlığı gereklidir", variant: "destructive" });
      return;
    }

    try {
      const updateData: any = {
        title: formData.title,
        priority: formData.priority,
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
        reminder: formData.reminder ? new Date(formData.reminder).toISOString() : null,
      };

      if (editingTodo) {
        await window.electronAPI.todos.update(editingTodo.id, updateData);
        toast({ title: "Başarılı", description: "Görev güncellendi" });
      } else {
        await window.electronAPI.todos.create(updateData);
        toast({ title: "Başarılı", description: "Görev eklendi" });
      }
      setIsDialogOpen(false);
      setEditingTodo(null);
      loadTodos();
    } catch (error) {
      toast({ title: "Hata", description: "Görev kaydedilirken bir hata oluştu", variant: "destructive" });
    }
  };

  const handleToggle = async (todo: Todo) => {
    try {
      await window.electronAPI.todos.update(todo.id, { completed: !todo.completed });
      loadTodos();
    } catch (error) {
      toast({ title: "Hata", description: "Görev güncellenirken bir hata oluştu", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bu görevi silmek istediğinizden emin misiniz?")) {
      try {
        await window.electronAPI.todos.delete(id);
        toast({ title: "Başarılı", description: "Görev silindi" });
        loadTodos();
      } catch (error) {
        toast({ title: "Hata", description: "Görev silinirken bir hata oluştu", variant: "destructive" });
      }
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'bg-destructive text-destructive-foreground';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-blue-500 text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getPriorityLabel = (priority?: string) => {
    switch (priority) {
      case 'high': return 'Yüksek';
      case 'medium': return 'Orta';
      case 'low': return 'Düşük';
      default: return 'Orta';
    }
  };

  const isOverdue = (deadline?: Date | null) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date();
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;
  const activeTodos = todos.filter((t) => !t.completed);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Yapılacaklar Listesi
        </h1>
        <p className="text-muted-foreground mt-2">
          Görevlerinizi takip edin, öncelik verin ve hatırlatıcılar ayarlayın
        </p>
      </motion.div>

      <Card className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Input
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAdd()}
              placeholder="Yeni görev ekle..."
              className="flex-1"
            />
            <Button onClick={handleAdd} className="gap-2">
              <Plus className="h-4 w-4" />
              Ekle
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setEditingTodo(null);
                setFormData({ title: "", priority: 'medium', deadline: "", reminder: "" });
                setIsDialogOpen(true);
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Detaylı Ekle
            </Button>
          </div>
        </CardContent>
      </Card>

      {totalCount > 0 && (
        <div className="flex items-center justify-between text-sm">
          <div className="text-muted-foreground">
            {completedCount} / {totalCount} tamamlandı
          </div>
          <div className="text-muted-foreground">
            {activeTodos.length} aktif görev
          </div>
        </div>
      )}

      <div className="space-y-2">
        <AnimatePresence>
          {todos.map((todo, index) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
            >
              <Card className={`hover:shadow-md transition-all duration-200 ${
                todo.completed ? "opacity-60" : ""
              } ${isOverdue(todo.deadline) && !todo.completed ? "border-destructive" : ""}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggle(todo)}
                      className="flex-shrink-0 mt-1"
                    >
                      {todo.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </Button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`${
                          todo.completed
                            ? "line-through text-muted-foreground"
                            : "text-foreground font-medium"
                        }`}
                      >
                        {todo.title}
                      </p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {todo.priority && (
                          <Badge className={`${getPriorityColor(todo.priority)} text-xs`}>
                            <Flag className="h-3 w-3 mr-1" />
                            {getPriorityLabel(todo.priority)}
                          </Badge>
                        )}
                        {todo.deadline && (
                          <Badge 
                            variant={isOverdue(todo.deadline) && !todo.completed ? "destructive" : "secondary"}
                            className="text-xs"
                          >
                            <Calendar className="h-3 w-3 mr-1" />
                            {formatDateShort(new Date(todo.deadline))}
                            {isOverdue(todo.deadline) && !todo.completed && " (Süresi doldu!)"}
                          </Badge>
                        )}
                        {todo.reminder && (
                          <Badge variant="outline" className="text-xs">
                            <Bell className="h-3 w-3 mr-1" />
                            {formatDateShort(new Date(todo.reminder))}
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {formatDateShort(new Date(todo.createdAt))}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(todo)}
                        className="h-8 w-8"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(todo.id)}
                        className="text-destructive hover:text-destructive h-8 w-8"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {todos.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Henüz görev eklenmemiş</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingTodo ? "Görevi Düzenle" : "Yeni Görev Ekle"}</DialogTitle>
            <DialogClose onClick={() => setIsDialogOpen(false)} />
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Görev Başlığı *</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Görev başlığı..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Öncelik</label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value as Priority })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4 text-blue-500" />
                      <span>Düşük</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="medium">
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4 text-yellow-500" />
                      <span>Orta</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="high">
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4 text-destructive" />
                      <span>Yüksek</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Son Tarih (Deadline)</label>
              <Input
                type="datetime-local"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Hatırlatıcı</label>
              <Input
                type="datetime-local"
                value={formData.reminder}
                onChange={(e) => setFormData({ ...formData, reminder: e.target.value })}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Belirlediğiniz zamanda bildirim alacaksınız
              </p>
            </div>
            <div className="flex gap-2 justify-end pt-2">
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
    </div>
  );
}