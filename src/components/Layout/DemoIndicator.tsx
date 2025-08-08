import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { isUsingSupabase } from '../../lib/supabase';

export default function DemoIndicator() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const mock = !isUsingSupabase();
    if (typeof window !== 'undefined') {
      const forced = localStorage.getItem('force_mock_mode') === 'true';
      setShow(mock || forced);
    } else {
      setShow(mock);
    }
  }, []);

  if (!show) return null;
  
  return (
    <div className="fixed top-2 right-2 z-50">
      <div className="flex items-center space-x-2 bg-yellow-100 text-yellow-900 border border-yellow-300 rounded-lg px-3 py-2 shadow-sm">
        <ShieldAlert className="h-4 w-4" />
        <span className="text-xs font-medium">Modo DEMO (mock)</span>
      </div>
    </div>
  );
}
