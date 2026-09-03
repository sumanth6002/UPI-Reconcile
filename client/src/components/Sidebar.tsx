import React from 'react';
import {
  LayoutDashboard,
  History,
  UploadCloud,
  BarChart2,
  ArrowLeftRight
} from 'lucide-react';

export type NavTab = 'dashboard' | 'upload' | 'history' | 'reports';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  hasActiveResults: boolean;
  totalHistoryCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  isOpenMobile,
  onCloseMobile,
  hasActiveResults,
  totalHistoryCount
}) => {
  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: hasActiveResults ? 'Active' : undefined,
    },
    {
      id: 'upload' as NavTab,
      label: 'New Reconciliation',
      icon: UploadCloud,
    },
    {
      id: 'history' as NavTab,
      label: 'Reconciliation History',
      icon: History,
      badge: totalHistoryCount > 0 ? String(totalHistoryCount) : undefined,
    },
    {
      id: 'reports' as NavTab,
      label: 'Reports & Analytics',
      icon: BarChart2,
    },
  ];

  const handleSelect = (tab: NavTab) => {
    onTabChange(tab);
    onCloseMobile();
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-60 bg-[#111318] border-r border-[#2A2F38] flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand */}
          <div className="h-14 px-4 flex items-center gap-2.5 border-b border-[#2A2F38]">
            <div className="w-7 h-7 rounded bg-[#1E2229] border border-[#2A2F38] text-white flex items-center justify-center font-semibold text-xs">
              <ArrowLeftRight className="w-3.5 h-3.5 text-gray-300" />
            </div>
            <span className="font-semibold text-sm text-[#F3F4F6] tracking-tight">UPI Reconcile</span>
          </div>

          {/* Navigation Links */}
          <div className="px-2 py-3 space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1E2229] text-[#F3F4F6] border border-[#2A2F38]'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-[#181B21]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                        isActive
                          ? 'bg-[#2A2F38] text-white'
                          : 'bg-[#1E2229] text-gray-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Engine Status */}
        <div className="p-3 border-t border-[#2A2F38]">
          <div className="flex items-center justify-between text-[11px] text-gray-400 px-1">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Engine Ready</span>
            </span>
            <span className="font-mono text-gray-400">v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
};
