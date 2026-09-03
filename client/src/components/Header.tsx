import React from 'react';
import { Menu, RefreshCw } from 'lucide-react';
import { NavTab } from './Sidebar';

interface HeaderProps {
  onReset?: () => void;
  hasResults?: boolean;
  onOpenMobileMenu: () => void;
  activeTab: NavTab;
}

export const Header: React.FC<HeaderProps> = ({
  onReset,
  hasResults,
  onOpenMobileMenu,
  activeTab
}) => {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'history':
        return 'Reconciliation History';
      case 'reports':
        return 'Reports & Analytics';
      case 'upload':
        return 'New Reconciliation';
      default:
        return 'Reconciliation Dashboard';
    }
  };

  return (
    <header className="h-14 border-b border-[#2A2F38] bg-[#111318] sticky top-0 z-30 flex items-center px-4 sm:px-6 justify-between">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-1.5 rounded text-gray-400 hover:text-white hover:bg-[#1E2229] transition-colors"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-sm font-semibold text-[#F3F4F6]">{getTabTitle()}</h1>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {hasResults && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium text-gray-200 hover:text-white bg-[#1E2229] hover:bg-[#2A2F38] border border-[#2A2F38] transition-colors cursor-pointer"
            title="Start a new reconciliation"
          >
            <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
            <span>New Run</span>
          </button>
        )}
      </div>
    </header>
  );
};
