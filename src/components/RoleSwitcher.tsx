import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUserStore, UserRole } from "@/store/user-store";
import { User, UserCheck, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function RoleSwitcher() {
  const { role, login, logout } = useUserStore();
  const { toast } = useToast();

  const handleRoleChange = (newRole: UserRole) => {
    login(newRole);
    toast({
      title: "Роль изменена",
      description: `Вы вошли как ${newRole === "admin" ? "администратор" : "пользователь"}`,
    });
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Вы вышли из системы",
      description: "Переключились на роль обычного пользователя",
    });
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        {role === "admin" ? (
          <UserCheck className="h-4 w-4 text-emerald-600" />
        ) : (
          <User className="h-4 w-4 text-slate-600" />
        )}
        <span className="text-sm font-medium">
          {role === "admin" ? "Администратор" : "Пользователь"}
        </span>
        <Badge variant={role === "admin" ? "default" : "secondary"}>
          {role === "admin" ? "Admin" : "User"}
        </Badge>
      </div>
      
      <div className="flex items-center gap-2">
        {role === "user" ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleRoleChange("admin")}
            className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
          >
            <Settings className="h-3 w-3 mr-1" />
            Войти как админ
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={handleLogout}
          >
            Выйти
          </Button>
        )}
      </div>
    </div>
  );
}