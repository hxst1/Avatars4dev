// Avatar generation utilities

export type AvatarStyle = "initials" | "gradient" | "geometric" | "pixel" | "bauhaus";
export type AvatarShape = "circle" | "square" | "rounded" | "hexagon";

export interface AvatarConfig {
    text: string;
    style: AvatarStyle;
    shape: AvatarShape;
    size: number;
    backgroundColor: string;
    gradientColors: [string, string];
    textColor: string;
    fontSize: number;
    fontFamily: string;
    borderWidth: number;
    borderColor: string;
    seed: string;
}

export const defaultConfig: AvatarConfig = {
    text: "AB",
    style: "initials",
    shape: "circle",
    size: 256,
    backgroundColor: "#06b6d4",
    gradientColors: ["#06b6d4", "#d946ef"],
    textColor: "#ffffff",
    fontSize: 0.4, // Relative to size
    fontFamily: "var(--font-inter), system-ui, sans-serif",
    borderWidth: 0,
    borderColor: "#ffffff",
    seed: "",
};

// Color palettes - Enhanced with more variety
export const colorPalettes = {
    vibrant: [
        ["#ff6b6b", "#feca57"],
        ["#5f27cd", "#48dbfb"],
        ["#ff9ff3", "#feca57"],
        ["#00d2d3", "#54a0ff"],
        ["#1dd1a1", "#feca57"],
        ["#ff6b6b", "#ee5a24"],
        ["#6c5ce7", "#a29bfe"],
        ["#fd79a8", "#fdcb6e"],
    ],
    pastel: [
        ["#a8e6cf", "#dcedc1"],
        ["#ffd3a5", "#ffc1c1"],
        ["#c1c1ff", "#e1c1ff"],
        ["#b5ead7", "#c7ceea"],
        ["#ffeaa7", "#fab1a0"],
        ["#dfe6e9", "#b2bec3"],
        ["#fd79a8", "#ffeaa7"],
        ["#74b9ff", "#a29bfe"],
    ],
    dark: [
        ["#2d3436", "#636e72"],
        ["#0c0c0c", "#434343"],
        ["#1a1a2e", "#16213e"],
        ["#0f0f0f", "#232323"],
        ["#2c3e50", "#34495e"],
        ["#1e272e", "#485460"],
        ["#0a0a0a", "#1a1a1a"],
        ["#141414", "#282828"],
    ],
    sunset: [
        ["#f093fb", "#f5576c"],
        ["#4facfe", "#00f2fe"],
        ["#43e97b", "#38f9d7"],
        ["#fa709a", "#fee140"],
        ["#a8edea", "#fed6e3"],
        ["#ff9a9e", "#fecfef"],
        ["#ffecd2", "#fcb69f"],
        ["#667eea", "#764ba2"],
    ],
    ocean: [
        ["#2193b0", "#6dd5ed"],
        ["#0f2027", "#2c5364"],
        ["#000046", "#1cb5e0"],
        ["#00c6ff", "#0072ff"],
        ["#1a2980", "#26d0ce"],
        ["#4568dc", "#b06ab3"],
        ["#0083B0", "#00B4DB"],
        ["#005c97", "#363795"],
    ],
    neon: [
        ["#06b6d4", "#d946ef"],
        ["#8b5cf6", "#06b6d4"],
        ["#f43f5e", "#fb923c"],
        ["#10b981", "#06b6d4"],
        ["#d946ef", "#f43f5e"],
        ["#fbbf24", "#f43f5e"],
        ["#8b5cf6", "#f43f5e"],
        ["#06b6d4", "#10b981"],
    ],
};

// Seeded random number generator
function seededRandom(seed: string): () => number {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        const char = seed.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }

    return function () {
        hash = Math.sin(hash) * 10000;
        return hash - Math.floor(hash);
    };
}

// Get initials from text
export function getInitials(text: string, maxLength: number = 2): string {
    if (!text) return "?";

    const words = text.trim().split(/\s+/);
    if (words.length === 1) {
        return text.slice(0, maxLength).toUpperCase();
    }

    return words
        .slice(0, maxLength)
        .map(word => word[0])
        .join("")
        .toUpperCase();
}

// Generate unique gradient based on seed
export function generateGradientFromSeed(seed: string): [string, string] {
    const random = seededRandom(seed || "default");
    const allGradients = Object.values(colorPalettes).flat();
    const index = Math.floor(random() * allGradients.length);
    return allGradients[index] as [string, string];
}

