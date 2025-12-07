"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
    AvatarConfig,
    AvatarStyle,
    AvatarShape,
    defaultConfig,
    colorPalettes,
    renderAvatar,
    exportAsPNG,
    exportAsWebP,
    copyToClipboard,
    getInitials,
} from "@/lib/avatar";

const styles: { value: AvatarStyle; label: string; icon: React.ReactNode }[] = [
    {
        value: "initials",
        label: "Initials",
        icon: <span className="text-base font-bold" style={{ fontFamily: "var(--font-space)" }}>Aa</span>
    },
    {
        value: "gradient",
        label: "Gradient",
        icon: (
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-cyan-400 to-fuchsia-500" />
        )
    },
    {
        value: "geometric",
        label: "Geometric",
        icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12,2 22,22 2,22" />
            </svg>
        )
    },
    {
        value: "pixel",
        label: "Pixel",
        icon: (
            <div className="grid grid-cols-3 gap-px w-4 h-4">
                {[0, 1, 0, 1, 0, 1, 0, 1, 0].map((filled, i) => (
                    <div key={i} className={`${filled ? 'bg-current' : 'bg-current/30'}`} />
                ))}
            </div>
        )
    },
    {
        value: "bauhaus",
        label: "Bauhaus",
        icon: (
            <div className="relative w-4 h-4">
                <div className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-red-500" />
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-blue-500" />
                <div className="absolute bottom-0 left-0.5 w-1.5 h-1.5 bg-yellow-500" />
            </div>
        )
    },
];

const shapes: { value: AvatarShape; label: string; icon: React.ReactNode }[] = [
    {
        value: "circle",
        label: "Circle",
        icon: <div className="w-4 h-4 rounded-full border-2 border-current" />
    },
    {
        value: "rounded",
        label: "Rounded",
        icon: <div className="w-4 h-4 rounded-md border-2 border-current" />
    },
    {
        value: "square",
        label: "Square",
        icon: <div className="w-4 h-4 border-2 border-current" />
    },
    {
        value: "hexagon",
        label: "Hexagon",
        icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12,2 22,7 22,17 12,22 2,17 2,7" />
            </svg>
        )
    },
];

const sizes = [64, 128, 256, 512];

const fonts = [
    { value: "var(--font-inter), system-ui, sans-serif", label: "Inter" },
    { value: "Georgia, serif", label: "Georgia" },
    { value: "var(--font-jetbrains), monospace", label: "JetBrains" },
    { value: "'Playfair Display', serif", label: "Playfair" },
    { value: "var(--font-space), sans-serif", label: "Space" },
];

// Section component for consistent styling
function Section({
    title,
    children,
    className = ""
}: {
    title: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`space-y-3 ${className}`}>
            <label className="text-sm font-medium text-text-primary flex items-center gap-2">
                {title}
            </label>
            {children}
        </div>
    );
}

