import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Loader2, Copy, Check, Sparkles, RefreshCw, AlertCircle, TrendingUp, AlignLeft } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface HookResult {
  hook: string;
  explanation: string;
  type: string;
  caption: string;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hooks, setHooks] = useState<HookResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Tolong upload file gambar yang valid.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // Extract base64 data
      const base64Data = result.split(',')[1];
      setImage(base64Data);
      setMimeType(file.type);
      setError(null);
      setHooks([]); // Clear previous hooks when new image is uploaded
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageUpload(e.dataTransfer.files[0]);
    }
  };

  const generateHooks = async () => {
    if (!image || !mimeType) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                data: image,
                mimeType: mimeType,
              },
            },
            {
              text: `Saya adalah seorang affiliate marketer untuk Shopee dan TikTok. 
              Tolong analisa gambar produk ini dan buatkan 5 "hook" (kalimat pembuka atau teks di video) yang sangat menarik dan berpotensi viral untuk mempromosikan produk ini.
              
              PENTING: Gunakan tool Google Search untuk mencari tren terkini di TikTok dan Shopee terkait jenis produk ini (misalnya: sound yang sedang viral, challenge, atau gaya bahasa yang sedang tren). Integrasikan tren tersebut ke dalam hook yang kamu buat agar lebih relevan.
              
              Hook harus bisa menangkap perhatian audiens dalam 3 detik pertama, membuat penasaran, atau menyoroti masalah/solusi yang relate dengan audiens.
              Gunakan bahasa Indonesia yang gaul, natural, dan sering digunakan di TikTok/Reels (misal: pakai kata "racun", "spill", "wajib punya", dll).
              
              Selain itu, untuk setiap hook, buatkan juga deskripsi (caption) yang menarik untuk diposting beserta hashtag yang relevan. Caption harus persuasif dan mengarahkan audiens untuk klik keranjang kuning atau link di bio.`,
            },
          ],
        },
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                hook: { type: Type.STRING, description: "Teks hook yang menarik dan catchy, diintegrasikan dengan tren terkini" },
                explanation: { type: Type.STRING, description: "Alasan kenapa hook ini bagus, tren apa yang digunakan, atau ide visual/suara untuk video" },
                type: { type: Type.STRING, description: "Tipe hook (contoh: Penasaran, Solusi, FOMO, Relatable, Tren)" },
                caption: { type: Type.STRING, description: "Caption lengkap yang menarik dan persuasif untuk diposting, termasuk Call to Action (CTA) dan hashtag" }
              },
              required: ["hook", "explanation", "type", "caption"]
            }
          }
        }
      });

      if (response.text) {
        const parsedHooks = JSON.parse(response.text) as HookResult[];
        setHooks(parsedHooks);
      } else {
        setError('Gagal menghasilkan hook. Silakan coba lagi.');
      }
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan saat menghubungi AI. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-orange-200">
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-orange-500 to-pink-500 p-2 rounded-xl text-white shadow-sm">
              <TrendingUp size={20} />
            </div>
            <h1 className="font-bold text-xl tracking-tight">Affiliate<span className="text-orange-500">Trend</span></h1>
          </div>
          <div className="text-xs font-medium text-zinc-500 bg-zinc-100 px-3 py-1.5 rounded-full border border-zinc-200">
            TikTok & Shopee Video
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Upload & Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
              <h2 className="text-lg font-semibold mb-1">Upload Produk</h2>
              <p className="text-sm text-zinc-500 mb-6">Upload foto produk yang ingin kamu promosikan, AI akan mencari tren terkini dan membuatkan hook viral untukmu.</p>
              
              {!image ? (
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[280px]
                    ${isDragging ? 'border-orange-500 bg-orange-50 scale-[1.02]' : 'border-zinc-300 hover:border-orange-400 hover:bg-orange-50/30 bg-zinc-50/50'}`}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="bg-white text-orange-500 p-4 rounded-full shadow-sm border border-zinc-100 mb-4">
                    <Upload size={28} />
                  </div>
                  <p className="font-medium text-zinc-700 mb-1">Klik atau drag gambar ke sini</p>
                  <p className="text-xs text-zinc-500">Mendukung JPG, PNG, WEBP</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleImageUpload(e.target.files[0]);
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 shadow-inner group">
                  <img 
                    src={`data:${mimeType};base64,${image}`} 
                    alt="Product preview" 
                    className="w-full h-auto max-h-[320px] object-contain"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <button 
                      onClick={() => {
                        setImage(null);
                        setMimeType(null);
                        setHooks([]);
                      }}
                      className="bg-white text-zinc-900 px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 hover:bg-zinc-100 transition-transform transform hover:scale-105 shadow-lg"
                    >
                      <RefreshCw size={16} />
                      Ganti Gambar
                    </button>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 flex items-start gap-3">
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <button
              onClick={generateHooks}
              disabled={!image || isLoading}
              className={`w-full py-4 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300
                ${!image 
                  ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed border border-zinc-200' 
                  : 'bg-gradient-to-r from-orange-500 to-pink-500 text-white hover:opacity-90 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
                }`}
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Menganalisa Tren & Produk...
                </>
              ) : (
                <>
                  <TrendingUp size={20} />
                  Generate Hooks & Caption Viral
                </>
              )}
            </button>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 min-h-[500px] h-full flex flex-col">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-100">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <ImageIcon size={20} className="text-zinc-400" />
                  Hasil Generate
                </h2>
                {hooks.length > 0 && (
                  <span className="text-xs font-medium bg-green-50 text-green-700 px-3 py-1 rounded-full border border-green-200">
                    {hooks.length} Hooks Ditemukan
                  </span>
                )}
              </div>

              <div className="flex-1">
                {!image && hooks.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-400 py-20">
                    <div className="bg-zinc-50 p-6 rounded-full mb-4 border border-zinc-100">
                      <TrendingUp size={32} className="text-zinc-300" />
                    </div>
                    <p className="text-center max-w-sm text-sm">Upload gambar produk di sebelah kiri untuk mulai mencari tren dan membuat hook konten yang menarik.</p>
                  </div>
                )}

                {image && isLoading && (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-500 py-20 space-y-6">
                    <div className="relative">
                      <div className="absolute inset-0 bg-orange-200 rounded-full blur-xl animate-pulse"></div>
                      <div className="bg-white p-4 rounded-full shadow-sm relative z-10">
                        <Loader2 size={32} className="animate-spin text-orange-500" />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-zinc-700 mb-1">AI sedang mencari tren terkini...</p>
                      <p className="text-xs text-zinc-400">Meracik kata-kata ajaib dan caption yang persuasif</p>
                    </div>
                  </div>
                )}

                <AnimatePresence>
                  {hooks.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-6"
                    >
                      {hooks.map((hook, index) => (
                        <HookCard key={index} hook={hook} index={index} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function HookCard({ hook, index }: { hook: HookResult, index: number, key?: React.Key }) {
  const [copiedHook, setCopiedHook] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const handleCopyHook = () => {
    navigator.clipboard.writeText(hook.hook);
    setCopiedHook(true);
    setTimeout(() => setCopiedHook(false), 2000);
  };

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(hook.caption);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: "easeOut" }}
      className="p-5 rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-orange-200 hover:shadow-md transition-all group relative overflow-hidden"
    >
      {/* Subtle background gradient accent */}
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-orange-400 to-pink-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      <div className="flex justify-between items-start gap-4 mb-4">
        <div className="flex-1">
          <span className="inline-block px-2.5 py-1 bg-white border border-zinc-200 rounded-md text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest shadow-sm">
            {hook.type}
          </span>
          <p className="text-lg font-bold text-zinc-900 leading-snug">"{hook.hook}"</p>
        </div>
        <button 
          onClick={handleCopyHook}
          className={`p-2.5 rounded-lg transition-all flex-shrink-0 border ${
            copiedHook 
              ? 'bg-green-50 text-green-600 border-green-200' 
              : 'bg-white text-zinc-400 border-zinc-200 hover:text-orange-500 hover:border-orange-200 hover:bg-orange-50 shadow-sm'
          }`}
          title="Copy hook"
        >
          {copiedHook ? <Check size={18} /> : <Copy size={18} />}
        </button>
      </div>
      
      <div className="space-y-3">
        <div className="bg-white p-3.5 rounded-lg border border-zinc-100 text-sm text-zinc-600 flex gap-3 shadow-sm">
          <div className="mt-0.5 text-orange-400">
            <Sparkles size={16} />
          </div>
          <div>
            <span className="font-semibold text-zinc-800 block mb-0.5">Ide Visual / Suara & Tren:</span>
            <p className="leading-relaxed">{hook.explanation}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-zinc-100 text-sm text-zinc-600 flex gap-3 shadow-sm relative">
          <div className="mt-0.5 text-pink-400">
            <AlignLeft size={16} />
          </div>
          <div className="flex-1 pr-10">
            <span className="font-semibold text-zinc-800 block mb-1">Caption:</span>
            <p className="leading-relaxed whitespace-pre-wrap">{hook.caption}</p>
          </div>
          <button 
            onClick={handleCopyCaption}
            className={`absolute top-3 right-3 p-2 rounded-md transition-all flex-shrink-0 ${
              copiedCaption 
                ? 'text-green-600 bg-green-50' 
                : 'text-zinc-400 hover:text-pink-500 hover:bg-pink-50'
            }`}
            title="Copy caption"
          >
            {copiedCaption ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
