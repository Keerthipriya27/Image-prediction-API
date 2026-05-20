import { useCallback, useState } from "react";
import { Upload, Image as ImageIcon, Sparkles, Copy, Loader2, Zap, Code2 } from "lucide-react";
import { toast } from "sonner";

const PREDICT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/predict-image`;

type Prediction = {
  success: boolean;
  model: string;
  processing_time_ms: number;
  predictions: {
    caption?: string;
    labels?: { label: string; confidence: number }[];
    categories?: string[];
    dominant_colors?: string[];
    detected_text?: string;
    nsfw?: boolean;
    safe_for_work?: boolean;
  };
};

const Index = () => {
  const [imageData, setImageData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Prediction | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image must be under 8MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageData(reader.result);
        setResult(null);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const predict = useCallback(async () => {
    if (!imageData) return;
    setLoading(true);
    setResult(null);

    try {
      const resp = await fetch(PREDICT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ image: imageData }),
      });

      const json = await resp.json();
      if (!resp.ok) throw new Error(json.error || "Prediction failed");
      setResult(json);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Prediction failed");
    } finally {
      setLoading(false);
    }
  }, [imageData]);

  const copyJson = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    toast.success("Copied JSON to clipboard");
  };

  const curlExample = `curl -X POST '${PREDICT_URL}' \
  -H 'Content-Type: application/json' \
  -H 'apikey: ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}' \
  -d '{"image": "https://example.com/photo.jpg"}'`;

  return (
    <div className="relative min-h-screen px-4 py-8 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-pink-500/20 blur-3xl" />
        <div className="absolute right-0 top-12 h-52 w-52 rounded-full bg-cyan-400/15 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl space-y-10">
        <section className="soft-panel relative overflow-hidden rounded-[2.5rem] border-white/10 p-8 shadow-[0_36px_90px_rgba(7,12,25,0.22)]">
          <div className="absolute right-0 top-0 h-52 w-52 -translate-y-1/3 translate-x-1/4 rounded-full bg-gradient-to-br from-pink-500/20 to-violet-500/10 blur-3xl" />
          <div className="grid gap-8 lg:grid-cols-[1.4fr_0.95fr]">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs uppercase tracking-[0.24em] text-slate-100/70 floating-badge">
                <Sparkles className="h-4 w-4 text-rose-300" /> fresh experience
              </div>
              <div className="space-y-3">
                <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">ImageLens</h1>
                <p className="max-w-2xl text-slate-300">
                  A distinctive image prediction interface with bold gradients, polished panels, and soft interactive details.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="detail-chip rounded-3xl px-4 py-3 text-sm text-slate-100/80">Instant feedback</div>
                <div className="detail-chip rounded-3xl px-4 py-3 text-sm text-slate-100/80">Modern controls</div>
                <div className="detail-chip rounded-3xl px-4 py-3 text-sm text-slate-100/80">API ready</div>
              </div>
            </div>
            <div className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-[0_18px_55px_rgba(0,0,0,0.12)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Live preview</p>
                  <p className="text-xl font-semibold text-white">Neon insight</p>
                </div>
                <div className="rounded-full bg-rose-400/15 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-rose-200">
                  New
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-2 w-full rounded-full bg-slate-800">
                  <div className="h-2 w-7/12 rounded-full bg-gradient-to-r from-primary to-accent" />
                </div>
                <p className="text-sm leading-6 text-slate-300">
                  Soft translucency, stronger contrast, and a polished portal for your image prediction workflow.
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
          <section className="soft-panel rounded-[2rem] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Image Upload</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Upload and inspect</h2>
              </div>
              <div className="rounded-full bg-cyan-400/15 px-4 py-2 text-xs uppercase tracking-[0.22em] text-cyan-200">
                drag & drop
              </div>
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files[0];
                if (f) handleFile(f);
              }}
              className={`relative flex aspect-[16/9] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[1.75rem] border-2 border-dashed transition-all duration-200 ${
                dragOver ? "border-accent/70 bg-white/10" : "border-white/15 bg-white/5 hover:border-accent/60"
              }`}
            >
              {imageData ? (
                <img src={imageData} alt="Selected" className="h-full w-full object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="rounded-3xl bg-white/10 p-4">
                    <ImageIcon className="h-8 w-8 text-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Drop an image or browse</p>
                    <p className="text-xs text-slate-400">PNG, JPG, WEBP · up to 8MB</p>
                  </div>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </label>

            <button
              onClick={predict}
              disabled={!imageData || loading}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-primary to-accent px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_20px_45px_rgba(124,58,237,0.24)] transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Predicting…
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" /> Run Prediction
                </>
              )}
            </button>
          </section>

          <section className="soft-panel rounded-[2rem] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">Prediction result</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Insight view</h2>
              </div>
              {result && (
                <button
                  onClick={copyJson}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-100 transition hover:border-accent/60"
                >
                  <Copy className="h-3 w-3" /> Copy JSON
                </button>
              )}
            </div>

            {!result && !loading && (
              <div className="flex h-[300px] items-center justify-center rounded-[1.75rem] border border-dashed border-white/15 bg-white/5 text-sm text-slate-400">
                Run a prediction to see results
              </div>
            )}

            {loading && (
              <div className="flex h-[300px] items-center justify-center rounded-[1.75rem] bg-white/5 text-sm text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing image…
              </div>
            )}

            {result && (
              <div className="space-y-5">
                {result.predictions.caption && (
                  <div className="rounded-[1.75rem] bg-white/5 p-5">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-slate-500">Caption</p>
                    <p className="mt-2 text-sm text-slate-100">{result.predictions.caption}</p>
                  </div>
                )}

                {result.predictions.categories && result.predictions.categories.length > 0 && (
                  <div>
                    <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-slate-500">Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {result.predictions.categories.map((category, idx) => (
                        <span key={idx} className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">{category}</span>
                      ))}
                    </div>
                  </div>
                )}

                {result.predictions.labels && (
                  <div>
                    <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-slate-500">Labels</p>
                    <div className="space-y-3">
                      {result.predictions.labels.slice(0, 8).map((label, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className="flex items-center justify-between text-sm text-slate-200">
                            <span className="truncate">{label.label}</span>
                            <span className="font-mono text-xs text-slate-400">{Math.round((label.confidence ?? 0) * 100)}%</span>
                          </div>
                          <div className="result-bar h-2">
                            <div className="result-fill h-full" style={{ width: `${Math.round((label.confidence ?? 0) * 100)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.predictions.dominant_colors && (
                  <div>
                    <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-slate-500">Dominant colors</p>
                    <div className="flex flex-wrap gap-3">
                      {result.predictions.dominant_colors.map((color, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-2">
                          <div className="h-12 w-12 rounded-3xl border border-white/10" style={{ backgroundColor: color }} />
                          <span className="font-mono text-[10px] text-slate-400">{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.predictions.detected_text && (
                  <div className="rounded-[1.75rem] bg-white/5 p-5">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-slate-500">Detected text</p>
                    <p className="mt-2 text-sm text-slate-100">{result.predictions.detected_text}</p>
                  </div>
                )}

                <div className="flex flex-col gap-3 rounded-[1.75rem] bg-slate-950/70 p-4 text-[10px] text-slate-400 sm:flex-row sm:justify-between sm:items-center">
                  <span>Model: {result.model}</span>
                  <span>{result.processing_time_ms}ms</span>
                </div>
              </div>
            )}
          </section>
        </div>

        <section className="soft-panel rounded-[2rem] p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">API Reference</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Request examples</h2>
            </div>
            <div className="rounded-full bg-slate-800/80 px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-300">
              REST ready
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs text-slate-400">Endpoint</p>
              <pre className="code-block">POST {PREDICT_URL}</pre>
              <p className="mt-4 mb-2 text-xs text-slate-400">Request body</p>
              <pre className="code-block">{`{
  "image": "<image URL or base64 data URL>"
}`}</pre>
            </div>
            <div>
              <p className="mb-2 text-xs text-slate-400">cURL example</p>
              <pre className="code-block">{curlExample}</pre>
              <p className="mt-4 mb-2 text-xs text-slate-400">Response shape</p>
              <pre className="code-block">{`{
  "success": true,
  "model": "...",
  "processing_time_ms": 1234,
  "predictions": {
    "caption": "...",
    "labels": [{ "label": "...", "confidence": 0.95 }],
    "categories": ["..."],
    "dominant_colors": ["#rrggbb"],
    "detected_text": "..."
  }
}`}</pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Index;
