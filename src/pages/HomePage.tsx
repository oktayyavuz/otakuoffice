import { motion } from "framer-motion";
import { FileText, FileCode, CheckSquare, Calculator, Mail, Sparkles, TrendingUp, Clock, Zap, ArrowRight, Github, Coffee } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { formatDate } from "@/lib/utils";

const features = [
  {
    icon: FileText,
    title: "Not Defteri",
    description: "Notlarınızı düzenleyin, kategorilere ayırın ve kolayca arayın.",
    link: "/notes",
    color: "from-primary to-primary/80",
    gradient: "bg-gradient-to-br from-primary/20 to-primary/5",
  },
  {
    icon: FileCode,
    title: "PDF Dönüştürücü",
    description: "Metinleri PDF'e dönüştürün, PDF dosyalarını birleştirin veya ayırın.",
    link: "/pdf",
    color: "from-secondary to-secondary/80",
    gradient: "bg-gradient-to-br from-secondary/20 to-secondary/5",
  },
  {
    icon: CheckSquare,
    title: "Yapılacaklar",
    description: "Görevlerinizi takip edin ve işlerinizi organize edin.",
    link: "/todos",
    color: "from-accent to-accent/80",
    gradient: "bg-gradient-to-br from-accent/20 to-accent/5",
  },
  {
    icon: Calculator,
    title: "Hesap Makinesi",
    description: "Hızlı hesaplamalar için gelişmiş hesap makinesi.",
    link: "/calculator",
    color: "from-primary/60 to-secondary/60",
    gradient: "bg-gradient-to-br from-primary/10 to-secondary/10",
  },
  {
    icon: Mail,
    title: "E-posta Şablonları",
    description: "Profesyonel e-posta şablonları oluşturun ve yönetin.",
    link: "/email-templates",
    color: "from-secondary/60 to-accent/60",
    gradient: "bg-gradient-to-br from-secondary/10 to-accent/10",
  },
];

interface Stats {
  totalNotes: number;
  totalTodos: number;
  completedTodos: number;
  totalTemplates: number;
}

