import { useState, useRef, useEffect } from 'react';

interface Position {
  x: number;
  y: number;
}

interface UseDraggableProps {
  initialPosition?: Position;
  bounds?: {
    left?: number;
    top?: number;
    right?: number;
    bottom?: number;
  };
}

export const useDraggable = ({ initialPosition, bounds }: UseDraggableProps = {}) => {
  const [position, setPosition] = useState<Position>(() => {
    // Load saved position from localStorage or use initialPosition
    const savedPosition = localStorage.getItem('chatButtonPosition');
    if (savedPosition) {
      try {
        const parsed = JSON.parse(savedPosition);
        // Ensure the position is within reasonable bounds
        return {
          x: Math.min(Math.max(parsed.x, 50), window.innerWidth - 50),
          y: Math.min(Math.max(parsed.y, 50), window.innerHeight - 50)
        };
      } catch (e) {
        console.warn('Failed to parse saved chat button position');
      }
    }
    return initialPosition || { x: window.innerWidth - 100, y: window.innerHeight - 100 };
  });
  const [isDragging, setIsDragging] = useState(false);
  const elementRef = useRef<HTMLElement>(null);
  const startPos = useRef<Position>({ x: 0, y: 0 });
  const delta = useRef<Position>({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left mouse button
    
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    delta.current = { x: position.x, y: position.y };
    
    e.preventDefault();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 1) return; // Prevent drag with multiple touches
    
    setIsDragging(true);
    const touch = e.touches[0];
    startPos.current = { x: touch.clientX, y: touch.clientY };
    delta.current = { x: position.x, y: position.y };
    
    e.preventDefault();
    e.stopPropagation();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - startPos.current.x;
    const deltaY = e.clientY - startPos.current.y;
    
    let newX = delta.current.x + deltaX;
    let newY = delta.current.y + deltaY;
    
    // Apply default bounds to keep element within window
    newX = Math.min(Math.max(newX, 30), window.innerWidth - 30);
    newY = Math.min(Math.max(newY, 30), window.innerHeight - 30);
    
    // Apply custom bounds if provided
    if (bounds) {
      if (bounds.left !== undefined) newX = Math.max(newX, bounds.left);
      if (bounds.right !== undefined) newX = Math.min(newX, bounds.right);
      if (bounds.top !== undefined) newY = Math.max(newY, bounds.top);
      if (bounds.bottom !== undefined) newY = Math.min(newY, bounds.bottom);
    }
    
    setPosition({ x: newX, y: newY });
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging || e.touches.length > 1) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - startPos.current.x;
    const deltaY = touch.clientY - startPos.current.y;
    
    let newX = delta.current.x + deltaX;
    let newY = delta.current.y + deltaY;
    
    // Apply default bounds to keep element within window
    newX = Math.min(Math.max(newX, 30), window.innerWidth - 30);
    newY = Math.min(Math.max(newY, 30), window.innerHeight - 30);
    
    // Apply custom bounds if provided
    if (bounds) {
      if (bounds.left !== undefined) newX = Math.max(newX, bounds.left);
      if (bounds.right !== undefined) newX = Math.min(newX, bounds.right);
      if (bounds.top !== undefined) newY = Math.max(newY, bounds.top);
      if (bounds.bottom !== undefined) newY = Math.min(newY, bounds.bottom);
    }
    
    setPosition({ x: newX, y: newY });
    
    // Improve performance by preventing default only when necessary
    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      e.preventDefault();
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    savePosition();
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    savePosition();
  };

  // Handle window resize to keep element within bounds
  const handleResize = () => {
    if (!elementRef.current) return;
    
    setPosition(prev => {
      const newX = Math.min(Math.max(prev.x, 50), window.innerWidth - 50);
      const newY = Math.min(Math.max(prev.y, 50), window.innerHeight - 50);
      return { x: newX, y: newY };
    });
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove as EventListener);
      document.addEventListener('touchend', handleTouchEnd as EventListener);
    }
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove as EventListener);
      document.removeEventListener('touchend', handleTouchEnd as EventListener);
    };
  }, [isDragging]);

  // Add resize listener
  useEffect(() => {
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Save position to localStorage
  const savePosition = () => {
    if (elementRef.current) {
      localStorage.setItem('chatButtonPosition', JSON.stringify(position));
    }
  };

  // Load position from localStorage
  const loadPosition = () => {
    const savedPosition = localStorage.getItem('chatButtonPosition');
    if (savedPosition) {
      try {
        const parsed = JSON.parse(savedPosition);
        setPosition(parsed);
      } catch (e) {
        console.warn('Failed to parse saved chat button position');
      }
    }
  };

  return {
    position,
    isDragging,
    elementRef,
    handleMouseDown,
    handleTouchStart,
    savePosition,
    loadPosition
  };
};