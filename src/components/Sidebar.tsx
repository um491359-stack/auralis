'use client';

import { useState, useEffect } from 'react';

export function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(isOpen);
  }, [isOpen]);

  if (!isOpen && !isVisible) return null;

  return (
    <div>
      <button onClick={onClose}>Close</button>
      <p>Sidebar content</p>
    </div>
  );
}