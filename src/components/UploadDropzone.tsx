"use client";

import { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileText, X, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Howl } from "howler";

// Sound Effects
const sounds = {
  hover: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'], volume: 0.2 }),
  click: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'], volume: 0.4 }),
  success: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'], volume: 0.5 })
};

export function UploadDropzone() {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [translatedText, setTranslatedText] = useState("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"]
    }
  });

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter(f => f.name !== name));
    setIsComplete(false);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setIsUploading(true);
    setIsComplete(false);
    setProgress(10);
    
    try {
      const formData = new FormData();
      formData.append("files", files[0]);

      // Artificial progress while we wait
      const progressInterval = setInterval(() => {
        setProgress(p => (p < 90 ? p + 10 : p));
      }, 1000);

      const res = await fetch("/api/translate", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!res.ok) {
        const err = await res.json();
        alert(`Error: ${err.error}`);
        setIsUploading(false);
        return;
      }

      const data = await res.json();
      setTranslatedText(data.translatedText);
      setIsUploading(false);
      setIsComplete(true);
      sounds.success.play();
    } catch (error) {
      console.error(error);
      alert("An unexpected error occurred during translation.");
      setIsUploading(false);
    }
  };

  const handleDownload = async () => {
    if (!translatedText) return;
    
    // Create an off-screen container for rendering
    const container = document.createElement("div");
    // Ensure the container has a fixed width to prevent text wrapping issues
    container.innerHTML = `<div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14pt; line-height: 1.8; padding: 40px; white-space: pre-wrap; color: black; background: white; width: 800px; min-height: 1100px;">${translatedText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`;
    
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    document.body.appendChild(container);

    try {
      // Import dynamically
      const html2canvasModule = await import('html2canvas-pro');
      const html2canvas = html2canvasModule.default || html2canvasModule;
      
      const { jsPDF } = await import('jspdf');

      // html2canvas-pro bypasses the lab() crash bug in standard html2canvas
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();

      // Handle multi-page documents
      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
      }

      const originalName = files[0]?.name.split('.')[0] || "document";
      pdf.save(`translated_${originalName}.pdf`);

      setFiles([]);
      setIsComplete(false);
      setProgress(0);
      setTranslatedText("");
    } catch (error: any) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF: " + (error.message || error));
    } finally {
      document.body.removeChild(container);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 relative z-20">
      <motion.div 
        {...getRootProps({
          onClick: () => sounds.click.play()
        })}
        onMouseEnter={() => sounds.hover.play()}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-3xl cursor-pointer transition-colors duration-300 ease-in-out overflow-hidden group",
          isDragActive 
            ? "border-indigo-500 bg-indigo-500/10 shadow-[0_0_40px_-10px_rgba(99,102,241,0.4)]" 
            : "border-black/10 dark:border-white/20 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 hover:border-black/20 dark:hover:border-white/30 backdrop-blur-md"
        )}
      >
        <input {...getInputProps()} />
        <motion.div 
          animate={{ y: isDragActive ? -10 : 0 }}
          className="flex flex-col items-center justify-center pt-5 pb-6"
        >
          <div className="p-4 mb-4 rounded-full bg-black/5 dark:bg-white/5 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors shadow-inner">
            <UploadCloud className={cn("w-10 h-10 transition-colors", isDragActive ? "text-indigo-500 dark:text-indigo-400" : "text-zinc-500 dark:text-zinc-400")} />
          </div>
          <p className="mb-2 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
            {isDragActive ? "Drop documents here..." : "Click or drag documents to upload"}
          </p>
          <p className="text-sm text-zinc-500">
            Supports .PDF, .DOCX, and .TXT files
          </p>
        </motion.div>
        
        {/* Scanning line animation during drag */}
        <AnimatePresence>
          {isDragActive && (
            <motion.div 
              initial={{ top: "-10%" }}
              animate={{ top: "110%" }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="absolute left-0 right-0 h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.8)]"
            />
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-8 space-y-4"
          >
            <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 px-1">Selected Files</h3>
            <div className="space-y-3">
              {files.map((file) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={file.name} 
                  className="flex items-center justify-between p-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-black/5 dark:border-white/10 backdrop-blur-xl shadow-lg relative overflow-hidden"
                >
                  {isUploading && (
                    <motion.div 
                      className="absolute left-0 top-0 bottom-0 bg-indigo-500/10 dark:bg-indigo-500/20"
                      initial={{ width: "0%" }}
                      animate={{ width: `${progress}%` }}
                      transition={{ ease: "easeInOut" }}
                    />
                  )}
                  <div className="flex items-center space-x-4 relative z-10">
                    <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 shadow-sm">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[200px] sm:max-w-[300px]">
                        {file.name}
                      </p>
                      <p className="text-xs text-zinc-500 font-medium">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  {!isUploading && (
                    <motion.button 
                      whileHover={{ scale: 1.1, backgroundColor: "rgba(239,68,68,0.1)" }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => { e.stopPropagation(); sounds.click.play(); removeFile(file.name); }}
                      className="p-2 text-zinc-400 hover:text-red-500 rounded-full transition-colors relative z-10"
                    >
                      <X className="w-5 h-5" />
                    </motion.button>
                  )}
                  {isUploading && (
                    <Loader2 className="w-5 h-5 text-indigo-500 animate-spin relative z-10" />
                  )}
                </motion.div>
              ))}
            </div>

            <div className="pt-4">
              {isComplete ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onMouseEnter={() => sounds.hover.play()}
                  onClick={(e) => { sounds.click.play(); handleDownload(); }}
                  className="w-full relative group overflow-hidden rounded-2xl bg-emerald-500 text-white font-semibold text-lg py-4 shadow-[0_0_30px_rgba(16,185,129,0.3)] cursor-pointer"
                >
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-2">
                    Download Translated Document
                    <CheckCircle2 className="w-5 h-5" />
                  </span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={!isUploading ? { scale: 1.02 } : {}}
                  whileTap={!isUploading ? { scale: 0.98 } : {}}
                  onMouseEnter={() => !isUploading && sounds.hover.play()}
                  onClick={(e) => { if(!isUploading) sounds.click.play(); handleUpload(); }}
                  disabled={isUploading}
                  className="w-full relative group overflow-hidden rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-black font-semibold text-lg py-4 shadow-xl disabled:opacity-80 disabled:cursor-not-allowed cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-2">
                    {isUploading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing Document... {progress}%
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 text-indigo-400 dark:text-indigo-600" />
                        Translate Documents
                      </>
                    )}
                  </span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
