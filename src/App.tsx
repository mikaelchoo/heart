/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { AppSettings, InteractionMode } from './types';
import { ParticleCanvas, ParticleCanvasRef } from './components/ParticleCanvas';
import { COLOR_THEMES } from './themes';
import { Controls } from './components/Controls';
import { Heart, HelpCircle, Sparkles, Sliders, Info, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';

export default function App() {
  // Default Settings: He Mengqi Birthday Mode is enabled by default for a stunning celebration experience!
  const [settings, setSettings] = useState<AppSettings>({
    particleCount: 5000,
    colorTheme: 'mengqi_birthday', // Custom pink-purple-gold theme
    beatSpeed: 1.0,
    interactionMode: 'repel', // Push away on hover
    interactionRadius: 110,
    particleSize: 1.6,
    heartScale: 1.0,
    gravity: 0.0,
    springStiffness: 0.05,
    damping: 0.94,
    sparkleRate: 5.5, // rich sparkle frequency
    isBeating: true,
    soundEnabled: false, // Wait for user gesture due to browser policy, but easy to toggle!
    isBirthdayMode: true,
    language: 'zh',
    birthdayName: '何梦琪',
    birthdayAge: 8,
    blessingZh: '身体健康 学习进步',
    blessingEn: 'Wishing you healthy growth and brilliant studies',
  });

  const [hudVisible, setHudVisible] = useState(true);
  
  // Real-time fluctuating heart rate (BPM) with biological heart-rate variability (HRV)
  const [bpm, setBpm] = useState(72);

  useEffect(() => {
    if (!settings.isBeating) {
      setBpm(0);
      return;
    }
    const updateBpm = () => {
      // Base heart rate scales naturally with speed (e.g. 1x speed is around 75bpm)
      const base = 75 * settings.beatSpeed;
      // Add natural autonomic fluctuation (HRV)
      const fluctuation = Math.sin(Date.now() * 0.001) * 3 + (Math.random() - 0.5) * 1.5;
      setBpm(Math.round(base + fluctuation));
    };

    updateBpm();
    const interval = setInterval(updateBpm, 1000);
    return () => clearInterval(interval);
  }, [settings.isBeating, settings.beatSpeed]);

  // Reference to trigger canvas actions
  const canvasRef = useRef<ParticleCanvasRef>(null);

  // Explode particles outwardly
  const handleExplode = () => {
    canvasRef.current?.explode();
  };

  // Re-assemble particles back to heart
  const handleImplode = () => {
    canvasRef.current?.implode();
  };

  // Chaos scatter particles
  const handleShatter = () => {
    canvasRef.current?.shatter();
  };

  // Randomize all settings for playful interaction
  const handleRandomize = () => {
    // Pick random theme
    const randomTheme = COLOR_THEMES[Math.floor(Math.random() * COLOR_THEMES.length)].id;
    
    // Pick random interaction mode
    const modes: InteractionMode[] = ['repel', 'attract', 'vortex', 'gravity_flow'];
    const randomMode = modes[Math.floor(Math.random() * modes.length)];

    const newSettings: AppSettings = {
      particleCount: Math.floor(2000 + Math.random() * 6000), // 2000 - 8000
      colorTheme: randomTheme,
      beatSpeed: 0.4 + Math.random() * 1.6, // 0.4 - 2.0
      interactionMode: randomMode,
      interactionRadius: Math.floor(60 + Math.random() * 140), // 60 - 200
      particleSize: parseFloat((0.6 + Math.random() * 2.2).toFixed(1)), // 0.6 - 2.8
      heartScale: parseFloat((0.6 + Math.random() * 0.9).toFixed(2)), // 0.6 - 1.5
      gravity: Math.random() > 0.7 ? parseFloat((Math.random() * 0.9).toFixed(2)) : 0, // 30% chance for gravity
      springStiffness: parseFloat((0.02 + Math.random() * 0.08).toFixed(3)),
      damping: parseFloat((0.91 + Math.random() * 0.07).toFixed(2)),
      sparkleRate: parseFloat((1 + Math.random() * 6).toFixed(1)),
      isBeating: Math.random() > 0.15, // 85% chance of beating
      soundEnabled: settings.soundEnabled, // preserve sound state
      isBirthdayMode: settings.isBirthdayMode, // preserve birthday mode state
      language: settings.language,
      birthdayName: settings.birthdayName,
      birthdayAge: settings.birthdayAge,
      blessingZh: settings.blessingZh,
      blessingEn: settings.blessingEn,
    };

    setSettings(newSettings);
    
    // Wait a brief tick for the canvas settings update, then explode!
    setTimeout(() => {
      canvasRef.current?.explode();
    }, 40);
  };

  return (
    <div id="app-root" className="relative w-full h-full select-none overflow-hidden bg-black font-sans">
      {/* 1. Core Particle Canvas Component */}
      <ParticleCanvas ref={canvasRef} settings={settings} />

      {/* 2. Top-Left Aesthetic Header Overlay */}
      <div 
        id="app-header"
        className="absolute top-6 left-6 z-10 pointer-events-none flex flex-col gap-1 transition-opacity duration-300"
        style={{ opacity: hudVisible ? 1 : 0.1 }}
      >
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-pink-500 fill-pink-500/10 animate-pulse" />
          <span className="text-sm font-bold tracking-widest text-neutral-100 uppercase">
            {settings.language === 'zh' ? '灵动粒子律动心' : 'Aura Particle Heart'}
          </span>
        </div>
        <span className="text-[10px] text-neutral-400 tracking-wider font-mono uppercase">
          {settings.language === 'zh' ? '动态 HTML5 Canvas 物理粒子系统' : 'Dynamic HTML5 Canvas Physic System'}
        </span>
      </div>

      {/* 3. Bottom-Left Quick Info overlay */}
      <div 
        id="quick-tips-hud"
        className="absolute bottom-6 left-6 z-10 pointer-events-none flex flex-col gap-1 text-[11px] text-neutral-500 font-mono transition-opacity duration-300"
        style={{ opacity: hudVisible ? 0.8 : 0 }}
      >
        <span>
          {settings.language === 'zh' ? '● 左键点击画布触发能量冲击波' : '● LEFT-CLICK CANVAS TO TRIGGER FORCE PULSE'}
        </span>
        <span>
          {settings.language === 'zh' ? '● 移动鼠标与交互磁场互动' : '● HOVER MOUSE TO INTERACT WITH MAGNETIC FIELD'}
        </span>
      </div>

      {/* 4. Controls Panel Overlay */}
      {hudVisible && (
        <Controls
          settings={settings}
          setSettings={setSettings}
          onExplode={handleExplode}
          onImplode={handleImplode}
          onShatter={handleShatter}
          onRandomize={handleRandomize}
        />
      )}

      {/* 5. Center-Bottom Birthday Blessing & Real-time Heartbeat HUD */}
      <div 
        id="birthday-heartrate-hud"
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center justify-center text-center pointer-events-none transition-all duration-500 ease-in-out w-full max-w-xl px-4"
        style={{ 
          bottom: hudVisible ? '2.5rem' : '1.5rem', 
          opacity: hudVisible ? 1 : 0.2 
        }}
      >
        {/* Flower Calligraphy Text (花体字) with beating pulse animation */}
        {settings.isBirthdayMode && (
          <div 
            id="mengqi-blessing-text"
            className="text-lg md:text-2xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-400 to-amber-200 drop-shadow-[0_0_12px_rgba(244,114,182,0.6)] mb-2.5 select-none animate-pulse text-center"
            style={{ 
              fontFamily: "'Playfair Display', 'STKaiti', 'KaiTi', '华文行楷', cursive, serif",
              animationDuration: settings.isBeating ? `${1.8 / settings.beatSpeed}s` : '3s'
            }}
          >
            {settings.language === 'zh' 
              ? `祝 ${settings.birthdayName} ${settings.birthdayAge} 岁生日快乐 · ${settings.blessingZh}`
              : `Happy ${settings.birthdayAge}th Birthday, ${settings.birthdayName}! ${settings.blessingEn}`
            }
          </div>
        )}

        {/* Real-time Heart Rate Monitor Display */}
        <div 
          id="realtime-heart-rate"
          className="mx-auto flex items-center gap-2 bg-neutral-950/75 backdrop-blur-md px-4 py-1.5 rounded-full border border-neutral-900 shadow-[0_4px_24px_rgba(0,0,0,0.6)] transition-all duration-300 pointer-events-auto cursor-pointer hover:border-pink-500/20 active:scale-95"
          onClick={() => setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
          title={settings.language === 'zh' ? '点击开关心跳声效' : 'Click to Toggle Heartbeat Sound'}
        >
          <Heart 
            className={`w-3.5 h-3.5 text-pink-500 fill-pink-500 ${
              settings.isBeating ? 'animate-ping' : ''
            }`} 
            style={{ animationDuration: settings.isBeating ? `${1.2 / settings.beatSpeed}s` : '0s' }}
          />
          <span className="text-[10px] font-medium tracking-widest text-neutral-400 font-mono uppercase">
            {settings.isBeating 
              ? (settings.language === 'zh' ? '实时心率 (Real-time HR)' : 'Real-time HR')
              : (settings.language === 'zh' ? '心跳静止 (Flatline)' : 'Flatline')
            }
          </span>
          <span className={`text-xs font-bold font-mono ${settings.isBeating ? 'text-pink-400' : 'text-neutral-500'}`}>
            {bpm > 0 ? `${bpm} BPM` : '0 BPM'}
          </span>
        </div>
      </div>

      {/* 6. Bottom-Right Action Buttons */}
      <div className="absolute bottom-6 right-6 z-10 flex items-center gap-3">
        {/* Floating Sound Toggle Button */}
        <button
          id="sound-float-btn"
          onClick={() => setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
          className={`p-2.5 rounded-full border backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg flex items-center justify-center ${
            settings.soundEnabled 
              ? 'bg-pink-600/90 hover:bg-pink-600 text-white border-pink-500 shadow-[0_0_12px_rgba(236,72,153,0.45)] animate-pulse' 
              : 'bg-neutral-900/60 hover:bg-neutral-950 text-neutral-400 hover:text-white border-neutral-800/80'
          }`}
          title={settings.soundEnabled 
            ? (settings.language === 'zh' ? "关闭声音" : "Mute Sound") 
            : (settings.language === 'zh' ? "开启心跳音效与生日铃声" : "Unmute Sound & Melodies")
          }
        >
          {settings.soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>

        {/* HUD Toggle Button */}
        <button
          id="hud-toggle-btn"
          onClick={() => setHudVisible(!hudVisible)}
          className="bg-neutral-900/60 hover:bg-neutral-950 text-neutral-400 hover:text-white p-2.5 rounded-full border border-neutral-800/80 backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg flex items-center justify-center"
          title={hudVisible 
            ? (settings.language === 'zh' ? "隐藏全部 HUD" : "Hide All HUD") 
            : (settings.language === 'zh' ? "显示全部 HUD" : "Show All HUD")
          }
        >
          {hudVisible ? (
            <EyeOff className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4 text-pink-500 animate-pulse" />
          )}
        </button>
      </div>
    </div>
  );
}

