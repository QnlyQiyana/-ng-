
import React, { useState, useEffect } from 'react';
import FileUploader from './components/FileUploader';
import { UploadedImage, AppStatus, AspectRatio, ImageSize } from './types';
import { tryOnClothes } from './services/gemini';

const App: React.FC = () => {
  const [modelImage, setModelImage] = useState<UploadedImage | null>(null);
  const [clothImage, setClothImage] = useState<UploadedImage | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [hasKey, setHasKey] = useState<boolean>(false);

  // Kiểm tra xem người dùng đã chọn API Key chưa
  useEffect(() => {
    const checkKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    await (window as any).aistudio.openSelectKey();
    setHasKey(true); // Giả định thành công theo quy tắc race condition
  };

  const handleProcess = async () => {
    if (!hasKey) {
      await handleSelectKey();
      return;
    }

    if (!modelImage || !clothImage) {
      setError("Vui lòng tải lên cả ảnh người mẫu và ảnh bộ đồ.");
      return;
    }

    setStatus(AppStatus.PROCESSING);
    setError(null);

    try {
      const result = await tryOnClothes(
        modelImage.data,
        modelImage.mimeType,
        clothImage.data,
        clothImage.mimeType,
        aspectRatio,
        imageSize,
        userPrompt
      );
      setResultImage(result);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        setHasKey(false);
        setError("Lỗi xác thực API Key. Vui lòng chọn lại Key từ dự án có trả phí.");
      } else {
        setError(err.message || "Đã có lỗi xảy ra. Vui lòng thử lại.");
      }
      setStatus(AppStatus.ERROR);
    }
  };

  const handleReset = () => {
    setModelImage(null);
    setClothImage(null);
    setResultImage(null);
    setStatus(AppStatus.IDLE);
    setError(null);
    setUserPrompt('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262L13.702 1.75a.75.75 0 0 1 .913-.155Z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 leading-tight">
                AI Fashion Try-On PRO
              </h1>
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-tighter">Gemini 3 Pro Engine</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {!hasKey ? (
              <button 
                onClick={handleSelectKey}
                className="text-xs bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full font-bold hover:bg-amber-200 transition-colors flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                  <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
                </svg>
                Chọn API Key
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs font-medium text-slate-500">API Ready</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-6xl mx-auto w-full p-4 md:p-8">
        {status !== AppStatus.SUCCESS ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800 border-b pb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-indigo-500">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0m-9.75 0h9.75" />
                </svg>
                Thiết lập thông số
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FileUploader id="model-upload" label="1. Người mẫu" description="Ảnh rõ mặt và dáng" selectedImage={modelImage} onImageSelect={setModelImage} />
                <FileUploader id="cloth-upload" label="2. Trang phục" description="Ảnh áo, quần hoặc váy" selectedImage={clothImage} onImageSelect={setClothImage} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">Tỷ lệ khung hình</label>
                  <div className="flex gap-2">
                    {(['1:1', '9:16', '16:9'] as AspectRatio[]).map((ratio) => (
                      <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
                          aspectRatio === ratio ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-slate-50 text-slate-400'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">Độ phân giải</label>
                  <div className="flex gap-2">
                    {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                      <button
                        key={size}
                        onClick={() => setImageSize(size)}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
                          imageSize === size ? 'border-purple-600 bg-purple-50 text-purple-700 shadow-sm' : 'border-slate-100 bg-slate-50 text-slate-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Yêu cầu tùy chỉnh (Prompt)</label>
                <textarea 
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  placeholder="Ví dụ: Thay áo thun trắng, quần jeans xanh, phong cách đường phố..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none min-h-[80px] transition-all"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 flex-shrink-0"><path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" /></svg>
                  {error}
                </div>
              )}

              <button 
                onClick={handleProcess}
                disabled={status === AppStatus.PROCESSING || !modelImage || !clothImage}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-xl ${
                  status === AppStatus.PROCESSING || !modelImage || !clothImage
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:opacity-90 active:scale-[0.98]'
                }`}
              >
                {status === AppStatus.PROCESSING ? (
                  <span className="flex items-center justify-center gap-3">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang tạo ảnh {imageSize}...
                  </span>
                ) : 'Tạo ảnh ngay'}
              </button>
              
              {!hasKey && (
                <p className="text-[10px] text-center text-slate-400 italic">
                  * Cần chọn API Key từ <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline text-indigo-500">dự án có trả phí</a> để dùng mô hình Pro.
                </p>
              )}
            </div>

            <div className="hidden lg:flex flex-col gap-6">
              <div className="bg-slate-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-32 h-32">
                    <path fillRule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813a3.75 3.75 0 0 0 2.576-2.576l.813-2.846A.75.75 0 0 1 9 4.5ZM19.307 12.307a.5.5 0 0 1 .48.363l.542 1.896a2.5 2.5 0 0 0 1.717 1.717l1.896.542a.5.5 0 0 1 0 .96l-1.896.542a2.5 2.5 0 0 0-1.717 1.717l-.542 1.896a.5.5 0 0 1-.96 0l-.542-1.896a2.5 2.5 0 0 0-1.717-1.717l-1.896-.542a.5.5 0 0 1 0-.96l1.896-.542a2.5 2.5 0 0 0 1.717-1.717l.542-1.896a.5.5 0 0 1 .48-.363Z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  Tính năng PRO
                </h3>
                <ul className="space-y-4 text-slate-400 text-sm">
                  <li className="flex gap-3">
                    <span className="text-indigo-400 font-bold">4K</span>
                    <span>Độ phân giải cực cao cho chi tiết vải sắc nét.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-indigo-400 font-bold">AI</span>
                    <span>Xử lý nếp gấp và ánh sáng môi trường thông minh.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-indigo-400 font-bold">16:9</span>
                    <span>Hỗ trợ đa dạng khung hình cho mọi nền tảng.</span>
                  </li>
                </ul>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 h-full min-h-[250px]">
                <p className="text-sm font-medium italic">Vui lòng tải ảnh để bắt đầu...</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-white p-6 md:p-10 rounded-[2.5rem] shadow-2xl border border-slate-100">
              <div className="flex flex-col lg:flex-row gap-10 items-stretch">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-black text-slate-800 tracking-tight">KẾT QUẢ {imageSize}</h3>
                      <p className="text-slate-400 text-sm">Tỷ lệ {aspectRatio} &bull; Tối ưu bởi Gemini Pro</p>
                    </div>
                    <div className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-2xl text-xs font-black uppercase tracking-widest border border-indigo-100 shadow-sm">Hoàn thành</div>
                  </div>
                  
                  <div 
                    className="relative group rounded-[2rem] overflow-hidden shadow-2xl bg-slate-900 border-8 border-white ring-1 ring-slate-100 flex items-center justify-center" 
                    style={{ aspectRatio: aspectRatio.replace(':', '/') }}
                  >
                    <img src={resultImage!} alt="AI Fashion Result" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <span className="bg-white/20 backdrop-blur-md px-6 py-3 rounded-full text-white font-bold border border-white/30">Xem chi tiết {imageSize}</span>
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-72 flex flex-col justify-between py-2">
                  <div className="space-y-6">
                    <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Input Images</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="aspect-square relative rounded-2xl overflow-hidden border-2 border-white shadow-sm">
                          <img src={modelImage?.previewUrl} className="w-full h-full object-cover" alt="Model" />
                        </div>
                        <div className="aspect-square relative rounded-2xl overflow-hidden border-2 border-white shadow-sm">
                          <img src={clothImage?.previewUrl} className="w-full h-full object-cover" alt="Garment" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <button 
                         onClick={() => {
                            const link = document.createElement('a');
                            link.href = resultImage!;
                            link.download = `fashion-pro-${imageSize}-${Date.now()}.png`;
                            link.click();
                         }}
                        className="w-full py-5 bg-slate-900 text-white font-bold rounded-[1.5rem] shadow-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-3"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        Tải ảnh {imageSize}
                      </button>
                      <button 
                        onClick={handleReset}
                        className="w-full py-5 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-[1.5rem] hover:bg-slate-50 transition-all active:scale-95"
                      >
                        Thiết kế mới
                      </button>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100">
                    <p className="text-[10px] text-slate-300 font-medium leading-relaxed">
                      * Chất lượng {imageSize} được tối ưu hóa cho màn hình kỹ thuật số. Kết quả phụ thuộc vào ánh sáng của ảnh gốc.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-100 py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-xs font-medium tracking-wide">
            Powered by GEMINI 3 PRO &bull; High-Resolution Virtual Try-On Solutions
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
