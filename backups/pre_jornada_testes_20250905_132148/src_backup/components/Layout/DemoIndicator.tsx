import React from 'react';
import { Database } from 'lucide-react';

export default function DemoIndicator() {
  return (
    <div className="fixed top-2 right-2 z-50">
      <div className="flex items-center space-x-2 bg-blue-100 text-blue-900 border border-blue-300 rounded-lg px-3 py-2 shadow-sm">
        <Database className="h-4 w-4" />
        <span className="text-xs font-medium">DEMO - VittaSystem Clinical Default</span>
      </div>
    </div>
  );
}
