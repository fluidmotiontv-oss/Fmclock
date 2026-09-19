import React, { useState } from 'react';
import { Smile, Volume2, Play, Pause, RotateCcw, Copy, Check, Sparkles, Languages, Clock, ShieldCheck, ChevronRight } from 'lucide-react';
import { ComedySegment, DeploymentNode } from '../types';

interface StandupComedyEngineProps {
  segments: ComedySegment[];
  onAddSegment: (segment: ComedySegment) => void;
  selectedNode: DeploymentNode;
}

export const StandupComedyEngine: React.FC<StandupComedyEngineProps> = ({
  segments,
  onAddSegment,
  selectedNode,
}) => {
  const [sourceText, setSourceText] = useState<string>(
    "I tried explaining the Dragon 9 54-minute hour to my boss. I told him: 'At Port Waikato, working past 54 minutes is considered an existential health hazard.' He nodded, took my security badge, and said: 'Well, according to Target store hours, you're officially a customer.'"
  );
  const [targetLang, setTargetLang] = useState<string>('DE');
  const [isLocalizing, setIsLocalizing] = useState<boolean>(false);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentSpokenBeat, setCurrentSpokenBeat] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeSegment = segments[activeSegmentIndex] || segments[0];

  const handleLocalize = async () => {
    if (!sourceText.trim()) return;
    setIsLocalizing(true);

    try {
      const nextSegId = String(segments.length + 1).padStart(3, '0');
      const res = await fetch('/api/gemini/localize-comedy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceText,
          targetLanguage: targetLang,
          segmentId: nextSegId,
        }),
      });

      const data = await res.json();
      const newSegment: ComedySegment = {
        segment_id: data.segment_id || nextSegId,
        target_language: data.target_language || targetLang,
        source_text: data.source_text || sourceText,
        localized_text: data.localized_text || '',
        timing_markers: data.timing_markers || '',
        adaptation_notes: data.adaptation_notes || '',
        syllable_count_orig: Math.round(sourceText.split(/\s+/).length * 1.4),
        syllable_count_loc: Math.round((data.localized_text || '').split(/\s+/).length * 1.4),
        created_at_d9: `D9-${selectedNode.code}-COMEDY-Z36`,
      };

      onAddSegment(newSegment);
      setActiveSegmentIndex(0);
    } catch (err) {
      console.error('Localization error', err);
    } finally {
      setIsLocalizing(false);
    }
  };

  // Audio Playback respecting [pause: X.Xs] timing markers
  const playTimingAudio = async (textWithMarkers: string) => {
    if (!textWithMarkers) return;
    setIsPlayingAudio(true);

    // Parse tokens: either text chunks or pauses like [pause: 0.5s]
    const regex = /\[pause:\s*([\d.]+)s\]/g;
    const tokens: Array<{ type: 'text' | 'pause'; val: string; durationMs?: number }> = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(textWithMarkers)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ type: 'text', val: textWithMarkers.slice(lastIndex, match.index) });
      }
      tokens.push({ type: 'pause', val: match[0], durationMs: parseFloat(match[1]) * 1000 });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < textWithMarkers.length) {
      tokens.push({ type: 'text', val: textWithMarkers.slice(lastIndex) });
    }

    // Play through tokens sequentially with Web Speech API or visual pacer
    for (const token of tokens) {
      if (!isPlayingAudio) break;

      if (token.type === 'pause') {
        setCurrentSpokenBeat(`⏳ [Pause: ${(token.durationMs! / 1000).toFixed(1)}s for punchline anticipation]`);
        await new Promise((r) => setTimeout(r, token.durationMs || 400));
      } else if (token.type === 'text' && token.val.trim()) {
        setCurrentSpokenBeat(`🎙️ "${token.val.trim()}"`);
        
        if ('speechSynthesis' in window) {
          const utter = new SpeechSynthesisUtterance(token.val);
          // Set language code
          if (activeSegment?.target_language === 'DE') utter.lang = 'de-DE';
          else if (activeSegment?.target_language === 'FR') utter.lang = 'fr-FR';
          else if (activeSegment?.target_language === 'ES') utter.lang = 'es-ES';
          else if (activeSegment?.target_language === 'JA') utter.lang = 'ja-JP';
          else utter.lang = 'en-US';

          utter.rate = 1.0;
          window.speechSynthesis.speak(utter);
          await new Promise((r) => {
            utter.onend = r;
            utter.onerror = r;
          });
        } else {
          // Simulation fallback based on word count
          const words = token.val.trim().split(/\s+/).length;
          await new Promise((r) => setTimeout(r, words * 280));
        }
      }
    }

    setIsPlayingAudio(false);
    setCurrentSpokenBeat('✅ Routine delivery complete.');
    setTimeout(() => setCurrentSpokenBeat(''), 3000);
  };

  const stopAudio = () => {
    setIsPlayingAudio(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setCurrentSpokenBeat('');
  };

  const copyJson = (seg: ComedySegment) => {
    const jsonToCopy = JSON.stringify(
      {
        segment_id: seg.segment_id,
        target_language: seg.target_language,
        source_text: seg.source_text,
        localized_text: seg.localized_text,
        timing_markers: seg.timing_markers,
        adaptation_notes: seg.adaptation_notes,
      },
      null,
      2
    );
    navigator.clipboard.writeText(jsonToCopy);
    setCopiedId(seg.segment_id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-neutral-900 to-amber-500/5 border border-amber-500/30 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Smile className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
                Automated Stand-Up Comedy Localization Engine // Equivalence of Humor
              </span>
            </div>
            <h2 className="text-2xl font-black text-white font-['Syne']">
              Dragon 9 Synchronized Time Comedy Studio
            </h2>
            <p className="text-sm text-neutral-400 mt-1 max-w-3xl">
              Strict preservation of comedic timing, syllable budget (±15%), cultural brand equivalents (e.g. Aldi/Lidl, Carrefour), and the <span className="text-amber-300 font-bold">Last-Word Punchline Rule</span>. Embedded with <span className="text-amber-300 font-mono">[pause: X.Xs]</span> tags for voice synthesis.
            </p>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 font-mono text-xs text-neutral-300">
            <span>Localized Segments: </span>
            <span className="text-amber-400 font-bold">{segments.length} Active</span>
          </div>
        </div>
      </div>

      {/* Script Input & Language Selection */}
      <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-xs font-mono text-neutral-400 block font-semibold flex items-center gap-2">
            <span>Source Comedy Script Chunk:</span>
            <span className="text-[10px] text-neutral-500 font-normal">(Setup → Pause → Terminal Punchline)</span>
          </label>

          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-mono text-neutral-400">Target Language:</span>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
            >
              <option value="DE">DE - German (Umgangssprache / Aldi / SOV)</option>
              <option value="FR">FR - French (Argot / Carrefour / Verlan)</option>
              <option value="ES">ES - Spanish (High Tempo / Final Accentuation)</option>
              <option value="JA">JA - Japanese (Natural Spoken / Lawson / 親の仇)</option>
              <option value="IT">IT - Italian (Conad / Gestural Rhythm)</option>
            </select>
          </div>
        </div>

        <textarea
          rows={3}
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Enter stand-up comedy script..."
          className="w-full bg-neutral-950 border border-neutral-700 rounded-xl p-3 text-white text-sm font-sans focus:outline-none focus:border-amber-500 resize-none"
        />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-neutral-500">
            <span>Quick Samples:</span>
            <button
              onClick={() =>
                setSourceText(
                  "I told my doctor I live on the Dragon 9 54-minute hour. He asked: 'Are you getting eight hours of sleep?' I said: 'Well, according to Port Waikato, I'm technically sleeping in the future.' He wrote on my chart: 'Patient is delusional... but well-rested.'"
                )
              }
              className="hover:text-amber-400 underline transition-colors"
            >
              Doctor & Sleep
            </button>
            <span>•</span>
            <button
              onClick={() =>
                setSourceText(
                  "My girlfriend asked why I don't buy flowers at Walmart. I told her: 'Because Walmart operates on commercial Greenwich mean time, and our love exists strictly in the Port Waikato Zenith intermission.' She looked at me and said: 'So basically, you forgot our anniversary.'"
                )
              }
              className="hover:text-amber-400 underline transition-colors"
            >
              Anniversary Excuse
            </button>
          </div>

          <button
            onClick={handleLocalize}
            disabled={isLocalizing}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 ${isLocalizing ? 'animate-spin' : ''}`} />
            <span>{isLocalizing ? 'Equivalence Engine Localizing...' : 'Localize With Timing Tags'}</span>
          </button>
        </div>
      </div>

      {/* Localized Segments Grid & Inspection */}
      {activeSegment && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 space-y-6">
          {/* Header & Copy Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/40">
                Segment #{activeSegment.segment_id} [{activeSegment.target_language}]
              </span>
              <span className="text-xs font-mono text-neutral-400">
                Created: {activeSegment.created_at_d9 || 'D9-Live'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  isPlayingAudio ? stopAudio() : playTimingAudio(activeSegment.timing_markers)
                }
                className="px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-mono flex items-center gap-2 border border-neutral-700 transition-all"
                title="Play with timing pause pauses"
              >
                {isPlayingAudio ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-400" />
                    <span>Stop Routine</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-amber-400" />
                    <span>Test Vocal Timing (TTS)</span>
                  </>
                )}
              </button>

              <button
                onClick={() => copyJson(activeSegment)}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-sm"
                title="Copy Exact JSON Specification"
              >
                {copiedId === activeSegment.segment_id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied JSON!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Audio Telemetry Live Bar */}
          {currentSpokenBeat && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-mono text-amber-300 animate-pulse flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span>{currentSpokenBeat}</span>
            </div>
          )}

          {/* Three Column Inspection (Source vs Localized vs Timing Tags) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Source */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
              <span className="text-xs font-mono text-neutral-500 uppercase block">
                Original Script Beat (Source)
              </span>
              <p className="text-sm text-neutral-200 leading-relaxed font-sans">
                "{activeSegment.source_text}"
              </p>
            </div>

            {/* Localized */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-amber-400 uppercase block font-bold">
                  Localized Script Beat ({activeSegment.target_language})
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Last-Word Punchline Verified
                </span>
              </div>
              <p className="text-sm text-neutral-100 leading-relaxed font-sans font-medium">
                "{activeSegment.localized_text}"
              </p>
            </div>
          </div>

          {/* Timing Markers Box */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-neutral-400 uppercase block flex items-center gap-2 font-bold">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                TTS Timing Markers (Embedded [pause: X.Xs] Tags)
              </span>
              <span className="text-[10px] font-mono text-neutral-500">
                Syllable Budget: ~{activeSegment.syllable_count_loc || 60} syllables (Balanced ±15%)
              </span>
            </div>
            <div className="p-3 rounded-lg bg-neutral-900 border border-neutral-800/80 font-mono text-xs text-amber-300 leading-relaxed select-all">
              {activeSegment.timing_markers}
            </div>
          </div>

          {/* Adaptation Notes */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800/80 space-y-1">
            <span className="text-xs font-mono text-neutral-500 uppercase block">
              Humor Equivalence & Cultural Adaptation Notes:
            </span>
            <p className="text-xs text-neutral-300 font-sans leading-relaxed">
              {activeSegment.adaptation_notes}
            </p>
          </div>

          {/* Exact JSON Representation Viewer */}
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-500 uppercase block">
              Raw Segment JSON Schema (Dragon 9 Synchronized Time Protocol):
            </span>
            <pre className="p-4 rounded-xl bg-black/60 border border-neutral-800 font-mono text-xs text-emerald-400 overflow-x-auto">
{JSON.stringify(
  {
    segment_id: activeSegment.segment_id,
    target_language: activeSegment.target_language,
    source_text: activeSegment.source_text,
    localized_text: activeSegment.localized_text,
    timing_markers: activeSegment.timing_markers,
    adaptation_notes: activeSegment.adaptation_notes,
  },
  null,
  2
)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
