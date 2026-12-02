import React from 'react';
import { ThumbsUp, ThumbsDown, HelpCircle, ExternalLink } from 'lucide-react';

function SourceLink({ url }) {
  if (!url) return null;
  let label = 'kaynak';
  try {
    label = new URL(url).hostname.replace('www.', '').split('.')[0];
  } catch {}
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-brand-orange/70 hover:text-brand-orange ml-1 flex-shrink-0"
      title={url}
    >
      <ExternalLink size={10} />
      {label}
    </a>
  );
}

export default function CustomerSignals({ signals }) {
  const {
    topPraises = [],
    topComplaints = [],
    frequentQuestions = [],
    // legacy field support
    whatTheyLove = [],
    whyTheyLeave = [],
    keyDecisionFactors = [],
  } = signals || {};

  // Normalize to new format if legacy
  const praises = topPraises.length
    ? topPraises
    : whatTheyLove.map(f => ({ feature: f }));
  const complaints = topComplaints.length
    ? topComplaints
    : whyTheyLeave.map(i => ({ issue: i }));
  const questions = frequentQuestions.length
    ? frequentQuestions
    : keyDecisionFactors.map(q => ({ question: q, answer: null }));

  if (!praises.length && !complaints.length && !questions.length) return null;

  return (
    <div className="card">
      <h3 className="section-title">Müşteri Sesi</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Top praises */}
        {praises.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-green-500/20 flex items-center justify-center">
                <ThumbsUp size={14} className="text-green-400" />
              </div>
              <span className="font-medium text-green-400 text-sm">En Çok Övülenler</span>
            </div>
            <ul className="space-y-2.5">
              {praises.map((item, i) => (
                <li key={i} className="text-sm text-brand-muted">
                  <span className="text-green-400 mr-1.5">•</span>
                  {item.feature || item}
                  <SourceLink url={item.sourceUrl} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Top complaints */}
        {complaints.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-red-500/20 flex items-center justify-center">
                <ThumbsDown size={14} className="text-red-400" />
              </div>
              <span className="font-medium text-red-400 text-sm">En Çok Şikayetler</span>
            </div>
            <ul className="space-y-2.5">
              {complaints.map((item, i) => (
                <li key={i} className="text-sm text-brand-muted">
                  <span className="text-red-400 mr-1.5">•</span>
                  {item.issue || item}
                  <SourceLink url={item.sourceUrl} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Frequent questions */}
        {questions.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-brand-orange/20 flex items-center justify-center">
                <HelpCircle size={14} className="text-brand-orange" />
              </div>
              <span className="font-medium text-brand-orange text-sm">Satın Almadan Önce</span>
            </div>
            <ul className="space-y-3">
              {questions.map((item, i) => (
                <li key={i} className="text-sm">
                  <p className="text-brand-ink font-medium leading-snug">
                    {item.question || item}
                  </p>
                  {item.answer && (
                    <p className="text-brand-muted mt-0.5 leading-snug">{item.answer}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
