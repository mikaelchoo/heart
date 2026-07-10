import React, { useState } from 'react';
import { AppSettings, InteractionMode } from '../types';
import { COLOR_THEMES } from '../themes';
import { 
  Heart, Sparkles, Sliders, Play, Pause, RefreshCw, 
  MousePointerClick, Minimize2, Maximize2, Zap, HelpCircle, Shuffle,
  Volume2, VolumeX, Cake, Gift, Music
} from 'lucide-react';

interface ControlsProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onExplode: () => void;
  onImplode: () => void;
  onShatter: () => void;
  onRandomize: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  settings,
  setSettings,
  onExplode,
  onImplode,
  onShatter,
  onRandomize,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'main' | 'physics' | 'info'>('main');

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleModeChange = (mode: InteractionMode) => {
    updateSetting('interactionMode', mode);
  };

  const currentTheme = COLOR_THEMES.find((t) => t.id === settings.colorTheme) || COLOR_THEMES[0];

  return (
    <div 
      id="controls-container"
      className={`fixed top-4 right-4 z-10 transition-all duration-300 ease-in-out select-none max-w-sm w-full ${
        isCollapsed ? 'translate-x-[calc(100%-48px)]' : 'translate-x-0'
      }`}
    >
      <div className="flex items-start">
        {/* Toggle Button */}
        <button
          id="collapse-toggle"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 border-l border-y border-neutral-800 p-3 rounded-l-xl backdrop-blur-md shadow-2xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 mt-4 transition-colors"
          title={isCollapsed ? (settings.language === 'zh' ? "展开面板" : "Expand Panel") : (settings.language === 'zh' ? "收起面板" : "Collapse Panel")}
        >
          {isCollapsed ? (
            <Sliders className="w-5 h-5 animate-pulse text-pink-400" />
          ) : (
            <Minimize2 className="w-5 h-5" />
          )}
        </button>

        {/* Core Settings Box */}
        <div className="bg-neutral-950/85 backdrop-blur-xl border border-neutral-900 rounded-r-2xl rounded-bl-2xl shadow-2xl p-5 flex-1 flex flex-col gap-4 overflow-hidden max-h-[85vh] overflow-y-auto custom-scrollbar">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
            <div className="flex items-center gap-2">
              <Heart className={`w-5 h-5 fill-pink-500 text-pink-500 ${settings.isBeating ? 'animate-pulse' : ''}`} />
              <h1 className="text-sm font-semibold tracking-wide text-neutral-100 uppercase">
                {settings.language === 'zh' ? '粒子跳动心率' : 'Aura Particle Heart'}
              </h1>
            </div>
            <button
              id="randomize-btn"
              onClick={onRandomize}
              className="text-xs text-neutral-400 hover:text-pink-400 flex items-center gap-1 bg-neutral-900/80 px-2 py-1 rounded-md border border-neutral-800 hover:border-pink-500/30 transition-all cursor-pointer"
              title={settings.language === 'zh' ? "随机调整所有参数" : "Randomize all parameters"}
            >
              <Shuffle className="w-3 h-3" />
              <span>{settings.language === 'zh' ? '随机' : 'Random'}</span>
            </button>
          </div>

          {/* Language Selector */}
          <div className="flex items-center justify-between bg-neutral-900/35 border border-neutral-900/50 p-1.5 rounded-xl text-xs">
            <span className="text-neutral-400 font-medium px-1">
              {settings.language === 'zh' ? '🌐 切换语言' : '🌐 Language'}
            </span>
            <div className="flex gap-1">
              <button
                id="lang-zh"
                onClick={() => updateSetting('language', 'zh')}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  settings.language === 'zh'
                    ? 'bg-pink-600 text-white shadow shadow-pink-600/30'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/40'
                }`}
              >
                中文
              </button>
              <button
                id="lang-en"
                onClick={() => updateSetting('language', 'en')}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  settings.language === 'en'
                    ? 'bg-pink-600 text-white shadow shadow-pink-600/30'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/40'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Quick Control Ribbons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              id="action-explode"
              onClick={onExplode}
              className="py-1.5 px-2 bg-pink-900/20 hover:bg-pink-950/40 text-pink-300 border border-pink-900/30 rounded-lg text-[11px] font-medium transition-all hover:scale-[1.03] active:scale-[0.97] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{settings.language === 'zh' ? '脉冲爆破' : 'Force Pulse'}</span>
            </button>
            <button
              id="action-shatter"
              onClick={onShatter}
              className="py-1.5 px-2 bg-purple-900/20 hover:bg-purple-950/40 text-purple-300 border border-purple-900/30 rounded-lg text-[11px] font-medium transition-all hover:scale-[1.03] active:scale-[0.97] flex items-center justify-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{settings.language === 'zh' ? '混沌散开' : 'Scatter'}</span>
            </button>
            <button
              id="action-implode"
              onClick={onImplode}
              className="py-1.5 px-2 bg-blue-900/20 hover:bg-blue-950/40 text-blue-300 border border-blue-900/30 rounded-lg text-[11px] font-medium transition-all hover:scale-[1.03] active:scale-[0.97] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>{settings.language === 'zh' ? '内聚重组' : 'Reassemble'}</span>
            </button>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex border-b border-neutral-900 text-xs">
            <button
              id="tab-main"
              onClick={() => setActiveTab('main')}
              className={`flex-1 pb-2 font-medium border-b-2 text-center transition-colors cursor-pointer ${
                activeTab === 'main'
                  ? 'border-pink-500 text-pink-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {settings.language === 'zh' ? '核心外观' : 'Appearance'}
            </button>
            <button
              id="tab-physics"
              onClick={() => setActiveTab('physics')}
              className={`flex-1 pb-2 font-medium border-b-2 text-center transition-colors cursor-pointer ${
                activeTab === 'physics'
                  ? 'border-pink-500 text-pink-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {settings.language === 'zh' ? '物理引擎' : 'Physics'}
            </button>
            <button
              id="tab-info"
              onClick={() => setActiveTab('info')}
              className={`flex-1 pb-2 font-medium border-b-2 text-center transition-colors cursor-pointer ${
                activeTab === 'info'
                  ? 'border-pink-500 text-pink-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {settings.language === 'zh' ? '交互指引' : 'How Play'}
            </button>
          </div>

          {/* TAB 1: CORE APPEARANCE */}
          {activeTab === 'main' && (
            <div className="flex flex-col gap-4">
              {/* Color Themes */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-neutral-300 flex items-center justify-between">
                  <span>{settings.language === 'zh' ? '主题色盘' : 'Theme Palettes'}</span>
                  <span className="text-[10px] text-pink-400/80 font-mono font-medium">
                    {currentTheme.name}
                  </span>
                </label>
                <div className="grid grid-cols-6 gap-1.5 bg-neutral-900/40 p-2 rounded-xl border border-neutral-900">
                  {COLOR_THEMES.map((theme) => (
                    <button
                      id={`theme-btn-${theme.id}`}
                      key={theme.id}
                      onClick={() => updateSetting('colorTheme', theme.id)}
                      className={`h-8 rounded-lg relative transition-all duration-200 hover:scale-[1.08] cursor-pointer flex items-center justify-center border ${
                        settings.colorTheme === theme.id 
                          ? 'border-white scale-[1.05] shadow-lg' 
                          : 'border-transparent hover:border-white/30'
                      }`}
                      style={{ background: theme.colors[2] || theme.colors[0] }}
                      title={theme.name}
                    >
                      {settings.colorTheme === theme.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white shadow-xl" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Birthday Mode Banner (He Mengqi Exclusive) */}
              <div className={`p-3.5 rounded-xl border transition-all duration-300 ${
                settings.isBirthdayMode 
                  ? 'bg-gradient-to-r from-pink-950/40 via-purple-950/40 to-amber-950/30 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.25)]' 
                  : 'bg-neutral-900/40 border-neutral-800 hover:border-neutral-700/60'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cake className={`w-5 h-5 ${settings.isBirthdayMode ? 'text-amber-400 animate-bounce' : 'text-neutral-400'}`} />
                    <div className="flex flex-col">
                      <span className={`text-xs font-bold ${settings.isBirthdayMode ? 'text-amber-300' : 'text-neutral-300'}`}>
                        {settings.language === 'zh' 
                          ? `${settings.birthdayName}专属 · 生日模式`
                          : `${settings.birthdayName}'s Special Mode`
                        }
                      </span>
                      <span className="text-[10px] text-neutral-500">
                        {settings.language === 'zh'
                          ? `${settings.birthdayAge}岁生日快乐庆典定制`
                          : `${settings.birthdayAge}th Birthday Special Customization`
                        }
                      </span>
                    </div>
                  </div>
                  <button
                    id="birthday-mode-toggle"
                    onClick={() => {
                      const nextVal = !settings.isBirthdayMode;
                      setSettings((prev) => ({
                        ...prev,
                        isBirthdayMode: nextVal,
                        // Automatically shift to custom theme and enable sound/beat on true
                        ...(nextVal ? {
                          colorTheme: 'mengqi_birthday',
                          soundEnabled: true,
                          isBeating: true,
                          sparkleRate: 5.5,
                          particleSize: 1.6,
                        } : {
                          colorTheme: 'sakura',
                          soundEnabled: false,
                        })
                      }));
                    }}
                    className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                      settings.isBirthdayMode ? 'bg-amber-500' : 'bg-neutral-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-md ${
                      settings.isBirthdayMode ? 'translate-x-6' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {settings.isBirthdayMode && (
                  <div className="mt-2.5 flex flex-col gap-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5">
                    <div className="text-[10px] text-amber-200/95 leading-relaxed">
                      {settings.language === 'zh'
                        ? `💝 祝小公主 ${settings.birthdayName} ${settings.birthdayAge} 岁生日快乐！${settings.blessingZh}！开启专属生日仙境，飘浮浪漫金粉粒子，伴随清脆水晶圣歌律动。`
                        : `💝 Happy ${settings.birthdayAge}th Birthday, princess ${settings.birthdayName}! ${settings.blessingEn}! Cosmic gold dust particles rising with magical sweet star chime notes.`
                      }
                    </div>

                    {/* LIVE CUSTOMIZER INPUTS */}
                    <div className="border-t border-amber-500/20 pt-2.5 flex flex-col gap-2">
                      <div className="text-[9px] text-amber-400 font-bold tracking-wider uppercase">
                        {settings.language === 'zh' ? '✍️ 实时定制祝福信息' : '✍️ LIVE CUSTOMIZE TEXT'}
                      </div>
                      
                      {/* Name customization */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] text-neutral-400 whitespace-nowrap min-w-[40px]">
                          {settings.language === 'zh' ? '姓名' : 'Name'}
                        </span>
                        <input
                          type="text"
                          value={settings.birthdayName}
                          onChange={(e) => updateSetting('birthdayName', e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500/50 rounded px-1.5 py-0.5 text-[10px] text-amber-100 outline-none"
                          maxLength={16}
                        />
                      </div>

                      {/* Age customization */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] text-neutral-400 whitespace-nowrap min-w-[40px]">
                          {settings.language === 'zh' ? '年龄' : 'Age'}
                        </span>
                        <input
                          type="number"
                          value={settings.birthdayAge}
                          onChange={(e) => updateSetting('birthdayAge', parseInt(e.target.value) || 0)}
                          className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500/50 rounded px-1.5 py-0.5 text-[10px] text-amber-100 outline-none"
                          min={1}
                          max={150}
                        />
                      </div>

                      {/* Chinese Blessing customization */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] text-neutral-400 whitespace-nowrap min-w-[40px]">
                          {settings.language === 'zh' ? '中文祝福' : 'ZH Wish'}
                        </span>
                        <input
                          type="text"
                          value={settings.blessingZh}
                          onChange={(e) => updateSetting('blessingZh', e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500/50 rounded px-1.5 py-0.5 text-[10px] text-amber-100 outline-none"
                        />
                      </div>

                      {/* English Blessing customization */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] text-neutral-400 whitespace-nowrap min-w-[40px]">
                          {settings.language === 'zh' ? '英文祝福' : 'EN Wish'}
                        </span>
                        <input
                          type="text"
                          value={settings.blessingEn}
                          onChange={(e) => updateSetting('blessingEn', e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500/50 rounded px-1.5 py-0.5 text-[10px] text-amber-100 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Beating & Sound Feedback Controls Row */}
              <div className="grid grid-cols-2 gap-2">
                {/* Beating Control */}
                <div className="flex items-center justify-between bg-neutral-900/50 p-2.5 rounded-xl border border-neutral-900/60">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-medium text-neutral-200">
                      {settings.language === 'zh' ? '自主搏动' : 'Heart Beating'}
                    </span>
                    <span className="text-[9px] text-neutral-500 leading-tight">
                      {settings.language === 'zh' ? '心脏收缩弹性' : 'Elastic physical pulse'}
                    </span>
                  </div>
                  <button
                    id="beat-toggle-btn"
                    onClick={() => updateSetting('isBeating', !settings.isBeating)}
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer flex items-center ${
                      settings.isBeating ? 'bg-pink-500' : 'bg-neutral-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-md ${
                      settings.isBeating ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Sound Control */}
                <div className="flex items-center justify-between bg-neutral-900/50 p-2.5 rounded-xl border border-neutral-900/60">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-medium text-neutral-200">
                      {settings.language === 'zh' ? '声音反馈' : 'Acoustic Sound'}
                    </span>
                    <span className="text-[9px] text-neutral-500 leading-tight">
                      {settings.language === 'zh' ? '震撼重低音谱' : 'Thunderous low thuds'}
                    </span>
                  </div>
                  <button
                    id="sound-toggle-btn"
                    onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer flex items-center ${
                      settings.soundEnabled ? 'bg-pink-500' : 'bg-neutral-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-md ${
                      settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>

              {/* Sliders */}
              <div className="flex flex-col gap-3">
                {/* Beat Speed */}
                {settings.isBeating && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                      <span>{settings.language === 'zh' ? '搏动频率 (速度)' : 'Beating Tempo (Speed)'}</span>
                      <span className="text-pink-400 font-mono font-medium">{settings.beatSpeed.toFixed(1)}x</span>
                    </div>
                    <input
                      id="input-beat-speed"
                      type="range"
                      min="0.2"
                      max="2.5"
                      step="0.1"
                      value={settings.beatSpeed}
                      onChange={(e) => updateSetting('beatSpeed', parseFloat(e.target.value))}
                      className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}

                {/* Particle Count */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                    <span>{settings.language === 'zh' ? '粒子总数量' : 'Particle Count'}</span>
                    <span className="text-pink-400 font-mono font-medium">{settings.particleCount} px</span>
                  </div>
                  <input
                    id="input-particle-count"
                    type="range"
                    min="1000"
                    max="10000"
                    step="500"
                    value={settings.particleCount}
                    onChange={(e) => updateSetting('particleCount', parseInt(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Particle Size */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                    <span>{settings.language === 'zh' ? '粒子直径' : 'Particle Size'}</span>
                    <span className="text-pink-400 font-mono font-medium">{settings.particleSize.toFixed(1)} px</span>
                  </div>
                  <input
                    id="input-particle-size"
                    type="range"
                    min="0.4"
                    max="3.5"
                    step="0.1"
                    value={settings.particleSize}
                    onChange={(e) => updateSetting('particleSize', parseFloat(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Heart Scale */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                    <span>{settings.language === 'zh' ? '心脏轮廓缩放' : 'Heart Contour Scale'}</span>
                    <span className="text-pink-400 font-mono font-medium">{settings.heartScale.toFixed(2)}x</span>
                  </div>
                  <input
                    id="input-heart-scale"
                    type="range"
                    min="0.5"
                    max="1.8"
                    step="0.05"
                    value={settings.heartScale}
                    onChange={(e) => updateSetting('heartScale', parseFloat(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PHYSICS ENGINE */}
          {activeTab === 'physics' && (
            <div className="flex flex-col gap-4">
              {/* Interaction Modes */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-neutral-300 flex items-center justify-between">
                  <span>{settings.language === 'zh' ? '光标交互力场' : 'Cursor Force Fields'}</span>
                  <span className="text-[10px] text-pink-400/80 font-mono uppercase font-medium">
                    {settings.interactionMode === 'none' 
                      ? (settings.language === 'zh' ? '已关闭' : 'Disabled') 
                      : settings.interactionMode
                    }
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'repel', label: settings.language === 'zh' ? '排斥力场' : 'Repel Field' },
                    { id: 'attract', label: settings.language === 'zh' ? '引力磁吸' : 'Gravity Pull' },
                    { id: 'vortex', label: settings.language === 'zh' ? '星流漩涡' : 'Cosmic Vortex' },
                    { id: 'gravity_flow', label: settings.language === 'zh' ? '重力垂坠' : 'Downward Flow' },
                    { id: 'none', label: settings.language === 'zh' ? '关闭交互力场' : 'Disable Physics' },
                  ].map((mode) => (
                    <button
                      id={`interaction-btn-${mode.id}`}
                      key={mode.id}
                      onClick={() => handleModeChange(mode.id as InteractionMode)}
                      className={`py-1.5 px-2 rounded-lg text-xs transition-all font-medium border cursor-pointer ${
                        settings.interactionMode === mode.id
                          ? 'bg-pink-600 text-white border-pink-500 shadow-md shadow-pink-600/20'
                          : 'bg-neutral-900/50 hover:bg-neutral-900 text-neutral-400 border-neutral-900 hover:text-neutral-200'
                      } ${mode.id === 'none' ? 'col-span-2' : ''}`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Physics Sliders */}
              <div className="flex flex-col gap-3">
                {/* Interaction Radius */}
                {settings.interactionMode !== 'none' && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                      <span>{settings.language === 'zh' ? '力场作用范围' : 'Field Interaction Radius'}</span>
                      <span className="text-pink-400 font-mono font-medium">{settings.interactionRadius} px</span>
                    </div>
                    <input
                      id="input-interaction-radius"
                      type="range"
                      min="40"
                      max="250"
                      step="5"
                      value={settings.interactionRadius}
                      onChange={(e) => updateSetting('interactionRadius', parseInt(e.target.value))}
                      className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}

                {/* Gravity */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                    <span>{settings.language === 'zh' ? '物理重力拉扯' : 'Gravity Draining Force'}</span>
                    <span className="text-pink-400 font-mono font-medium">{settings.gravity.toFixed(2)} g</span>
                  </div>
                  <input
                    id="input-gravity"
                    type="range"
                    min="0"
                    max="1.5"
                    step="0.05"
                    value={settings.gravity}
                    onChange={(e) => updateSetting('gravity', parseFloat(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Spring Stiffness */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                    <span>{settings.language === 'zh' ? '回归引力 (弹性系数)' : 'Return Spring Stiffness'}</span>
                    <span className="text-pink-400 font-mono font-medium">{settings.springStiffness.toFixed(3)}</span>
                  </div>
                  <input
                    id="input-spring-stiffness"
                    type="range"
                    min="0.01"
                    max="0.15"
                    step="0.005"
                    value={settings.springStiffness}
                    onChange={(e) => updateSetting('springStiffness', parseFloat(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Damping */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                    <span>{settings.language === 'zh' ? '阻尼系数 (空气阻力)' : 'Damping (Air Friction)'}</span>
                    <span className="text-pink-400 font-mono font-medium">{settings.damping.toFixed(2)}</span>
                  </div>
                  <input
                    id="input-damping"
                    type="range"
                    min="0.88"
                    max="0.99"
                    step="0.01"
                    value={settings.damping}
                    onChange={(e) => updateSetting('damping', parseFloat(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Sparkle Twinkle Rate */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-300">
                    <span>{settings.language === 'zh' ? '粒子瞬态闪烁率' : 'Twinkle Sparkle Rate'}</span>
                    <span className="text-pink-400 font-mono font-medium">{(settings.sparkleRate * 10).toFixed(0)}%</span>
                  </div>
                  <input
                    id="input-sparkle-rate"
                    type="range"
                    min="0"
                    max="8"
                    step="0.5"
                    value={settings.sparkleRate}
                    onChange={(e) => updateSetting('sparkleRate', parseFloat(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: INFO & TIPS */}
          {activeTab === 'info' && (
            <div className="flex flex-col gap-3 text-xs text-neutral-400 bg-neutral-900/30 p-3 rounded-xl border border-neutral-900/60 leading-relaxed">
              <h3 className="font-semibold text-neutral-200 flex items-center gap-1">
                <HelpCircle className="w-4 h-4 text-pink-400" />
                <span>{settings.language === 'zh' ? '交互手势与物理玩法' : 'Interactive Controls & Guide'}</span>
              </h3>
              <ul className="list-disc pl-4 space-y-1.5 text-[11px]">
                {settings.language === 'zh' ? (
                  <>
                    <li>
                      <strong className="text-neutral-300">滑动光标：</strong>
                      移动鼠标或在触摸屏滑动，激活选中的交互力场（排斥、吸附或漩涡旋转粒子）。
                    </li>
                    <li>
                      <strong className="text-neutral-300">左键点击：</strong>
                      在画布任何位置轻点，将会爆发一次高能的「休克波力场脉冲」，将粒子向外爆破。
                    </li>
                    <li>
                      <strong className="text-neutral-300">自主搏动：</strong>
                      开关控制心脏是否根据真实的双窦性心率进行弹性脉动。
                    </li>
                    <li>
                      <strong className="text-neutral-300">参数调节：</strong>
                      提高「重力拉扯」可以模拟粒子像漏沙一样滑落；配合「回归引力」将呈现强烈的拉扯抗衡美学。
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <strong className="text-neutral-300">Cursor Movements:</strong>
                      Hover mouse or drag on a touchscreen to activate magnetic force fields (repel, attract, vortex).
                    </li>
                    <li>
                      <strong className="text-neutral-300">Left Clicking:</strong>
                      Click anywhere on the viewport to unleash a powerful outwards shockwave pulsing stardust away.
                    </li>
                    <li>
                      <strong className="text-neutral-300">Auto Beating:</strong>
                      Toggle biological double-pulse (lub-dub) motion modeled dynamically using medical heart rhythms.
                    </li>
                    <li>
                      <strong className="text-neutral-300">Physics Engine:</strong>
                      Unleash gravity to pull particles downward; adjust return strength to tune the aesthetic snap-back rate.
                    </li>
                  </>
                )}
              </ul>
              <div className="border-t border-neutral-900 pt-2.5 mt-1 flex items-center gap-1.5 justify-center text-[10px] text-neutral-500 font-mono">
                <span>Rendering via Canvas 2D Additive Blending</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