// Generate geometric pattern - FIXED: Better visibility with higher contrast
function generateGeometricPattern(
    ctx: CanvasRenderingContext2D,
    size: number,
    seed: string,
    colors: [string, string]
): void {
    const random = seededRandom(seed || "default");
    const gridSize = 5;
    const cellSize = size / gridSize;

    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    // Draw geometric shapes with HIGHER OPACITY for visibility
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";

    for (let x = 0; x < gridSize; x++) {
        for (let y = 0; y < gridSize; y++) {
            // Mirror horizontally for symmetry
            const mirrorX = gridSize - 1 - x;
            const shouldDraw = random() > 0.4; // Increased chance to draw

            if (shouldDraw && x <= Math.floor(gridSize / 2)) {
                const shapeType = Math.floor(random() * 4);
                const cx = x * cellSize;
                const cy = y * cellSize;
                const mcx = mirrorX * cellSize;

                switch (shapeType) {
                    case 0: // Circle
                        ctx.beginPath();
                        ctx.arc(cx + cellSize / 2, cy + cellSize / 2, cellSize / 2.5, 0, Math.PI * 2);
                        ctx.fill();
                        if (x !== mirrorX) {
                            ctx.beginPath();
                            ctx.arc(mcx + cellSize / 2, cy + cellSize / 2, cellSize / 2.5, 0, Math.PI * 2);
                            ctx.fill();
                        }
                        break;
                    case 1: // Square
                        ctx.fillRect(cx + cellSize * 0.15, cy + cellSize * 0.15, cellSize * 0.7, cellSize * 0.7);
                        if (x !== mirrorX) {
                            ctx.fillRect(mcx + cellSize * 0.15, cy + cellSize * 0.15, cellSize * 0.7, cellSize * 0.7);
                        }
                        break;
                    case 2: // Triangle
                        ctx.beginPath();
                        ctx.moveTo(cx + cellSize / 2, cy + cellSize * 0.15);
                        ctx.lineTo(cx + cellSize * 0.85, cy + cellSize * 0.85);
                        ctx.lineTo(cx + cellSize * 0.15, cy + cellSize * 0.85);
                        ctx.closePath();
                        ctx.fill();
                        if (x !== mirrorX) {
                            ctx.beginPath();
                            ctx.moveTo(mcx + cellSize / 2, cy + cellSize * 0.15);
                            ctx.lineTo(mcx + cellSize * 0.85, cy + cellSize * 0.85);
                            ctx.lineTo(mcx + cellSize * 0.15, cy + cellSize * 0.85);
                            ctx.closePath();
                            ctx.fill();
                        }
                        break;
                    case 3: // Diamond
                        ctx.beginPath();
                        ctx.moveTo(cx + cellSize / 2, cy + cellSize * 0.1);
                        ctx.lineTo(cx + cellSize * 0.9, cy + cellSize / 2);
                        ctx.lineTo(cx + cellSize / 2, cy + cellSize * 0.9);
                        ctx.lineTo(cx + cellSize * 0.1, cy + cellSize / 2);
                        ctx.closePath();
                        ctx.fill();
                        if (x !== mirrorX) {
                            ctx.beginPath();
                            ctx.moveTo(mcx + cellSize / 2, cy + cellSize * 0.1);
                            ctx.lineTo(mcx + cellSize * 0.9, cy + cellSize / 2);
                            ctx.lineTo(mcx + cellSize / 2, cy + cellSize * 0.9);
                            ctx.lineTo(mcx + cellSize * 0.1, cy + cellSize / 2);
                            ctx.closePath();
                            ctx.fill();
                        }
                        break;
                }
            }
        }
    }

    // Add a second layer with different opacity for more depth
    ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    const random2 = seededRandom(seed + "layer2");

    for (let x = 0; x < gridSize; x++) {
        for (let y = 0; y < gridSize; y++) {
            const mirrorX = gridSize - 1 - x;
            const shouldDraw = random2() > 0.6;

            if (shouldDraw && x <= Math.floor(gridSize / 2)) {
                const cx = x * cellSize;
                const cy = y * cellSize;
                const mcx = mirrorX * cellSize;

                ctx.beginPath();
                ctx.arc(cx + cellSize / 2, cy + cellSize / 2, cellSize / 4, 0, Math.PI * 2);
                ctx.fill();
                if (x !== mirrorX) {
                    ctx.beginPath();
                    ctx.arc(mcx + cellSize / 2, cy + cellSize / 2, cellSize / 4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }
}

// Generate pixel art pattern
function generatePixelPattern(
    ctx: CanvasRenderingContext2D,
    size: number,
    seed: string,
    colors: [string, string]
): void {
    const random = seededRandom(seed || "default");
    const gridSize = 8;
    const cellSize = size / gridSize;

    // Background
    ctx.fillStyle = colors[1];
    ctx.fillRect(0, 0, size, size);

    // Generate symmetric pixel pattern
    const pixels: boolean[][] = [];
    for (let x = 0; x < Math.ceil(gridSize / 2); x++) {
        pixels[x] = [];
        for (let y = 0; y < gridSize; y++) {
            pixels[x][y] = random() > 0.5;
        }
    }

    ctx.fillStyle = colors[0];
    for (let x = 0; x < gridSize; x++) {
        for (let y = 0; y < gridSize; y++) {
            const sourceX = x < gridSize / 2 ? x : gridSize - 1 - x;
            if (pixels[sourceX]?.[y]) {
                ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            }
        }
    }
}

// Generate Bauhaus-style pattern
function generateBauhausPattern(
    ctx: CanvasRenderingContext2D,
    size: number,
    seed: string,
    colors: [string, string]
): void {
    const random = seededRandom(seed || "default");

    // Background
    ctx.fillStyle = "#faf9f6";
    ctx.fillRect(0, 0, size, size);

    const bauhausColors = [colors[0], colors[1], "#1a1a1a", "#f5f5dc"];
    const numShapes = 4 + Math.floor(random() * 3);

    for (let i = 0; i < numShapes; i++) {
        const color = bauhausColors[Math.floor(random() * bauhausColors.length)];
        ctx.fillStyle = color;

        const shapeType = Math.floor(random() * 4);
        const x = random() * size * 0.8;
        const y = random() * size * 0.8;
        const shapeSize = size * (0.2 + random() * 0.4);

        switch (shapeType) {
            case 0: // Circle
                ctx.beginPath();
                ctx.arc(x + shapeSize / 2, y + shapeSize / 2, shapeSize / 2, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 1: // Rectangle
                ctx.fillRect(x, y, shapeSize, shapeSize * (0.5 + random() * 0.5));
                break;
            case 2: // Triangle
                ctx.beginPath();
                ctx.moveTo(x + shapeSize / 2, y);
                ctx.lineTo(x + shapeSize, y + shapeSize);
                ctx.lineTo(x, y + shapeSize);
                ctx.closePath();
                ctx.fill();
                break;
            case 3: // Half circle
                ctx.beginPath();
                ctx.arc(x + shapeSize / 2, y + shapeSize / 2, shapeSize / 2, 0, Math.PI);
                ctx.fill();
                break;
        }
    }
}

// Apply shape mask
function applyShapeMask(
    ctx: CanvasRenderingContext2D,
    shape: AvatarShape,
    size: number
): void {
    ctx.globalCompositeOperation = "destination-in";
    ctx.beginPath();

    switch (shape) {
        case "circle":
            ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
            break;
        case "square":
            ctx.rect(0, 0, size, size);
            break;
        case "rounded":
            const radius = size * 0.15;
            ctx.moveTo(radius, 0);
            ctx.lineTo(size - radius, 0);
            ctx.quadraticCurveTo(size, 0, size, radius);
            ctx.lineTo(size, size - radius);
            ctx.quadraticCurveTo(size, size, size - radius, size);
            ctx.lineTo(radius, size);
            ctx.quadraticCurveTo(0, size, 0, size - radius);
            ctx.lineTo(0, radius);
            ctx.quadraticCurveTo(0, 0, radius, 0);
            break;
        case "hexagon":
            const b = size / 4;
            ctx.moveTo(size / 2, 0);
            ctx.lineTo(size, b);
            ctx.lineTo(size, size - b);
            ctx.lineTo(size / 2, size);
            ctx.lineTo(0, size - b);
            ctx.lineTo(0, b);
            break;
    }

    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
}

// Resolve CSS variables to actual font values for canvas
function resolveFontFamily(fontFamily: string): string {
    // Map CSS variable names to actual font values
    const fontMap: Record<string, string> = {
        "var(--font-inter), system-ui, sans-serif": "Inter, system-ui, sans-serif",
        "var(--font-jetbrains), monospace": "JetBrains Mono, monospace",
        "var(--font-space), sans-serif": "Space Grotesk, sans-serif",
        "Georgia, serif": "Georgia, serif",
        "'Playfair Display', serif": "Playfair Display, serif",
    };

    return fontMap[fontFamily] || fontFamily.replace(/var\([^)]+\),?\s*/g, "");
}

// Main render function
export function renderAvatar(
    canvas: HTMLCanvasElement,
    config: AvatarConfig
): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { size, style, shape, text, gradientColors, textColor, fontSize, fontFamily, borderWidth, borderColor, seed } = config;

    canvas.width = size;
    canvas.height = size;

    // Clear canvas
    ctx.clearRect(0, 0, size, size);

    // Use text as seed if no seed provided
    const effectiveSeed = seed || text || "avatar";

    switch (style) {
        case "initials":
            // Gradient background
            const gradient = ctx.createLinearGradient(0, 0, size, size);
            gradient.addColorStop(0, gradientColors[0]);
            gradient.addColorStop(1, gradientColors[1]);
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, size, size);

            // Text
            const initials = getInitials(text);
            const resolvedFont = resolveFontFamily(fontFamily);
            ctx.fillStyle = textColor;
            ctx.font = `600 ${size * fontSize}px ${resolvedFont}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(initials, size / 2, size / 2 + size * 0.02);
            break;

        case "gradient":
            const gradColors = generateGradientFromSeed(effectiveSeed);
            const grad = ctx.createLinearGradient(0, 0, size, size);
            grad.addColorStop(0, gradColors[0]);
            grad.addColorStop(1, gradColors[1]);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);
            break;

        case "geometric":
            generateGeometricPattern(ctx, size, effectiveSeed, gradientColors);
            break;

        case "pixel":
            generatePixelPattern(ctx, size, effectiveSeed, gradientColors);
            break;

        case "bauhaus":
            generateBauhausPattern(ctx, size, effectiveSeed, gradientColors);
            break;
    }

    // Apply shape mask
    if (shape !== "square") {
        applyShapeMask(ctx, shape, size);
    }

    // Draw border
    if (borderWidth > 0) {
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = borderWidth;
        ctx.beginPath();

        switch (shape) {
            case "circle":
                ctx.arc(size / 2, size / 2, size / 2 - borderWidth / 2, 0, Math.PI * 2);
                break;
            case "square":
                ctx.rect(borderWidth / 2, borderWidth / 2, size - borderWidth, size - borderWidth);
                break;
            case "rounded":
                const radius = size * 0.15;
                const bw = borderWidth / 2;
                ctx.moveTo(radius + bw, bw);
                ctx.lineTo(size - radius - bw, bw);
                ctx.quadraticCurveTo(size - bw, bw, size - bw, radius + bw);
                ctx.lineTo(size - bw, size - radius - bw);
                ctx.quadraticCurveTo(size - bw, size - bw, size - radius - bw, size - bw);
                ctx.lineTo(radius + bw, size - bw);
                ctx.quadraticCurveTo(bw, size - bw, bw, size - radius - bw);
                ctx.lineTo(bw, radius + bw);
                ctx.quadraticCurveTo(bw, bw, radius + bw, bw);
                break;
            case "hexagon":
                const b = size / 4;
                const hw = borderWidth / 2;
                ctx.moveTo(size / 2, hw);
                ctx.lineTo(size - hw, b);
                ctx.lineTo(size - hw, size - b);
                ctx.lineTo(size / 2, size - hw);
                ctx.lineTo(hw, size - b);
                ctx.lineTo(hw, b);
                break;
        }

        ctx.closePath();
        ctx.stroke();
    }
}

// Export functions
export function exportAsPNG(canvas: HTMLCanvasElement, filename: string = "avatar.png"): void {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
}

export function exportAsWebP(canvas: HTMLCanvasElement, filename: string = "avatar.webp"): void {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/webp", 0.95);
    link.click();
}

export async function copyToClipboard(canvas: HTMLCanvasElement): Promise<void> {
    return new Promise((resolve, reject) => {
        canvas.toBlob(async (blob) => {
            if (blob) {
                try {
                    // Check if ClipboardItem is supported
                    if (typeof ClipboardItem !== 'undefined') {
                        await navigator.clipboard.write([
                            new ClipboardItem({ "image/png": blob })
                        ]);
                        resolve();
                    } else {
                        // Fallback for browsers that don't support ClipboardItem
                        reject(new Error("ClipboardItem not supported"));
                    }
                } catch (err) {
                    reject(err);
                }
            } else {
                reject(new Error("Failed to create blob"));
            }
        }, "image/png");
    });
}

export function getDataURL(canvas: HTMLCanvasElement, format: "png" | "webp" = "png"): string {
    return canvas.toDataURL(`image/${format}`, format === "webp" ? 0.95 : undefined);
}