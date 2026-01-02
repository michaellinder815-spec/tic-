import React, { useRef, useState, useEffect } from 'react';

type Tool = 'pen' | 'marker' | 'neon' | 'spray' | 'eraser' | 'rect' | 'circle' | 'triangle' | 'line' | 'text';

interface Point {
    x: number;
    y: number;
}

export const DrawingCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [tool, setTool] = useState<Tool>('pen');
  
  // States for shapes and text
  const [startPos, setStartPos] = useState<Point | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  
  // Text Input State
  const [textInput, setTextInput] = useState<{visible: boolean, x: number, y: number, value: string} | null>(null);

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', 
    '#800080', '#A52A2A', '#808080'
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set high resolution
    const resizeCanvas = () => {
        const parent = canvas.parentElement;
        if (parent) {
            canvas.width = parent.clientWidth;
            canvas.height = 400; // Fixed height
            
            // Fill white immediately after resize
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    // If text input is open, we commit it first (handled by onBlur usually, but safety check)
    if (textInput) {
        return;
    }

    const { x, y } = getCoordinates(e);

    if (tool === 'text') {
        setTextInput({ visible: true, x, y, value: '' });
        return;
    }

    setIsDrawing(true);
    setStartPos({ x, y });
    
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;

    // Save snapshot for shapes preview
    snapshotRef.current = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);

    ctx.beginPath();
    ctx.moveTo(x, y);
    
    setupContext(ctx);
    
    // For dot drawing on single click
    if (tool === 'spray') {
        drawSpray(ctx, x, y);
    } else if (tool !== 'rect' && tool !== 'circle' && tool !== 'triangle' && tool !== 'line') {
        ctx.lineTo(x, y); // Initial dot for pens
        ctx.stroke();
    }
  };

  const setupContext = (ctx: CanvasRenderingContext2D) => {
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (tool === 'eraser') {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = brushSize * 2;
        ctx.globalAlpha = 1.0;
      } else if (tool === 'marker') {
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize * 3;
        ctx.globalAlpha = 0.5; 
      } else if (tool === 'neon') {
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = brushSize * 1.5;
        ctx.globalAlpha = 0.8;
      } else if (tool === 'pen') {
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize;
        ctx.globalAlpha = 1.0;
      } else if (tool === 'spray') {
        ctx.fillStyle = color;
        ctx.globalAlpha = 1.0;
      } else {
        // Shapes
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize;
        ctx.globalAlpha = 1.0;
      }
  };

  const drawSpray = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      const radius = brushSize * 4;
      const density = brushSize * 2;
      
      for (let i = 0; i < density; i++) {
          const offsetX = (Math.random() - 0.5) * radius * 2;
          const offsetY = (Math.random() - 0.5) * radius * 2;
          // Circle spray pattern
          if (offsetX*offsetX + offsetY*offsetY <= radius*radius) {
              ctx.fillRect(x + offsetX, y + offsetY, 1, 1);
          }
      }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    
    e.preventDefault(); // Prevent scrolling on touch

    if (tool === 'rect' || tool === 'circle' || tool === 'triangle' || tool === 'line') {
        // Restore snapshot to clear previous preview frame
        if (snapshotRef.current) {
            ctx.putImageData(snapshotRef.current, 0, 0);
        }
        drawShape(ctx, startPos!, { x, y });
    } else if (tool === 'spray') {
        drawSpray(ctx, x, y);
    } else {
        // Freehand
        ctx.lineTo(x, y);
        ctx.stroke();
    }
  };

  const drawShape = (ctx: CanvasRenderingContext2D, start: Point, end: Point) => {
      ctx.beginPath();
      setupContext(ctx); // Re-apply styles
      
      if (tool === 'rect') {
          ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
      } else if (tool === 'circle') {
          const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
          ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
          ctx.stroke();
      } else if (tool === 'triangle') {
          ctx.moveTo(start.x + (end.x - start.x) / 2, start.y); // Top Center
          ctx.lineTo(start.x, end.y); // Bottom Left
          ctx.lineTo(end.x, end.y); // Bottom Right
          ctx.closePath();
          ctx.stroke();
      } else if (tool === 'line') {
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.stroke();
      }
  };

  const stopDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    
    // Final draw for shapes
    if ((tool === 'rect' || tool === 'circle' || tool === 'triangle' || tool === 'line') && startPos) {
        const { x, y } = getCoordinates(e);
        const ctx = canvasRef.current?.getContext('2d');
        if (ctx) {
            drawShape(ctx, startPos, { x, y });
        }
    }

    setIsDrawing(false);
    setStartPos(null);
    snapshotRef.current = null;
    
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.closePath();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (canvas && ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    setTextInput(null);
  };

  const handleTextCommit = () => {
      if (textInput && textInput.value.trim() !== '') {
          const ctx = canvasRef.current?.getContext('2d');
          if (ctx) {
              const fontSize = brushSize * 3 + 12;
              ctx.font = `bold ${fontSize}px sans-serif`;
              ctx.fillStyle = color;
              ctx.globalAlpha = 1.0;
              ctx.shadowBlur = 0;
              
              // Multi-line support
              const lines = textInput.value.split('\n');
              const lineHeight = fontSize * 1.2;
              
              lines.forEach((line, i) => {
                   // Adjust y to match the visual input box padding (~4px) + baseline correction
                   ctx.fillText(line, textInput.x + 4, textInput.y + fontSize + (i * lineHeight)); 
              });
          }
      }
      setTextInput(null);
  };

  return (
    <div className="w-full bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 mt-8" ref={containerRef}>
      {/* Toolbar */}
      <div className="bg-slate-100 p-3 border-b border-slate-200 flex flex-wrap gap-4 items-center justify-between">
        
        {/* Tools Group 1: Pens */}
        <div className="flex gap-2 p-1 bg-white rounded-xl border border-slate-200 shadow-sm">
            {[
                { id: 'pen', icon: '✏️', label: 'Stift' },
                { id: 'marker', icon: '🖍️', label: 'Marker' },
                { id: 'neon', icon: '✨', label: 'Neon' },
                { id: 'spray', icon: '🌫️', label: 'Spray' },
            ].map(t => (
                <button 
                    key={t.id}
                    onClick={() => setTool(t.id as Tool)}
                    className={`p-2 rounded-lg transition-all ${tool === t.id ? 'bg-cyan-500 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                    title={t.label}
                >
                    {t.icon}
                </button>
            ))}
        </div>

        {/* Tools Group 2: Shapes & Text */}
        <div className="flex gap-2 p-1 bg-white rounded-xl border border-slate-200 shadow-sm">
             {[
                { id: 'rect', icon: '⬜', label: 'Rechteck' },
                { id: 'circle', icon: '⭕', label: 'Kreis' },
                { id: 'triangle', icon: '🔺', label: 'Dreieck' },
                { id: 'line', icon: '📏', label: 'Linie' },
                { id: 'text', icon: '📝', label: 'Text' },
            ].map(t => (
                <button 
                    key={t.id}
                    onClick={() => setTool(t.id as Tool)}
                    className={`p-2 rounded-lg transition-all ${tool === t.id ? 'bg-fuchsia-500 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                    title={t.label}
                >
                    {t.icon}
                </button>
            ))}
        </div>

        {/* Tools Group 3: Eraser, Size & Clear */}
        <div className="flex gap-4 items-center">
            <button 
                onClick={() => setTool('eraser')}
                className={`p-2 rounded-lg transition-all ${tool === 'eraser' ? 'bg-slate-500 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                title="Radiergummi"
            >
                🧼
            </button>

            {/* Size Slider */}
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-400 font-bold">GRÖSSE</span>
                <input 
                    type="range" 
                    min="1" 
                    max="30" 
                    value={brushSize} 
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    className="w-24 accent-slate-800 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                />
            </div>

            <div className="w-px h-8 bg-slate-300 mx-1"></div>

             <button
                onClick={clearCanvas}
                className="p-2 rounded-lg bg-rose-100 text-rose-500 hover:bg-rose-200 hover:text-rose-600 transition-all font-bold text-xs shadow-sm hover:shadow"
                title="Alles löschen"
             >
                LEEREN
             </button>
        </div>

      </div>

      {/* Palette */}
      <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex flex-wrap gap-2 items-center justify-center">
        {colors.map(c => (
            <button
                key={c}
                onClick={() => { setColor(c); if(tool === 'eraser') setTool('pen'); }}
                className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c && tool !== 'eraser' ? 'border-slate-800 scale-110 shadow-md' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
            />
        ))}
        <div className="w-px h-6 bg-slate-300 mx-2"></div>
        <input 
            type="color" 
            value={color}
            onChange={(e) => { setColor(e.target.value); if(tool === 'eraser') setTool('pen'); }}
            className="w-8 h-8 rounded-full cursor-pointer bg-transparent border-0 p-0"
            title="Eigene Farbe"
        />
      </div>

      {/* Canvas Area */}
      <div className="relative w-full h-[400px] bg-white cursor-crosshair touch-none overflow-hidden select-none">
        <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="block w-full h-full"
        />
        
        {/* Text Input Overlay */}
        {textInput && (
            <div 
                className="absolute z-10"
                style={{ left: textInput.x, top: textInput.y }}
            >
                <textarea
                    autoFocus
                    value={textInput.value}
                    onChange={(e) => setTextInput({...textInput, value: e.target.value})}
                    onBlur={handleTextCommit}
                    onKeyDown={(e) => {
                        // Commit on Shift+Enter or just let user click out
                        if(e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleTextCommit();
                        }
                    }}
                    className="bg-transparent border border-blue-400 border-dashed outline-none p-0 px-1 m-0 text-black font-bold shadow-lg bg-white/80 backdrop-blur-sm rounded resize-none overflow-hidden"
                    style={{ 
                        fontSize: `${brushSize * 3 + 12}px`,
                        lineHeight: '1.2',
                        color: color,
                        minWidth: '50px',
                        minHeight: `${brushSize * 3 + 12}px`,
                        whiteSpace: 'pre'
                    }}
                    placeholder="Text..."
                />
                <div className="absolute -top-6 left-0 text-[10px] bg-blue-500 text-white px-1 rounded shadow">Enter zum Speichern</div>
            </div>
        )}
      </div>
    </div>
  );
};