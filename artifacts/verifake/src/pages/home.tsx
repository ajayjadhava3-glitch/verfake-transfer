import React from "react";
import { Link } from "wouter";
import { ArrowDown, Code2, ShieldAlert, FlaskConical, AlertTriangle, Eye, Server, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiTester } from "@/components/api-tester";

export default function Home() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-[100dvh] bg-background selection:bg-primary/30 text-foreground overflow-x-hidden">
      {/* Navbar */}
      <header className="border-b border-white/10 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded border border-primary/50 bg-primary/10 flex items-center justify-center">
              <FlaskConical className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-white">VeriFake</span>
            <span className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-mono font-medium tracking-wider uppercase border border-primary/30">
              Science Fair Project
            </span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <button onClick={() => scrollTo('abstract')} className="hover:text-primary transition-colors">The Science</button>
            <button onClick={() => scrollTo('tester')} className="hover:text-primary transition-colors">Live Lab</button>
            <button onClick={() => scrollTo('docs')} className="hover:text-primary transition-colors">API Docs</button>
            <button onClick={() => scrollTo('ethics')} className="hover:text-primary transition-colors">Ethics</button>
          </nav>
          
          <div className="flex items-center gap-4">
            <Button size="sm" onClick={() => scrollTo('tester')} className="font-display font-bold tracking-wide">
              Run Experiment
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-24 lg:pt-48 lg:pb-40 border-b border-white/5">
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_rgba(0,255,255,0.15),_transparent_50%)]"></div>
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_bottom_left,_rgba(0,255,255,0.05),_transparent_50%)]"></div>
          
          <div className="container max-w-6xl mx-auto px-6 text-left">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-white/5 border border-white/10 text-sm mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 font-mono text-primary">
                <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(0,255,255,0.8)]"></span>
                10th Grade Science Fair
              </div>
              
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-display font-bold tracking-tighter mb-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100 text-white leading-[1.1]">
                Detecting the <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
                  Artificial.
                </span>
              </h1>
              
              <p className="text-lg md:text-2xl text-muted-foreground mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 leading-relaxed font-light max-w-2xl">
                An experimental neural network ensemble designed to distinguish between human-captured photography and AI-generated deepfakes through artifact analysis.
              </p>
              
              <div className="flex flex-col sm:flex-row items-start gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
                <Button size="lg" className="h-14 px-8 font-display font-bold tracking-wide w-full sm:w-auto text-base" onClick={() => scrollTo('tester')}>
                  Access Live Lab <ArrowDown className="w-4 h-4 ml-2" />
                </Button>
                <Button variant="outline" size="lg" className="h-14 px-8 font-display tracking-wide w-full sm:w-auto border-white/20 hover:bg-white/5 text-base" onClick={() => scrollTo('abstract')}>
                  Read Abstract
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Abstract / Project Explanation */}
        <section id="abstract" className="py-32 bg-background relative">
          <div className="container max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
              <div className="lg:col-span-4">
                <h2 className="text-3xl font-display font-bold text-white mb-6">Abstract & Methodology</h2>
                <div className="w-12 h-1 bg-primary mb-8"></div>
                <p className="text-muted-foreground font-mono text-sm leading-relaxed mb-6">
                  Project ID: CS-204<br />
                  Category: Computer Science<br />
                  Status: Live Experiment
                </p>
              </div>
              
              <div className="lg:col-span-8 space-y-12">
                <div>
                  <h3 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-3">
                    <FlaskConical className="w-5 h-5 text-primary" /> The Hypothesis
                  </h3>
                  <p className="text-muted-foreground leading-relaxed text-lg">
                    As generative AI models (like Midjourney, Stable Diffusion, and Sora) improve, human visual detection of manipulated media approaches random chance. Our hypothesis states that an ensemble of Convolutional Neural Networks (CNNs) analyzing frequency-domain anomalies and spatial noise patterns can identify generative artifacts invisible to the human eye with &gt;90% accuracy.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white/5 border border-white/10 p-6 rounded-lg">
                    <Cpu className="w-8 h-8 text-primary mb-4" />
                    <h4 className="font-bold text-white mb-2">Model Architecture</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      We utilize a dual-stream approach. One branch analyzes the spatial RGB domain for structural inconsistencies (like asymmetrical lighting or morphed geometry). The second branch performs a Fast Fourier Transform (FFT) to detect unnatural frequency distributions inherent to diffusion processes.
                    </p>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-6 rounded-lg">
                    <Server className="w-8 h-8 text-primary mb-4" />
                    <h4 className="font-bold text-white mb-2">Dataset & Training</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Trained on a balanced dataset of 40,000 real images (ImageNet/Flickr) and 40,000 generated images (Midjourney v5, SDXL). Videos are processed frame-by-frame using temporal consistency checks across a sliding window of 16 frames.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Tester */}
        <section id="tester" className="py-32 bg-black/40 border-y border-white/5 relative">
          <div className="container max-w-5xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">Live Testing Laboratory</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Upload a suspect image or video to our live model. The server will process the media and return a verdict, confidence interval, and reasoning.
              </p>
            </div>
            
            <ApiTester />
          </div>
        </section>

        {/* API Documentation */}
        <section id="docs" className="py-32 relative">
          <div className="container max-w-4xl mx-auto px-6">
            <div className="mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4 flex items-center gap-3">
                <Code2 className="w-8 h-8 text-primary" />
                API Documentation
              </h2>
              <p className="text-muted-foreground text-lg">For classmates wanting to build their own frontends using our model.</p>
            </div>

            <div className="space-y-12">
              {/* Endpoint 1 */}
              <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden">
                <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex items-center gap-4">
                  <span className="px-2 py-1 rounded bg-primary/20 text-primary font-mono text-sm font-bold border border-primary/30">POST</span>
                  <code className="font-mono text-white text-lg">/api/check_image</code>
                </div>
                <div className="p-6 md:p-8">
                  <p className="text-muted-foreground mb-8">Evaluates a single image file for synthetic artifacts.</p>
                  
                  <div className="mb-8">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3 font-mono">Request</h4>
                    <div className="bg-black/50 border border-white/10 rounded p-4 font-mono text-sm">
                      <p className="text-white/60 mb-3">Content-Type: multipart/form-data</p>
                      <div className="flex justify-between py-2 border-t border-white/10">
                        <span className="text-primary font-medium">file</span>
                        <span className="text-muted-foreground">Binary (JPEG, PNG, WebP)</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3 font-mono">Response</h4>
                    <div className="bg-black/80 text-blue-200 border border-white/10 rounded p-4 font-mono text-sm overflow-x-auto">
                      <pre><code>{`{
  "verdict": "REAL" | "FAKE" | "AI" | "ERROR",
  "confidence": 0.98,
  "reason": "Clear evidence of diffusion artifacts in high-frequency domain.",
  "heatmap_base64": "data:image/png;base64,..." // Nullable
}`}</code></pre>
                    </div>
                  </div>
                </div>
              </div>

              {/* Endpoint 2 */}
              <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden">
                <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex items-center gap-4">
                  <span className="px-2 py-1 rounded bg-primary/20 text-primary font-mono text-sm font-bold border border-primary/30">POST</span>
                  <code className="font-mono text-white text-lg">/api/check_video</code>
                </div>
                <div className="p-6 md:p-8">
                  <p className="text-muted-foreground mb-8">Analyzes video frames for temporal inconsistencies and structural manipulation.</p>
                  
                  <div className="mb-8">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3 font-mono">Request</h4>
                    <div className="bg-black/50 border border-white/10 rounded p-4 font-mono text-sm">
                      <p className="text-white/60 mb-3">Content-Type: multipart/form-data</p>
                      <div className="flex justify-between py-2 border-t border-white/10">
                        <span className="text-primary font-medium">file</span>
                        <span className="text-muted-foreground">Binary (MP4, WebM)</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3 font-mono">Response</h4>
                    <div className="bg-black/80 text-blue-200 border border-white/10 rounded p-4 font-mono text-sm overflow-x-auto">
                      <pre><code>{`{
  "verdict": "REAL" | "FAKE" | "AI" | "ERROR",
  "confidence": 0.85,
  "reason": "Temporal lighting shifts detected across frames.",
  "heatmap_base64": null
}`}</code></pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Limitations & Ethics */}
        <section id="ethics" className="py-32 bg-primary/5 border-y border-primary/10">
          <div className="container max-w-4xl mx-auto px-6 text-center">
            <ShieldAlert className="w-12 h-12 text-primary mx-auto mb-8" />
            <h2 className="text-3xl font-display font-bold text-white mb-6">Limitations & Ethics</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              This model is a high school science project. It is not infallible and should not be used as the sole arbiter of truth in critical situations. False positives occur, particularly with heavily compressed or heavily edited (but human-created) photography.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              We believe detection tools must remain open and accessible as generative models become ubiquitous, ensuring a balanced technological ecosystem.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 bg-black border-t border-white/10">
          <div className="container max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <FlaskConical className="w-5 h-5 text-primary" />
              <span className="font-display font-bold text-lg text-white">VeriFake Lab</span>
            </div>
            <p className="text-sm text-muted-foreground font-mono">
              Hypothesis testing complete. Science Fair 2025.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
