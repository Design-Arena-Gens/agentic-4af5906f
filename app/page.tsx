"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { nanoid } from "nanoid";

type SceneTone = "Intro" | "Story" | "Tutorial" | "CallToAction";

type Scene = {
  id: string;
  title: string;
  subtitle: string;
  duration: number;
  background: string;
  textColor: string;
  tone: SceneTone;
};

const palette = [
  "#0b1220",
  "#101f3b",
  "#1a374d",
  "#2a4b7c",
  "#7734c5",
  "#b83280",
  "#f24b78",
  "#ff905c",
  "#0d695b",
  "#1271c4"
];

const toneCopy: Record<SceneTone, string> = {
  Intro: "Hook das Interesse & stelle dein Versprechen vor.",
  Story: "Erzähle eine passende Story oder liefere Kontext.",
  Tutorial: "Gib konkrete Tipps, Schritte oder Erklärungen.",
  CallToAction:
    "Fordere die Zuschauer:innen zu einer Aktion auf (Abo, Klick, Kommentar)."
};

const defaultScenes: Scene[] = [
  {
    id: nanoid(),
    title: "Viral in 60 Sekunden",
    subtitle: "So bekommst du deine ersten 1.000 Abonnenten",
    duration: 6,
    background: "#2a4b7c",
    textColor: "#f9fcff",
    tone: "Intro"
  },
  {
    id: nanoid(),
    title: "Setze auf Serien",
    subtitle: "Formate, die wiederkehren, steigern deine Watchtime massiv.",
    duration: 7,
    background: "#0d695b",
    textColor: "#f9fcff",
    tone: "Tutorial"
  },
  {
    id: nanoid(),
    title: "Call-To-Action",
    subtitle: "Abonniere für mehr Growth-Hacks & teile das Video mit dem Team.",
    duration: 5,
    background: "#b83280",
    textColor: "#fff0f7",
    tone: "CallToAction"
  }
];

