import { useEffect, useRef } from "react";
import type { KeyStats } from "../../storage/statsStore";
import type { Settings } from "../settings/settingsTypes";
import type { VisualEcho } from "../../visual/visualTypes";
import { renderVisual } from "../../visual/visualEngine";

type EchoCanvasProps = {
  echoes: VisualEcho[];
  settings: Settings;
  stats: KeyStats;
};

export function EchoCanvas({ echoes, settings, stats }: EchoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let animationFrame = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = () => {
      try {
        renderVisual(
          context,
          {
            echoes,
            theme: settings.visualTheme,
            intensity: settings.visualIntensity,
            particleAmount: settings.particleAmount,
            showLabels: !settings.privacyMode,
            statsByCode: stats.byCode,
          },
          performance.now(),
        );
      } catch (error) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = "rgba(7, 9, 13, 0.96)";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = "rgba(235, 247, 255, 0.68)";
        context.font = "700 14px Inter, system-ui, sans-serif";
        context.fillText("Visual engine paused. Change theme or reset stats to resume.", 24, 36);
        console.error("Key Echoes visual render failed", error);
      }
      animationFrame = requestAnimationFrame(render);
    };

    resize();
    render();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, [echoes, settings.particleAmount, settings.privacyMode, settings.visualIntensity, settings.visualTheme, stats.byCode]);

  return <canvas ref={canvasRef} className="echo-canvas" aria-label="Key Echoes visualizer" />;
}
