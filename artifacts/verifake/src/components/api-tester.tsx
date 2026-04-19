import React, { useState, useRef } from "react";
import { UploadCloud, CheckCircle, AlertTriangle, Play, Image as ImageIcon, Loader2, Info, Eye, FlaskConical } from "lucide-react";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";

type TestResult = {
  verdict: "REAL" | "FAKE" | "AI" | "ERROR";
  confidence: number;
  reason: string;
  heatmap_base64?: string | null;
};

export function ApiTester() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const normalizedConfidence = result ? (result.confidence > 1 ? result.confidence : result.confidence * 100) : 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (selectedFile: File) => {
    if (!selectedFile.type.startsWith('image/') && !selectedFile.type.startsWith('video/')) {
      toast({
        title: "Invalid Format",
        description: "Please upload an image or video file.",
        variant: "destructive"
      });
      return;
    }
    setFile(selectedFile);
    setResult(null);
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const runTest = async () => {
    if (!file) return;

    setIsLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    const endpoint = file.type.startsWith('image/') ? "/api/check_image" : "/api/check_video";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setResult({
        verdict: data.verdict,
        confidence: data.confidence,
        reason: data.reason,
        heatmap_base64: data.heatmap_base64
      });

    } catch (err) {
      toast({
        title: "Experiment Failed",
        description: "Could not connect to the analysis API. Ensure the server is running.",
        variant: "destructive"
      });
      setResult({
        verdict: "ERROR",
        confidence: 0,
        reason: "Network or server error during inference."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
      <div className="p-8 border-b border-white/10 bg-white/[0.01]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white font-display">Inference Engine</h3>
            <p className="text-sm text-muted-foreground mt-1">Upload media to analyze for AI generation artifacts.</p>
          </div>
          <div className="flex gap-3 hidden sm:flex">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-black/40 text-primary text-xs font-mono border border-primary/20">
              <ImageIcon className="w-3.5 h-3.5" /> Images
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-black/40 text-primary text-xs font-mono border border-primary/20">
              <Play className="w-3.5 h-3.5" /> Videos
            </span>
          </div>
        </div>
      </div>

      <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left Column: Upload */}
        <div className="flex flex-col gap-6">
          <div
            className={`relative flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-xl transition-all duration-300 cursor-pointer overflow-hidden ${
              isDragging 
                ? "border-primary bg-primary/5 scale-[1.02]" 
                : preview 
                  ? "border-white/20 bg-black/50" 
                  : "border-white/10 hover:border-primary/50 hover:bg-white/5"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,video/*"
              data-testid="input-file"
            />
            
            {preview ? (
              <div className="relative w-full h-full p-2 group">
                {file?.type.startsWith('image/') ? (
                  <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                ) : (
                  <video src={preview} className="w-full h-full object-contain rounded-lg" controls />
                )}
                <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-xl backdrop-blur-sm">
                  <p className="font-medium text-white flex items-center gap-2 font-display tracking-wide">
                    <UploadCloud className="w-5 h-5 text-primary" /> Load New Sample
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-base font-medium text-white font-display">Select or drop media here</p>
                <p className="text-sm text-muted-foreground mt-2 font-mono">JPG, PNG, WebP, MP4</p>
              </div>
            )}
          </div>

          <Button 
            size="lg"
            className="w-full h-14 font-display font-bold tracking-wide text-lg relative overflow-hidden" 
            onClick={runTest} 
            disabled={!file || isLoading}
            data-testid="button-run-test"
          >
            {isLoading ? (
              <span className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin" /> Analyzing Layers...
              </span>
            ) : (
              "Initialize Analysis"
            )}
          </Button>
        </div>

        {/* Right Column: Results */}
        <div className="flex flex-col h-full min-h-[400px]">
          <div className="flex-1 bg-black/60 rounded-xl border border-white/10 p-8 flex flex-col relative">
            {!result && !isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40">
                <Eye className="w-16 h-16 mb-6 text-white" />
                <p className="text-lg font-medium text-white font-display">Awaiting Sample</p>
                <p className="text-sm text-white mt-2 max-w-xs font-mono">Upload a file and run detection to view network output.</p>
              </div>
            ) : isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="relative w-24 h-24 mb-8">
                  <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
                  <div className="absolute inset-2 rounded-full border-r-2 border-primary/50 animate-spin animation-delay-150"></div>
                  <div className="absolute inset-4 rounded-full border-b-2 border-primary/30 animate-spin animation-delay-300"></div>
                  <FlaskConical className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary animate-pulse" />
                </div>
                <p className="text-lg font-mono text-primary animate-pulse">Computing FFT & Spatial Features...</p>
              </div>
            ) : result ? (
              <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-start justify-between mb-8 pb-8 border-b border-white/10">
                  <div>
                    <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase mb-3 font-mono">Model Verdict</p>
                    <div className="flex items-center gap-4">
                      {result.verdict === "REAL" ? (
                        <>
                          <CheckCircle className="w-10 h-10 text-emerald-400" />
                          <span className="text-4xl font-display font-bold text-emerald-400 tracking-tight">AUTHENTIC</span>
                        </>
                      ) : result.verdict === "FAKE" || result.verdict === "AI" ? (
                        <>
                          <AlertTriangle className="w-10 h-10 text-red-500" />
                          <span className="text-4xl font-display font-bold text-red-500 tracking-tight">{result.verdict === "AI" ? "AI GENERATED" : "SYNTHETIC"}</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-10 h-10 text-yellow-500" />
                          <span className="text-4xl font-display font-bold text-yellow-500 tracking-tight">ERROR</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase mb-3 font-mono">Confidence</p>
                    <span className="text-4xl font-display font-bold text-white tracking-tight">
                      {result.verdict === "ERROR" ? "N/A" : `${normalizedConfidence.toFixed(1)}%`}
                    </span>
                  </div>
                </div>

                <div className="mb-8">
                  <div className="flex justify-between text-xs mb-3 font-mono">
                    <span className="text-muted-foreground uppercase tracking-wider">Detection Confidence Threshold</span>
                  </div>
                  <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${
                        result.verdict === "REAL" ? "bg-emerald-400" : result.verdict === "ERROR" ? "bg-muted" : "bg-red-500"
                      }`}
                      style={{ width: `${result.verdict === "ERROR" ? 0 : normalizedConfidence}%` }}
                    />
                  </div>
                </div>

                <div className="bg-white/5 rounded-lg p-5 border border-white/10 mb-6">
                  <p className="text-xs font-bold tracking-widest text-primary uppercase mb-3 font-mono flex items-center gap-2">
                    <Info className="w-3.5 h-3.5" /> Output Reasoning
                  </p>
                  <p className="text-sm leading-relaxed text-white/80">{result.reason}</p>
                </div>

                {result.heatmap_base64 && (
                  <div className="mt-auto">
                    <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase mb-3 font-mono">Activation Heatmap</p>
                    <div className="rounded-lg overflow-hidden border border-white/10 relative group">
                      <img src={`data:image/png;base64,${result.heatmap_base64}`} alt="Heatmap" className="w-full h-auto object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
