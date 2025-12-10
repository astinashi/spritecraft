import React, { useCallback } from 'react';
import { Icons } from './Icon';

interface UploaderProps {
  onImageSelected: (src: string, file: File) => void;
}

export const Uploader: React.FC<UploaderProps> = ({ onImageSelected }) => {
  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () =>
        onImageSelected(reader.result?.toString() || '', file)
      );
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] border-2 border-dashed border-slate-700 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
      <input
        type="file"
        accept="image/png, image/jpeg, image/jpg"
        onChange={onSelectFile}
        className="hidden"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className="cursor-pointer flex flex-col items-center p-12"
      >
        <div className="bg-indigo-600 p-4 rounded-full mb-4 shadow-lg shadow-indigo-500/20">
          <Icons.Upload className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-slate-200 mb-2">
          将您的立绘/图片拖放到此处
        </h3>
        <p className="text-slate-400 text-sm mb-6">
          支持 PNG 和 JPG 格式。输出将转换为 PNG。
        </p>
        <span className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm font-medium transition-colors">
          浏览文件
        </span>
      </label>
    </div>
  );
};