export default function AvatarGenerator() {
    const [config, setConfig] = useState<AvatarConfig>(defaultConfig);
    const [copied, setCopied] = useState(false);
    const [activePalette, setActivePalette] = useState<keyof typeof colorPalettes>("vibrant");
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Render avatar when config changes
    useEffect(() => {
        if (canvasRef.current) {
            renderAvatar(canvasRef.current, { ...config, size: 512 });
        }
    }, [config]);

    const updateConfig = useCallback((updates: Partial<AvatarConfig>) => {
        setConfig(prev => ({ ...prev, ...updates }));
    }, []);

    const randomize = useCallback(() => {
        const palette = colorPalettes[activePalette];
        const randomGradient = palette[Math.floor(Math.random() * palette.length)] as [string, string];
        const randomStyle = styles[Math.floor(Math.random() * styles.length)].value;
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)].value;

        updateConfig({
            gradientColors: randomGradient,
            style: randomStyle,
            shape: randomShape,
            seed: Math.random().toString(36).substring(7),
        });
    }, [activePalette, updateConfig]);

    const handleCopy = async () => {
        if (canvasRef.current) {
            try {
                await copyToClipboard(canvasRef.current);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch (err) {
                console.error("Failed to copy:", err);
                // Fallback: try to copy as data URL
                try {
                    const dataUrl = canvasRef.current.toDataURL("image/png");
                    await navigator.clipboard.writeText(dataUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                } catch {
                    alert("Copy failed. Try using the PNG download instead.");
                }
            }
        }
    };

    const handleExport = (format: "png" | "webp") => {
        if (canvasRef.current) {
            const filename = `avatar-${config.size}px.${format}`;
            if (format === "png") {
                exportAsPNG(canvasRef.current, filename);
            } else {
                exportAsWebP(canvasRef.current, filename);
            }
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Preview Panel - Takes 2 columns on large screens */}
            <div className="lg:col-span-2 flex flex-col items-center gap-8">
                {/* Main Preview Card - Sin cuadros decorativos */}
                <div className="relative w-full max-w-sm">
                    {/* Glass card */}
                    <div className="glass rounded-2xl p-6 md:p-8">
                        {/* Preview container */}
                        <div className="relative flex justify-center">
                            {/* Glow effect behind canvas */}
                            <div
                                className="absolute inset-0 blur-3xl opacity-40 rounded-full animate-pulse-glow"
                                style={{
                                    background: `linear-gradient(135deg, ${config.gradientColors[0]}40, ${config.gradientColors[1]}40)`
                                }}
                            />

                            <canvas
                                ref={canvasRef}
                                className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 drop-shadow-2xl transition-transform duration-500 hover:scale-105"
                                style={{ imageRendering: config.style === "pixel" ? "pixelated" : "auto" }}
                            />
                        </div>

                        {/* Size Previews */}
                        <div className="flex items-end justify-center gap-4 mt-8 pt-6 border-t border-border-subtle">
                            {[64, 48, 32, 24].map((size) => (
                                <div key={size} className="flex flex-col items-center gap-2">
                                    <canvas
                                        className="border border-border-default rounded-md shadow-sm transition-transform duration-300 hover:scale-110"
                                        width={size}
                                        height={size}
                                        style={{
                                            width: size,
                                            height: size,
                                            imageRendering: config.style === "pixel" ? "pixelated" : "auto"
                                        }}
                                        ref={(el) => {
                                            if (el) renderAvatar(el, { ...config, size });
                                        }}
                                    />
                                    <span className="text-[10px] text-text-muted font-mono">{size}px</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 justify-center">
                    <button
                        onClick={handleCopy}
                        className="btn-secondary flex items-center gap-2 text-sm"
                    >
                        {copied ? (
                            <>
                                <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Copied!
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Copy
                            </>
                        )}
                    </button>

                    <button
                        onClick={() => handleExport("png")}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm text-white
                            bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400
                            transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:-translate-y-0.5"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        PNG
                    </button>

                    <button
                        onClick={() => handleExport("webp")}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm text-white
                            bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400
                            transition-all duration-300 hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:-translate-y-0.5"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        WebP
                    </button>

                    <button
                        onClick={randomize}
                        className="btn-primary flex items-center gap-2 text-sm group"
                    >
                        <svg className="w-4 h-4 transition-transform duration-500 group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Random
                    </button>
                </div>
            </div>

            {/* Controls Panel - Takes 3 columns on large screens */}
            <div className="lg:col-span-3 flex flex-col gap-6">
                {/* Text Input - Más claro y visible */}
                <Section title="Name / Text">
                    <div className="relative">
                        <input
                            type="text"
                            value={config.text}
                            onChange={(e) => updateConfig({ text: e.target.value, seed: e.target.value })}
                            placeholder="Enter name or initials..."
                            className="w-full px-4 py-3 rounded-lg text-sm
                                bg-bg-elevated border-2 border-border-strong
                                text-text-primary placeholder:text-text-muted
                                focus:outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20
                                transition-all duration-200"
                        />
                        <span
                            className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 rounded bg-accent-primary/20 text-accent-primary font-bold text-sm"
                            style={{ fontFamily: "var(--font-jetbrains)" }}
                        >
                            {getInitials(config.text)}
                        </span>
                    </div>
                </Section>

                {/* Style Selector - Sin recuadros */}
                <Section title="Style">
                    <div className="flex flex-wrap gap-3">
                        {styles.map(({ value, label, icon }) => (
                            <button
                                key={value}
                                onClick={() => updateConfig({ style: value })}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium 
                                    transition-all duration-200
                                    ${config.style === value
                                        ? "bg-accent-primary text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                                        : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                                    }`}
                            >
                                {icon}
                                <span>{label}</span>
                            </button>
                        ))}
                    </div>
                </Section>

                {/* Shape Selector - Sin recuadros */}
                <Section title="Shape">
                    <div className="flex flex-wrap gap-3">
                        {shapes.map(({ value, label, icon }) => (
                            <button
                                key={value}
                                onClick={() => updateConfig({ shape: value })}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium 
                                    transition-all duration-200
                                    ${config.shape === value
                                        ? "bg-accent-primary text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                                        : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                                    }`}
                            >
                                {icon}
                                <span>{label}</span>
                            </button>
                        ))}
                    </div>
                </Section>

                {/* Color Palette */}
                <Section title="Color Palette">
                    {/* Palette tabs */}
                    <div className="flex flex-wrap gap-2 mb-3">
                        {(Object.keys(colorPalettes) as Array<keyof typeof colorPalettes>).map((palette) => (
                            <button
                                key={palette}
                                onClick={() => setActivePalette(palette)}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize 
                                    transition-all duration-200
                                    ${activePalette === palette
                                        ? "bg-accent-primary text-white"
                                        : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                                    }`}
                            >
                                {palette}
                            </button>
                        ))}
                    </div>

                    {/* Color swatches - Más pequeños */}
                    <div className="flex flex-wrap gap-2">
                        {colorPalettes[activePalette].map((colors, i) => (
                            <button
                                key={i}
                                onClick={() => updateConfig({ gradientColors: colors as [string, string] })}
                                className={`w-8 h-8 rounded-lg transition-all duration-200
                                    hover:scale-110 active:scale-95
                                    ${config.gradientColors[0] === colors[0] && config.gradientColors[1] === colors[1]
                                        ? "ring-2 ring-white ring-offset-2 ring-offset-bg-primary scale-110"
                                        : ""
                                    }`}
                                style={{
                                    background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
                                }}
                                title={`${colors[0]} → ${colors[1]}`}
                            />
                        ))}
                    </div>
                </Section>

                {/* Size Selector - Sin recuadros */}
                <Section title={`Export Size: ${config.size}px`}>
                    <div className="flex flex-wrap gap-2">
                        {sizes.map((size) => (
                            <button
                                key={size}
                                onClick={() => updateConfig({ size })}
                                className={`px-4 py-2 rounded-lg text-sm font-mono font-medium 
                                    transition-all duration-200
                                    ${config.size === size
                                        ? "bg-accent-primary text-white"
                                        : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                                    }`}
                            >
                                {size}px
                            </button>
                        ))}
                    </div>
                </Section>

                {/* Font Selector (only for initials) - Sin recuadros */}
                {config.style === "initials" && (
                    <Section title="Font Family">
                        <div className="flex flex-wrap gap-2">
                            {fonts.map(({ value, label }) => (
                                <button
                                    key={value}
                                    onClick={() => updateConfig({ fontFamily: value })}
                                    className={`px-3 py-2 rounded-lg text-sm transition-all duration-200
                                        ${config.fontFamily === value
                                            ? "bg-accent-primary text-white"
                                            : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                                        }`}
                                    style={{ fontFamily: value }}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </Section>
                )}

                {/* Border Options */}
                <Section title={`Border Width: ${config.borderWidth}px`}>
                    <input
                        type="range"
                        min="0"
                        max="20"
                        value={config.borderWidth}
                        onChange={(e) => updateConfig({ borderWidth: parseInt(e.target.value) })}
                        className="w-full"
                    />

                    {config.borderWidth > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                            {["#ffffff", "#000000", "#06b6d4", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#d946ef"].map((color) => (
                                <button
                                    key={color}
                                    onClick={() => updateConfig({ borderColor: color })}
                                    className={`w-7 h-7 rounded-md transition-all duration-200 
                                        hover:scale-110 active:scale-95
                                        ${config.borderColor === color
                                            ? "ring-2 ring-white ring-offset-2 ring-offset-bg-primary scale-110"
                                            : ""
                                        }`}
                                    style={{ backgroundColor: color }}
                                    title={color}
                                />
                            ))}
                        </div>
                    )}
                </Section>
            </div>
        </div>
    );
}