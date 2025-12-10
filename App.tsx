import React, { useState, useEffect } from 'react';
import { Uploader } from './components/Uploader';
import { Controls } from './components/Controls';
import { Icons } from './components/Icon';
import { getProcessedImg } from './utils/canvasUtils';
import { ImageState, ResizeSettings } from './types';

// Default resize settings
const DEFAULT_SETTINGS: ResizeSettings = {
  mode: 'multiplier',
  multiplier: 1,
  width: 0,
  height: 0,
  maintainAspectRatio: true,
};

const App: React.FC = () => {
  const [image, setImage] = useState<ImageState | null>(null);
  const [settings, setSettings] = useState<ResizeSettings>(DEFAULT_SETTINGS);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  // Handle new image selection
  const handleImageSelected = (src: string, file: File) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      setImage({
        src,
        originalWidth: img.naturalWidth,
        originalHeight: img.naturalHeight,
        name: file.name.split('.')[0]
      });
      setSettings({
        ...DEFAULT_SETTINGS,
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };
  };

  // Generate preview when state changes
  useEffect(() => {
    if (!image) return;

    const timer = setTimeout(async () => {
      try {
        const url = await getProcessedImg(
          image.src,
          settings
        );
        setPreviewUrl(url);
      } catch (e) {
        console.error("Error generating preview", e);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [image, settings]);

  const handleDownload = () => {
    if (!previewUrl || !image) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `${image.name}_processed.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetApp = () => {
    if (confirm("您确定要清空当前工作吗？")) {
        setImage(null);
        setPreviewUrl('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
                <Icons.Scissors className="w-5 h-5 text-white" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-white">SpriteCraft 图片调整工具</h1>
                <p className="text-xs text-slate-400 hidden sm:block">专为游戏美术资源优化</p>
            </div>
          </div>
          {image && (
            <button 
                onClick={resetApp}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            >
                <Icons.Reset className="w-4 h-4" />
                重新开始
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {!image ? (
          <Uploader onImageSelected={handleImageSelected} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
            
            {/* Left Column: Image Viewer */}
            <div className="lg:col-span-8 bg-black/20 rounded-2xl border border-slate-700 overflow-hidden flex flex-col relative">
                <div className="flex-1 overflow-auto flex items-center justify-center p-8 custom-scrollbar checkerboard-bg h-full">
                    <div className="relative">
                        <img 
                            src={image.src} 
                            alt="Original" 
                            className="max-w-full max-h-[65vh] shadow-2xl object-contain"
                        />
                    </div>
                </div>
                
                {/* Footer Info */}
                <div className="bg-slate-800/90 backdrop-blur py-2 px-4 flex justify-between items-center border-t border-slate-700 absolute bottom-0 w-full z-20">
                     <p className="text-xs text-slate-400">
                        原始分辨率：<span className="text-slate-200 font-mono">{image.originalWidth} x {image.originalHeight}</span>
                     </p>
                </div>
            </div>

            {/* Right Column: Controls & Preview */}
            <div className="lg:col-span-4 flex flex-col gap-6 h-full overflow-hidden">
                
                {/* Control Panel */}
                <div className="flex-1 min-h-0 overflow-hidden">
                    <Controls 
                        imageState={image}
                        settings={settings}
                        setSettings={setSettings}
                    />
                </div>

                {/* Download / Final Preview Area */}
                <div className="bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700 shrink-0 z-30">
                    <div className="mb-4 text-center">
                         <div className="w-full h-32 bg-slate-900/50 rounded-lg border border-slate-700/50 flex items-center justify-center mb-2 overflow-hidden relative checkerboard-bg">
                            {previewUrl ? (
                                <img src={previewUrl} alt="预览" className="max-h-full max-w-full object-contain" />
                            ) : (
                                <span className="text-slate-600 text-xs">正在生成预览...</span>
                            )}
                         </div>
                         <p className="text-xs text-slate-500">实时结果预览</p>
                    </div>

                    <button
                        onClick={handleDownload}
                        disabled={!previewUrl}
                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-3 px-4 rounded-lg font-bold shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                    >
                        <Icons.Download className="w-5 h-5" />
                        导出为 PNG
                    </button>
                </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;