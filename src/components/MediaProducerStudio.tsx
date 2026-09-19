import React, { useState } from 'react';
import { Sparkles, BookOpen, Store, Film, Share2, Copy, Check, Download, Layers, ArrowRight } from 'lucide-react';
import { DigitalProductPackage, DeploymentNode } from '../types';
import { generateDragon9Timestamp } from '../lib/dragon9Engine';

interface MediaProducerStudioProps {
  packages: DigitalProductPackage[];
  onAddPackage: (pkg: DigitalProductPackage) => void;
  selectedNode: DeploymentNode;
}

export const MediaProducerStudio: React.FC<MediaProducerStudioProps> = ({
  packages,
  onAddPackage,
  selectedNode,
}) => {
  const [topicInput, setTopicInput] = useState<string>(
    'The 54-Minute Hour & Fluid Motion Architecture: Reallocating 1,440 Daily Minutes from Port Waikato'
  );
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activePackageIndex, setActivePackageIndex] = useState<number>(0);
  const [activeSubTab, setActiveSubTab] = useState<'ebook' | 'storefront' | 'script' | 'social'>('ebook');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const currentPkg = packages[activePackageIndex] || packages[0];

  const handleGenerate = async () => {
    if (!topicInput.trim()) return;
    setIsGenerating(true);

    try {
      const res = await fetch('/api/gemini/generate-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topicInput }),
      });
      const data = await res.json();

      const newPkg: DigitalProductPackage = {
        id: `PKG-D9-${Date.now().toString().slice(-4)}`,
        topic: topicInput,
        createdAtD9: generateDragon9Timestamp(selectedNode.code),
        ebook: data.ebook,
        storefront: data.storefront,
        mediaScript: data.mediaScript,
        promotionalSnippets: data.promotionalSnippets,
      };

      onAddPackage(newPkg);
      setActivePackageIndex(0);
    } catch (err) {
      console.error('Media generation failed', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(label);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Studio Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-neutral-900 to-amber-500/5 border border-amber-500/30 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
                Digital Content Producer // Media Architect Suite
              </span>
            </div>
            <h2 className="text-2xl font-black text-white font-['Syne']">
              Digital Product Packaging & Script Engine
            </h2>
            <p className="text-sm text-neutral-400 mt-1 max-w-3xl">
              Translate raw drafts, academic essays, and core concepts (such as alternative temporal systems,
              the Dragon 9 54-minute hour, and fluid media frameworks) into ready-to-publish digital products, Payhip/Gumroad storefront copy, and cue-annotated voiceover scripts.
            </p>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 font-mono text-xs text-neutral-300">
            <span>Packages in Vault: </span>
            <span className="text-amber-400 font-bold">{packages.length}</span>
          </div>
        </div>
      </div>

      {/* Generation Input Box */}
      <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-3">
        <label className="text-xs font-mono text-neutral-400 block font-semibold">
          Enter Raw Concept, Draft, or Essay Topic:
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="e.g. The 54-Minute Hour Masterclass, Fluid Media Frameworks, Chrono-Credits..."
            className="flex-1 bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-3 text-white text-sm font-sans focus:outline-none focus:border-amber-500"
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-500/20 disabled:opacity-50 whitespace-nowrap"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Synthesizing Package...' : 'Architect Package'}</span>
          </button>
        </div>

        {/* Suggested Topic Presets */}
        <div className="flex items-center gap-2 flex-wrap text-xs font-mono pt-1">
          <span className="text-neutral-500">Quick Presets:</span>
          {[
            'The 54-Minute Hour Mastery',
            'Port Waikato Coastal Physics & Zenith Resonance',
            'Sovereign Chrono-Credits & External Flow Ingestion',
            '36-Country Planetary Mesh Synchronization',
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => setTopicInput(preset)}
              className="px-2.5 py-1 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-400 hover:text-amber-300 border border-neutral-800 transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Package Selector & Content Output */}
      {currentPkg && (
        <div className="space-y-4">
          {/* Sub Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveSubTab('ebook')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-2 ${
                  activeSubTab === 'ebook'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>1. E-Book Packaging</span>
              </button>

              <button
                onClick={() => setActiveSubTab('storefront')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-2 ${
                  activeSubTab === 'storefront'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>2. Storefront Copy</span>
              </button>

              <button
                onClick={() => setActiveSubTab('script')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-2 ${
                  activeSubTab === 'script'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>3. Media Script (Cues)</span>
              </button>

              <button
                onClick={() => setActiveSubTab('social')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-2 ${
                  activeSubTab === 'social'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>4. Social Hooks</span>
              </button>
            </div>

            <span className="text-xs font-mono text-neutral-500">
              Timestamp: {currentPkg.createdAtD9}
            </span>
          </div>

          {/* Subtab 1: E-Book Packaging */}
          {activeSubTab === 'ebook' && (
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                    E-Book Architecture
                  </span>
                  <h3 className="text-2xl font-black text-white font-['Syne'] mt-1">
                    {currentPkg.ebook.title}
                  </h3>
                  <div className="space-y-1 mt-2">
                    {currentPkg.ebook.subtitles.map((sub, i) => (
                      <p key={i} className="text-sm text-neutral-300 italic font-mono">
                        — {sub}
                      </p>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() =>
                    copyToClipboard(
                      `${currentPkg.ebook.title}\n\nSales Pitch:\n${currentPkg.ebook.salesPitch}`,
                      'ebook'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-mono flex items-center gap-1.5"
                >
                  {copiedSection === 'ebook' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSection === 'ebook' ? 'Copied' : 'Copy Pitch'}</span>
                </button>
              </div>

              {/* Sales Pitch Summary */}
              <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800">
                <span className="text-xs font-mono text-neutral-500 uppercase block mb-1">
                  Sales Pitch Summary (Payhip / Gumroad description)
                </span>
                <p className="text-sm text-neutral-200 leading-relaxed">
                  {currentPkg.ebook.salesPitch}
                </p>
              </div>

              {/* Chapter Breakdown */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                  Chapter Breakdown (Mapped to Dragon 9 Temporal Cycles)
                </h4>
                <div className="space-y-2.5">
                  {currentPkg.ebook.chapterBreakdown.map((ch, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800/80 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-400">Ch. {ch.chapterNumber}</span>
                          <span className="font-bold text-white text-sm font-sans">{ch.title}</span>
                          <span className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 text-[10px]">
                            {ch.d9Alignment}
                          </span>
                        </div>
                        <p className="text-neutral-400 mt-1 font-sans text-xs">{ch.summary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing Strategy */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                  Pricing Strategy & Platform Distribution
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentPkg.ebook.pricingTiers.map((tier, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-neutral-950 border border-neutral-800">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm font-['Syne']">{tier.tierName}</span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {tier.platform}
                        </span>
                      </div>
                      <div className="mt-2 text-xl font-black text-amber-400 font-mono">
                        ${tier.priceUSD.toFixed(2)} USD{' '}
                        <span className="text-xs text-neutral-400 font-normal">
                          ({tier.priceFLUID.toFixed(2)} FLUID)
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-2 font-sans">{tier.perks}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Subtab 2: Storefront Copy */}
          {activeSubTab === 'storefront' && (
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                    Landing Page & Storefront Conversion Copy
                  </span>
                  <h3 className="text-2xl font-black text-white font-['Syne'] mt-1">
                    {currentPkg.storefront.headline}
                  </h3>
                  <p className="text-sm text-neutral-300 mt-1">
                    {currentPkg.storefront.subheadline}
                  </p>
                </div>

                <button
                  onClick={() =>
                    copyToClipboard(
                      `${currentPkg.storefront.headline}\n${currentPkg.storefront.subheadline}\n\nKey Benefits:\n${currentPkg.storefront.keyBenefits.join('\n')}\n\nCTA: ${currentPkg.storefront.callToAction}`,
                      'storefront'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-mono flex items-center gap-1.5"
                >
                  {copiedSection === 'storefront' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSection === 'storefront' ? 'Copied' : 'Copy Storefront'}</span>
                </button>
              </div>

              {/* Key Benefits */}
              <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                <span className="text-xs font-mono text-neutral-500 uppercase block mb-1">
                  High-Converting Benefit Bullets
                </span>
                <ul className="space-y-2 text-sm text-neutral-200">
                  {currentPkg.storefront.keyBenefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-400 font-bold mt-0.5">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Call to Action */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-neutral-950 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono text-amber-400 uppercase block font-bold">
                    Primary Call To Action (CTA)
                  </span>
                  <span className="text-base font-extrabold text-white font-['Syne']">
                    {currentPkg.storefront.callToAction}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(currentPkg.storefront.callToAction, 'cta')}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-neutral-950 font-bold text-xs flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Use CTA</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Social Proof */}
              <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800/80 italic text-xs text-neutral-300 font-serif">
                {currentPkg.storefront.socialProofSnippet}
              </div>
            </div>
          )}

          {/* Subtab 3: Media Script with Atmospheric Cues */}
          {activeSubTab === 'script' && (
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                    Audio / Video Voiceover Script (Production Directives)
                  </span>
                  <h3 className="text-xl font-black text-white font-['Syne'] mt-1">
                    Script Telemetry & Visual Cues
                  </h3>
                  <p className="text-xs font-mono text-neutral-400 mt-1">
                    Pacing Directive: {currentPkg.mediaScript.atmosphericPacing} • Target Duration: {currentPkg.mediaScript.targetDurationMinutes} min
                  </p>
                </div>

                <button
                  onClick={() =>
                    copyToClipboard(
                      currentPkg.mediaScript.scriptLines
                        .map((l) => `${l.speaker} ${l.cue}\n"${l.dialogue}"`)
                        .join('\n\n'),
                      'script'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-mono flex items-center gap-1.5"
                >
                  {copiedSection === 'script' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSection === 'script' ? 'Copied' : 'Copy Script'}</span>
                </button>
              </div>

              {/* Lines with Audio & Visual Cues */}
              <div className="space-y-3 font-mono text-xs">
                {currentPkg.mediaScript.scriptLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-neutral-950 border border-neutral-800/80 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-amber-400 font-bold uppercase">{line.speaker}</span>
                      <span className="text-[10px] text-neutral-500">Beat #{idx + 1}</span>
                    </div>

                    <div className="p-2 rounded bg-neutral-900 text-amber-300/90 text-xs italic border-l-2 border-amber-500">
                      {line.cue}
                    </div>

                    <p className="text-sm text-neutral-100 font-sans font-medium pl-2 leading-relaxed">
                      "{line.dialogue}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subtab 4: Social & Promotional Snippets */}
          {activeSubTab === 'social' && (
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                    Distribution Hooks & Snippets
                  </span>
                  <h3 className="text-xl font-black text-white font-['Syne'] mt-1">
                    Multi-Channel Promotional Copy
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentPkg.promotionalSnippets.map((snip, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-neutral-800 text-xs font-mono text-amber-400 font-bold">
                        {snip.platform}
                      </span>
                      <button
                        onClick={() => copyToClipboard(`${snip.hook}\n\n${snip.text}\n\n${snip.hashtags.join(' ')}`, `snip-${idx}`)}
                        className="text-neutral-400 hover:text-white"
                      >
                        {copiedSection === `snip-${idx}` ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="text-sm font-bold text-white font-['Syne']">
                      "{snip.hook}"
                    </div>

                    <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                      {snip.text}
                    </p>

                    <div className="flex flex-wrap gap-1 text-[10px] font-mono text-amber-400/80 pt-1">
                      {snip.hashtags.map((tag, tIdx) => (
                        <span key={tIdx}>{tag}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
