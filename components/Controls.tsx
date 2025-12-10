import React, { useEffect } from 'react';
import { ResizeSettings, ImageState } from '../types';
import { Icons } from './Icon';

interface ControlsProps {
  imageState: ImageState;
  settings: ResizeSettings;
  setSettings: React.Dispatch<React.SetStateAction<ResizeSettings>>;
}

export const Controls: React.FC<ControlsProps> = ({
  imageState,
  settings,
  setSettings,
}) => {
  
  const currentSourceWidth = imageState.originalWidth;
  const currentSourceHeight = imageState.originalHeight;

  // Update output dimensions when multiplier changes
  useEffect(() => {
    if (settings.mode === 'multiplier') {
      setSettings(prev => ({
        ...prev,
        width: Math.round(currentSourceWidth * prev.multiplier),
        height: Math.round(currentSourceHeight * prev.multiplier)
      }));
    }
  }, [settings.multiplier, settings.mode, currentSourceWidth, currentSourceHeight, setSettings]);

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 0;
    setSettings(prev => {
      const newHeight = prev.maintainAspectRatio 
        ? Math.round(val * (currentSourceHeight / currentSourceWidth))
        : prev.height;
      return { ...prev, width: val, height: newHeight };
    });
  };

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 0;
    setSettings(prev => {
      const newWidth = prev.maintainAspectRatio
        ? Math.round(val * (currentSourceWidth / currentSourceHeight))
        : prev.width;
      return { ...prev, height: val, width: newWidth };
    });
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700 h-full overflow-y-auto">
      <div className="flex items-center space-x-2 mb-6 border-b border-slate-700 pb-4">
        <Icons.Scale className="w-5 h-5 text-indigo-400" />
        <h2 className="text-lg font-bold text-slate-100">调整设置</h2>
      </div>

      {/* Resize Controls */}
      <div className="mb-6">
        <label className="text-sm font-medium text-slate-300 mb-3 block flex items-center gap-2">
             <Icons.Scale className="w-4 h-4" />
             缩放方式
        </label>
        
        {/* Tabs */}
        <div className="flex bg-slate-900 p-1 rounded-lg mb-4">
            <button 
                onClick={() => setSettings(s => ({...s, mode: 'multiplier'}))}
                className={`flex-1 py-2 text-sm rounded-md transition-all ${settings.mode === 'multiplier' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
            >
                倍率缩放
            </button>
            <button 
                onClick={() => setSettings(s => ({...s, mode: 'dimensions'}))}
                className={`flex-1 py-2 text-sm rounded-md transition-all ${settings.mode === 'dimensions' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
            >
                指定像素
            </button>
        </div>

        {settings.mode === 'multiplier' && (
            <div className="space-y-4">
                <div className="flex justify-between text-xs text-slate-400 px-1">
                    <span>0.1x</span>
                    <span>1x</span>
                    <span>5x</span>
                </div>
                <input 
                    type="range"
                    min="0.1"
                    max="5.0"
                    step="0.1"
                    value={settings.multiplier}
                    onChange={(e) => setSettings(s => ({...s, multiplier: parseFloat(e.target.value)}))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <div className="flex gap-2 justify-center">
                    {[0.25, 0.5, 1, 2, 4].map(scale => (
                        <button
                            key={scale}
                            onClick={() => setSettings(s => ({...s, multiplier: scale}))}
                            className={`px-3 py-1 rounded border text-xs font-medium transition-colors ${
                                settings.multiplier === scale 
                                ? 'bg-indigo-900/50 border-indigo-500 text-indigo-300' 
                                : 'border-slate-600 text-slate-400 hover:border-slate-500'
                            }`}
                        >
                            {scale}x
                        </button>
                    ))}
                </div>
                <div className="text-center">
                    <span className="text-2xl font-bold text-white">{settings.multiplier}x</span>
                </div>
            </div>
        )}

        {settings.mode === 'dimensions' && (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-slate-500 mb-1 block">宽度 (px)</label>
                        <input 
                            type="number" 
                            value={settings.width}
                            onChange={handleWidthChange}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-500 mb-1 block">高度 (px)</label>
                        <input 
                            type="number" 
                            value={settings.height}
                            onChange={handleHeightChange}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>
                <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        id="ratio"
                        checked={settings.maintainAspectRatio}
                        onChange={(e) => setSettings(s => ({...s, maintainAspectRatio: e.target.checked}))}
                        className="w-4 h-4 rounded border-slate-600 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                    />
                    <label htmlFor="ratio" className="ml-2 text-sm text-slate-400">保持纵横比</label>
                </div>
            </div>
        )}
      </div>

      <div className="mt-8 pt-6 border-t border-slate-700">
        <div className="bg-slate-900/50 rounded-lg p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">输出概览</h3>
            <div className="flex justify-between items-center mb-1">
                <span className="text-slate-400 text-sm">原始尺寸：</span>
                <span className="text-slate-200 font-mono text-sm">{Math.round(currentSourceWidth)} x {Math.round(currentSourceHeight)}</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-indigo-400 text-sm font-medium">最终尺寸：</span>
                <span className="text-indigo-300 font-mono text-sm">{Math.round(settings.width)} x {Math.round(settings.height)}</span>
            </div>
        </div>
      </div>
    </div>
  );
};