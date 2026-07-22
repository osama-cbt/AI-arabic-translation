"use client";

import { Navbar } from "@/components/Navbar";
import { UploadDropzone } from "@/components/UploadDropzone";
import { motion, useSpring, Variants } from "framer-motion";
import { useEffect, useState } from "react";

export default function Home() {
  const springX = useSpring(0, { stiffness: 100, damping: 25 });
  const springY = useSpring(0, { stiffness: 100, damping: 25 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      springX.set(e.clientX - 250); // Center the 500px orb
      springY.set(e.clientY - 250);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [springX, springY]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#0a0a0a] font-sans selection:bg-indigo-500/30 transition-colors duration-500 overflow-hidden relative">
      {/* Interactive Mouse Follower */}
      <motion.div
        style={{ x: springX, y: springY }}
        className="fixed top-0 left-0 w-[500px] h-[500px] bg-indigo-500/20 dark:bg-indigo-500/30 rounded-full blur-[120px] pointer-events-none z-0 mix-blend-multiply dark:mix-blend-screen"
      />
      
      {/* Animated Dot Pattern Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-[0.4] dark:opacity-[0.3] [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_100%)]">
        <motion.div 
          animate={{ backgroundPosition: ["0px 0px", "90px 90px"] }}
          transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
          className="w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='30' height='30' viewBox='0 0 30 30' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='2.5' fill='%236366f1' fill-opacity='0.8'/%3E%3Ccircle cx='3' cy='3' r='5' fill='%236366f1' fill-opacity='0.2'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '30px 30px'
          }}
        />
      </div>

      {/* Dynamic Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            x: [0, 100, 0],
            y: [0, -50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1/4 -left-1/4 w-[800px] h-[800px] rounded-full bg-indigo-500/20 dark:bg-indigo-600/20 blur-[120px] mix-blend-multiply dark:mix-blend-screen" 
        />
        <motion.div 
          animate={{ 
            x: [0, -100, 0],
            y: [0, 100, 0],
            scale: [1, 1.5, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-1/4 right-0 w-[600px] h-[600px] rounded-full bg-purple-500/20 dark:bg-purple-600/20 blur-[100px] mix-blend-multiply dark:mix-blend-screen" 
        />
      </div>

      <Navbar />
      
      <main className="flex-1 relative z-10">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 flex flex-col items-center text-center"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-8 backdrop-blur-md shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            GPT-5.5 Powered Translation Engine
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6 font-heading max-w-4xl drop-shadow-sm">
            Enterprise Document Translation, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500 dark:from-indigo-400 dark:to-purple-400">Perfected.</span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mb-12">
            Translate English documents into Modern Standard Arabic instantly. We preserve your formatting, structure, and layout with 99% accuracy.
          </motion.p>
          
          <motion.div variants={itemVariants} className="w-full">
            <UploadDropzone />
          </motion.div>
          
          <motion.div variants={itemVariants} className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl text-left w-full">
            {[
              { num: 1, title: "Upload Document", desc: "Simply drag and drop your PDF, Word, or text files into the zone above.", color: "indigo" },
              { num: 2, title: "AI Processing", desc: "Our enterprise models translate content while retaining the exact document layout.", color: "purple" },
              { num: 3, title: "Download Ready", desc: "Download your translated Arabic document, beautifully formatted and ready for use.", color: "emerald" }
            ].map((card, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5, scale: 1.02 }}
                className="p-8 rounded-3xl bg-white/60 dark:bg-white/5 border border-black/5 dark:border-white/10 backdrop-blur-xl shadow-lg transition-colors"
              >
                <div className={`h-12 w-12 rounded-xl bg-${card.color}-500/10 dark:bg-${card.color}-500/20 flex items-center justify-center mb-6 text-${card.color}-600 dark:text-${card.color}-400 font-bold text-xl shadow-inner`}>
                  {card.num}
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">{card.title}</h3>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
