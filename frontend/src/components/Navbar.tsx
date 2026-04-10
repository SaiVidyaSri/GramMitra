import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, Languages, Home } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();
  const { language, toggleLanguage, t } = useLanguage();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    
    if (token && user) {
      setIsLoggedIn(true);
      const userData = JSON.parse(user);
      setUserName(userData.name);
    } else {
      setIsLoggedIn(false);
      setUserName("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setUserName("");
    toast.success(t('logoutSuccess'));
    navigate("/");
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            {/* Custom GramMitra Logo */}
            <div className="relative h-10 w-10">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary via-primary to-secondary group-hover:shadow-lg transition-all duration-300"></div>
              <div className="relative h-full w-full rounded-xl flex items-center justify-center">
                <Home className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                GramMitra
              </span>
              <span className="text-[10px] text-muted-foreground -mt-1">
                {language === 'en' ? 'Digital Governance' : 'డిజిటల్ పాలన'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              {t('home')}
            </Link>
            <Link to="/dashboard" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              {t('dashboard')}
            </Link>
            <Link to="/grievances" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              {t('grievances')}
            </Link>
            <Link to="/contact" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              {t('contactUs')}
            </Link>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={toggleLanguage}
              className="flex items-center gap-1"
            >
              <Languages className="h-4 w-4" />
              {language === 'en' ? 'తెలుగు' : 'English'}
            </Button>
            {isLoggedIn ? (
              <div className="flex items-center gap-3 ml-4">
                <span className="text-sm font-medium text-foreground">{t('welcome')}, {userName}</span>
                <Button size="sm" variant="outline" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-1" />
                  {t('logout')}
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-4">
                <Link to="/login">
                  <Button size="sm">{t('signIn')}</Button>
                </Link>
                <Link to="/officer/login">
                  <Button size="sm" variant="outline">Officer Login</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-3 border-t border-border">
            <Link
              to="/"
              className="block py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('home')}
            </Link>
            <Link
              to="/dashboard"
              className="block py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('dashboard')}
            </Link>
            <Link
              to="/grievances"
              className="block py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('grievances')}
            </Link>
            <Link
              to="/contact"
              className="block py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('contactUs')}
            </Link>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={toggleLanguage}
              className="w-full flex items-center justify-center gap-2"
            >
              <Languages className="h-4 w-4" />
              {language === 'en' ? 'తెలుగు' : 'English'}
            </Button>
            {isLoggedIn ? (
              <>
                <div className="py-2 text-sm font-medium text-foreground">
                  {t('welcome')}, {userName}
                </div>
                <Button size="sm" className="w-full mt-2" variant="outline" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-1" />
                  {t('logout')}
                </Button>
              </>
            ) : (
              <div className="space-y-2 mt-2">
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <Button size="sm" className="w-full">{t('signIn')}</Button>
                </Link>
                <Link to="/officer/login" onClick={() => setIsOpen(false)}>
                  <Button size="sm" variant="outline" className="w-full">Officer Login</Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