export default function HomePage() {
  console.log('🏠 HomePage component rendering');
  console.log('📍 HomePage location:', window.location.href);
  console.log('📍 HomePage hash:', window.location.hash);
  const [stats, setStats] = useState<Stats>({
    totalNotes: 0,
    totalTodos: 0,
    completedTodos: 0,
    totalTemplates: 0,
  });
  const [recentNotes, setRecentNotes] = useState<any[]>([]);
  const [recentTodos, setRecentTodos] = useState<any[]>([]);

  useEffect(() => {
    console.log('🏠 HomePage useEffect running, loading data...');
    loadData();
  }, []);

  const loadData = async () => {
    try {
      console.log('📊 Loading data from database...');
      const [statsData, notesData, todosData] = await Promise.all([
        window.electronAPI.stats.get(),
        window.electronAPI.notes.getAll(),
        window.electronAPI.todos.getAll(),
      ]);

      console.log('✅ Data loaded:', { statsData, notesCount: notesData.length, todosCount: todosData.length });
      setStats(statsData);
      
      
      setRecentNotes(notesData.slice(0, 3));
      
      
      const sortedTodos = todosData
        .filter(t => !t.completed)
        .slice(0, 5);
      setRecentTodos(sortedTodos);
      console.log('✅ HomePage state updated');
    } catch (error) {
      console.error("❌ Failed to load data:", error);
    }
  };

  const completionRate = stats.totalTodos > 0 
    ? Math.round((stats.completedTodos / stats.totalTodos) * 100) 
    : 0;

  const statCards = [
    {
      title: "Toplam Not",
      value: stats.totalNotes,
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
      gradient: "from-primary/20 to-primary/5",
    },
    {
      title: "Görevler",
      value: stats.totalTodos,
      icon: CheckSquare,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
      gradient: "from-secondary/20 to-secondary/5",
    },
    {
      title: "Tamamlanma",
      value: `${completionRate}%`,
      icon: TrendingUp,
      color: "text-accent",
      bgColor: "bg-accent/10",
      gradient: "from-accent/20 to-accent/5",
    },
    {
      title: "E-posta Şablonları",
      value: stats.totalTemplates,
      icon: Mail,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      gradient: "from-purple-500/20 to-purple-500/5",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4"
      >
        <div className="flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10 text-primary animate-pulse" />
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Otaku Office
          </h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Modern, şık ve kullanışlı ofis araçları ile işlerinizi kolaylaştırın
        </p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className={`hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/50 bg-gradient-to-br ${stat.gradient}`}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</p>
                      <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                    <div className={`${stat.bgColor} p-3 rounded-lg`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notes */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <CardTitle>Son Notlar</CardTitle>
                </div>
                <Link to="/notes">
                  <Button variant="ghost" size="sm" className="gap-1">
                    Tümünü Gör <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentNotes.length > 0 ? (
                <div className="space-y-3">
                  {recentNotes.map((note) => (
                    <Link
                      key={note.id}
                      to="/notes"
                      className="block p-3 rounded-lg hover:bg-accent transition-colors border border-border"
                    >
                      <p className="font-medium line-clamp-1">{note.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {note.content || "İçerik yok"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDate(new Date(note.updatedAt))}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Henüz not yok</p>
                  <Link to="/notes">
                    <Button variant="outline" size="sm" className="mt-3">
                      İlk Notu Oluştur
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Todos */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-accent" />
                  <CardTitle>Öncelikli Görevler</CardTitle>
                </div>
                <Link to="/todos">
                  <Button variant="ghost" size="sm" className="gap-1">
                    Tümünü Gör <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentTodos.length > 0 ? (
                <div className="space-y-2">
                  {recentTodos.map((todo) => (
                    <Link
                      key={todo.id}
                      to="/todos"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors border border-border"
                    >
                      <div className={`flex-shrink-0 w-2 h-2 rounded-full ${
                        todo.priority === 'high' ? 'bg-red-500' :
                        todo.priority === 'medium' ? 'bg-yellow-500' :
                        'bg-blue-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium line-clamp-1 ${todo.completed ? 'line-through text-muted-foreground' : ''}`}>
                          {todo.title}
                        </p>
                        {todo.deadline && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Son tarih: {formatDate(new Date(todo.deadline))}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Henüz görev yok</p>
                  <Link to="/todos">
                    <Button variant="outline" size="sm" className="mt-3">
                      İlk Görevi Oluştur
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">Özellikler</h2>
          <p className="text-muted-foreground">Tüm araçlara hızlıca erişin</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.link}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
            >
                <Card className={`h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50 ${feature.gradient}`}>
                <CardHeader>
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}>
                      <Icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-2xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to={feature.link}>
                      <Button className="w-full group">
                      Kullanmaya Başla
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
      </motion.div>

      {/* Footer Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="space-y-4"
      >
        <Card className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-primary/20">
          <CardContent className="pt-6">
            <p className="text-muted-foreground mb-6">
              🎉 Özel easter egg'leri keşfetmek için Ayarlar sayfasına göz atın!
            </p>

            {/* Support Links */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6 border-t border-border/50">
              <button
                onClick={async () => {
                  await window.electronAPI.openExternal('https://buymeacoffee.com/oktaydev');
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-semibold hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                <Coffee className="h-5 w-5" />
                <span>Buy Me a Coffee</span>
              </button>

              <button
                onClick={async () => {
                  await window.electronAPI.openExternal('https://github.com/oktayyavuz');
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-border hover:border-primary bg-card hover:bg-primary/5 transition-all duration-300 font-semibold hover:scale-105"
              >
                <Github className="h-5 w-5" />
                <span>GitHub</span>
              </button>
            </div>

            <div className="mt-6 pt-4 border-t border-border/50">
              <p className="text-xs text-center text-muted-foreground">
                Yıl 2025 - Otaku Office v1.0.0<br />
                Made with ❤️ by <strong>oktayyavuz</strong>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}