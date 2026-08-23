import React from "react";
import { Home, BookOpen, Zap, Camera, Library, BarChart3, Volume2 } from "lucide-react";
import { ActiveView, LanguageType } from "../types";

interface NavbarProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  voiceLanguage: LanguageType;
  onVoiceLanguageToggle: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onViewChange,
  voiceLanguage,
  onVoiceLanguageToggle,
}) => {
  const tabs = [
    { id: "home" as ActiveView, label: "首頁", icon: Home },
    { id: "cards" as ActiveView, label: "溫習", icon: BookOpen },
    { id: "camera" as ActiveView, label: "影相", icon: Camera, center: true },
    { id: "list" as ActiveView, label: "清單", icon: Library },
    { id: "stats" as ActiveView, label: "進度", icon: BarChart3 },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-slate-100 px-2 pb-safe-bottom pt-2 shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
      <div className="max-w-md mx-auto grid grid-cols-5 gap-0.5 items-center text-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;

          if (tab.center) {
            return (
              <button
                key={tab.id}
                onClick={() => onViewChange(tab.id)}
                className="flex flex-col items-center justify-center -translate-y-5"
                aria-label={tab.label}
              >
                <div className={`p-3.5 rounded-2xl shadow-lg transition-transform duration-250 active:scale-95 ${
                  isActive
                    ? "bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white shadow-indigo-200"
                    : "bg-gradient-to-tr from-indigo-500 to-sky-400 text-white shadow-indigo-100"
                }`}>
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <span className={`text-[10px] font-bold mt-1 tracking-wide ${
                  isActive ? "text-indigo-600 font-extrabold" : "text-slate-500"
                }`}>
                  {tab.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => onViewChange(tab.id)}
              className="flex flex-col items-center justify-center py-1 transition-all"
            >
              <Icon className={`w-4.5 h-4.5 mb-1 transition-colors ${
                isActive ? "text-indigo-600 stroke-[2.5px]" : "text-slate-400 stroke-[2px]"
              }`} />
              <span className={`text-[10px] font-bold tracking-wide transition-colors ${
                isActive ? "text-indigo-600 font-extrabold" : "text-slate-500"
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
