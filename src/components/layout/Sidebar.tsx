import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  FileText, 
  FileCode, 
  CheckSquare, 
  Calculator,
  Mail,
  Settings 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const menuItems = [
  { path: "/", icon: Home, label: "Ana Sayfa" },
  { path: "/notes", icon: FileText, label: "Notlar" },
  { path: "/pdf", icon: FileCode, label: "PDF Dönüştürücü" },
  { path: "/todos", icon: CheckSquare, label: "Yapılacaklar" },
  { path: "/calculator", icon: Calculator, label: "Hesap Makinesi" },
  { path: "/email-templates", icon: Mail, label: "E-posta Şablonları" },
  { path: "/settings", icon: Settings, label: "Ayarlar" },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 h-full bg-card border-r border-border flex flex-col">
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <motion.div
                animate={isActive ? { scale: 1.1 } : { scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                <Icon className="h-5 w-5" />
              </motion.div>
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground text-center">
          <p className="font-semibold text-foreground mb-1">Otaku Office v1.0</p>
          <p>Modern ofis çözümleri</p>
        </div>
      </div>
    </div>
  );
}