function drawSceneOnCanvas(canvas: HTMLCanvasElement, scene: Scene) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const { width, height } = canvas;
  ctx.fillStyle = scene.background;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  for (let i = -height; i < height; i += 140) {
    ctx.beginPath();
    ctx.ellipse(width * 0.75, i, 220, 220, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = scene.textColor;
  ctx.font = "bold 66px 'Inter', sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  const paddingX = 120;
  const paddingY = 160;

  const wrapText = (
    text: string,
    maxWidth: number,
    lineHeight: number,
    offsetY: number,
    font: string
  ) => {
    ctx.font = font;
    const words = text.split(" ");
    const lines: string[] = [];
    let currentLine = "";
    for (const word of words) {
      const testLine = currentLine.length === 0 ? word : `${currentLine} ${word}`;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }
    lines.forEach((line, index) => {
      ctx.fillText(line, paddingX, offsetY + index * lineHeight);
    });
    return lines.length * lineHeight;
  };

  const titleHeight = wrapText(
    scene.title,
    width - paddingX * 2,
    78,
    paddingY,
    "800 66px 'Inter', sans-serif"
  );

  wrapText(
    scene.subtitle,
    width - paddingX * 2,
    48,
    paddingY + titleHeight + 24,
    "500 36px 'Inter', sans-serif"
  );

  ctx.fillStyle = `${scene.textColor}40`;
  ctx.font = "600 28px 'Inter', sans-serif";
  ctx.fillText(`Dauer: ${scene.duration.toFixed(1)}s`, paddingX, height - 200);
  ctx.fillText(`Ton: ${scene.tone}`, paddingX, height - 150);
}

function waitFor(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function Home() {
  const [projectTitle, setProjectTitle] = useState("YouTube Growth Hack");
  const [projectHook, setProjectHook] = useState(
    "Wie du mit nur 3 Videos pro Woche eine loyale Community aufbaust."
  );
  const [targetAudience, setTargetAudience] = useState(
    "Marketing Manager:innen und Creator, die schnell Reichweite aufbauen wollen."
  );
  const [callToAction, setCallToAction] = useState(
    "Abonniere den Kanal, wenn du jede Woche Growth-Hacks möchtest."
  );
  const [scenes, setScenes] = useState<Scene[]>(defaultScenes);
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(
    defaultScenes[0]?.id ?? null
  );
  const [isRendering, setIsRendering] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const totalDuration = useMemo(
    () => scenes.reduce((sum, scene) => sum + scene.duration, 0),
    [scenes]
  );

  const currentScene = useMemo(
    () => scenes.find((scene) => scene.id === selectedSceneId) ?? scenes.at(0),
    [scenes, selectedSceneId]
  );

  const updateScene = useCallback(
    (id: string, patch: Partial<Scene>) => {
      setScenes((prev) =>
        prev.map((scene) => (scene.id === id ? { ...scene, ...patch } : scene))
      );
    },
    [setScenes]
  );

  const addScene = useCallback(() => {
    setScenes((prev) => {
      const newScene: Scene = {
        id: nanoid(),
        title: "Neuer Abschnitt",
        subtitle: "Erzähle hier deine Story oder gib konkrete Tipps.",
        duration: 6,
        background: palette[Math.floor(Math.random() * palette.length)],
        textColor: "#f3f8fe",
        tone: "Story"
      };
      return [...prev, newScene];
    });
  }, []);

  const removeScene = useCallback(
    (id: string) => {
      setScenes((prev) => prev.filter((scene) => scene.id !== id));
      if (selectedSceneId === id) {
        setSelectedSceneId((prev) => {
          const fallback = scenes.find((scene) => scene.id !== id);
          return fallback?.id ?? null;
        });
      }
    },
    [selectedSceneId, scenes]
  );

  const duplicateScene = useCallback((scene: Scene) => {
    setScenes((prev) => {
      const index = prev.findIndex((item) => item.id === scene.id);
      if (index === -1) {
        return prev;
      }
      const copy: Scene = {
        ...scene,
        id: nanoid(),
        title: `${scene.title} (Copy)`
      };
      const nextScenes = [...prev];
      nextScenes.splice(index + 1, 0, copy);
      return nextScenes;
    });
  }, []);

  const moveScene = useCallback(
    (scene: Scene, direction: -1 | 1) => {
      setScenes((prev) => {
        const index = prev.findIndex((item) => item.id === scene.id);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= prev.length) {
          return prev;
        }
        const reordered = [...prev];
        const [removed] = reordered.splice(index, 1);
        reordered.splice(target, 0, removed);
        return reordered;
      });
    },
    []
  );

  const renderPreview = useCallback(() => {
    if (canvasRef.current && currentScene) {
      drawSceneOnCanvas(canvasRef.current, currentScene);
    }
  }, [currentScene]);

  useEffect(() => {
    renderPreview();
  }, [renderPreview]);

  const handleRenderVideo = useCallback(async () => {
    if (!canvasRef.current || scenes.length === 0) {
      return;
    }

    const canvas = canvasRef.current;
    canvas.width = 1280;
    canvas.height = 720;

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 6_500_000
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    const recordingStopped = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = (event) => reject(event.error);
    });

    setIsRendering(true);
    setVideoUrl(null);

    recorder.start();

    for (const scene of scenes) {
      drawSceneOnCanvas(canvas, scene);
      await waitFor(scene.duration * 1000);
    }

    recorder.stop();
    await recordingStopped;

    const blob = new Blob(chunks, { type: mimeType });
    const url = URL.createObjectURL(blob);
    setVideoUrl(url);
    setIsRendering(false);
  }, [scenes]);

  const narrative = useMemo(() => {
    return scenes
      .map((scene, index) => {
        const prefix = index === 0 ? "Hook" : `Szene ${index}`;
        const cadence =
          scene.tone === "CallToAction"
            ? "Wirf eine prägnante, energiegeladene Frage in den Raum."
            : scene.tone === "Tutorial"
            ? "Liefere möglichst konkrete Handlungsschritte."
            : "Bleib lebendig und wechsle das Tempo, um Aufmerksamkeit zu halten.";
        return `${prefix} (${scene.duration.toFixed(
          1
        )}s): ${scene.title}. ${scene.subtitle} ${cadence}`;
      })
      .join("\n");
  }, [scenes]);

  const shotList = useMemo(() => {
    return scenes.map((scene, index) => ({
      id: scene.id,
      label:
        index === 0
          ? "Cold Open"
          : scene.tone === "CallToAction"
          ? "Outro CTA"
          : `Beat ${index}`,
      duration: scene.duration,
      suggestion:
        scene.tone === "Intro"
          ? "Nutze ein dynamisches Close-Up mit schneller Kamera- Bewegung."
          : scene.tone === "Story"
          ? "B-Roll mit authentischen Situationen, weiche Zooms."
          : scene.tone === "Tutorial"
          ? "Screen-Recording oder heroische Over-the-Shoulder Shots."
          : "Zeig dein Gesicht, halte Blickkontakt, blende Social Proof ein."
    }));
  }, [scenes]);

  return (
    <>
      <section className="hero">
        <div className="badge">Agentic Video Studio</div>
        <h1>Erstelle dein vollständiges YouTube-Video</h1>
        <p>
          Plane Hook, Story und Call-To-Action, rendere automatisch Slides als
          Video und exportiere dein Skript, um in Minuten veröffentlichen zu
          können.
        </p>
      </section>

      <div className="grid two-column">
        <section className="panel">
          <h2>Projekt-Setup</h2>

          <div className="grid" style={{ gap: 18 }}>
            <div className="input-group">
              <label>Videotitel</label>
              <input
                className="input"
                value={projectTitle}
                onChange={(event) => setProjectTitle(event.target.value)}
                placeholder="Titel deines Videos"
              />
            </div>
            <div className="input-group">
              <label>Hook / Value Proposition</label>
              <textarea
                value={projectHook}
                onChange={(event) => setProjectHook(event.target.value)}
                placeholder="Was macht dein Video einzigartig?"
              />
            </div>
            <div className="input-group">
              <label>Zielgruppe</label>
              <textarea
                value={targetAudience}
                onChange={(event) => setTargetAudience(event.target.value)}
                placeholder="Wen willst du erreichen?"
              />
            </div>
            <div className="input-group">
              <label>Call-To-Action</label>
              <input
                className="input"
                value={callToAction}
                onChange={(event) => setCallToAction(event.target.value)}
                placeholder="Was sollen Zuschauer:innen als nächstes tun?"
              />
            </div>
          </div>

          <div className="divider" />

          <div className="stats">
            <div className="stats-item">
              <span>Gesamtdauer</span>

              <strong>{totalDuration.toFixed(1)} Sekunden</strong>
            </div>
            <div className="stats-item">
              <span>Szenen</span>
              <strong>{scenes.length}</strong>
            </div>
          </div>

          <button className="button" style={{ marginTop: 24 }} onClick={addScene}>
            Neue Szene hinzufügen
          </button>
        </section>

        <section className="panel">
          <h2>Live-Vorschau & Rendering</h2>
          <div className="canvas-wrapper">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              style={{ width: "100%", display: "block" }}
            />
            <div className="canvas-overlay" />
          </div>
          <div className="video-preview">
            <button
              className="button"
              onClick={handleRenderVideo}
              disabled={isRendering || scenes.length === 0}
            >
              {isRendering ? "Render läuft ..." : "Video als WebM rendern"}
            </button>
            {videoUrl && (
              <>
                <video controls src={videoUrl} />
                <a className="button secondary" href={videoUrl} download="youtube-video.webm">
                  Download WebM
                </a>
              </>
            )}
          </div>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 32 }}>
        <section className="panel">
          <h2>Storyboard & Szenensteuerung</h2>
          <div className="grid" style={{ gap: 18 }}>
            {scenes.map((scene, index) => (
              <div
                key={scene.id}
                className="scene-card"
                style={{
                  borderColor:
                    scene.id === currentScene?.id
                      ? "rgba(62, 199, 255, 0.7)"
                      : "rgba(255, 255, 255, 0.06)"
                }}
              >
                <div className="scene-header">
                  <div>
                    <strong>
                      Szene {index + 1}: {scene.title}
                    </strong>
                    <div className="muted">{toneCopy[scene.tone]}</div>
                  </div>
                  <div className="scene-actions">
                    <button
                      className="button secondary"
                      onClick={() => {
                        setSelectedSceneId(scene.id);
                        drawSceneOnCanvas(canvasRef.current!, scene);
                      }}
                    >
                      Anzeigen
                    </button>
                    <button
                      className="button secondary"
                      onClick={() => duplicateScene(scene)}
                    >
                      Duplizieren
                    </button>
                  </div>
                </div>

                <div className="input-group">
                  <label>Titel</label>
                  <input
                    className="input"
                    value={scene.title}
                    onChange={(event) =>
                      updateScene(scene.id, { title: event.target.value })
                    }
                  />
                </div>
                <div className="input-group">
                  <label>Untertitel / Stichpunkte</label>
                  <textarea
                    value={scene.subtitle}
                    onChange={(event) =>
                      updateScene(scene.id, { subtitle: event.target.value })
                    }
                  />
                </div>
                <div className="input-group">
                  <label>Dauer (Sekunden)</label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    step={0.5}
                    value={scene.duration}
                    onChange={(event) =>
                      updateScene(scene.id, {
                        duration: Math.max(1, Number(event.target.value))
                      })
                    }
                  />
                </div>

                <div className="input-group">
                  <label>Tonlage</label>
                  <select
                    value={scene.tone}
                    onChange={(event) =>
                      updateScene(scene.id, { tone: event.target.value as SceneTone })
                    }
                  >
                    <option value="Intro">Intro & Hook</option>
                    <option value="Story">Storytelling</option>
                    <option value="Tutorial">How-To / Tutorial</option>
                    <option value="CallToAction">Call-To-Action</option>
                  </select>
                </div>

                <div className="color-row">
                  {palette.map((color) => {
                    const isSelected = scene.background === color;
                    return (
                      <button
                        key={color}
                        className={`swatch${isSelected ? " selected" : ""}`}
                        style={{ background: color }}
                        onClick={() => updateScene(scene.id, { background: color })}
                        aria-label={`Background ${color}`}
                        type="button"
                      />
                    );
                  })}
                </div>

                <div className="scene-actions">
                  <button
                    className="button secondary"
                    onClick={() => moveScene(scene, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button
                    className="button secondary"
                    onClick={() => moveScene(scene, 1)}
                    disabled={index === scenes.length - 1}
                  >
                    ↓
                  </button>
                  <button className="button secondary" onClick={() => removeScene(scene.id)}>
                    Löschen
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid two-column" style={{ marginTop: 32 }}>
        <section className="panel">
          <h2>Skript</h2>
          <p className="muted">
            Nutze diese Narrative als Teleprompter oder Grundlage für AI Voice
            Over.
          </p>
          <textarea
            value={narrative}
            readOnly
            style={{ minHeight: 300, marginTop: 12, background: "rgba(7,13,23,0.75)" }}
          />
        </section>

        <section className="panel">
          <h2>Shot-Liste</h2>
          <p className="muted">
            Richtlinien für B-Roll, Kameraeinstellungen und Timing je Szene.
          </p>
          <div className="grid" style={{ gap: 12, marginTop: 16 }}>
            {shotList.map((shot) => (
              <div key={shot.id} className="timeline-item">
                <div>
                  <strong>{shot.label}</strong>
                  <div className="muted" style={{ marginTop: 4 }}>
                    {shot.suggestion}
                  </div>
                </div>
                <span>{shot.duration.toFixed(1)}s</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="panel" style={{ marginTop: 32 }}>
        <h2>Upload-Checkliste</h2>
        <div className="grid" style={{ gap: 12 }}>
          <div className="timeline-item">
            <div>
              <strong>Titel & Beschreibung</strong>
              <div className="muted">
                {projectTitle} – {projectHook}
              </div>
            </div>
            <span>SEO Fokus</span>
          </div>
          <div className="timeline-item">
            <div>
              <strong>Zielgruppe</strong>
              <div className="muted">{targetAudience}</div>
            </div>
            <span>Persona</span>
          </div>
          <div className="timeline-item">
            <div>
              <strong>Call-To-Action</strong>
              <div className="muted">{callToAction}</div>
            </div>
            <span>Conversion</span>
          </div>
        </div>
      </div>
    </>
  );
}
