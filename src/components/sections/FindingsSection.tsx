import React, { useState } from 'react';
import { FiChevronDown, FiCheck, FiAlertCircle, FiInfo } from 'react-icons/fi';

interface FindingsSectionProps {
  positive: string[];
  negative: string[];
  notes: string[];
}

/**
 * FindingsSection Component
 * Displays professional analysis findings with expandable sections
 */
const FindingsSection: React.FC<FindingsSectionProps> = ({ positive, negative, notes }) => {
  const [expandedSections, setExpandedSections] = useState({
    positive: positive.length <= 5,
    negative: negative.length <= 5,
    notes: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="w-full space-y-4">
      {/* Positive Findings */}
      {positive.length > 0 && (
        <div className="w-full bg-white rounded-lg border border-green-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
          <button
            onClick={() => toggleSection('positive')}
            className="w-full px-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 flex items-center justify-between hover:from-green-100 hover:to-emerald-100 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-white flex-shrink-0">
                <FiCheck size={16} />
              </div>
              <div className="text-left min-w-0">
                <h3 className="font-bold text-lg text-green-900">Aspectos Positivos</h3>
                <p className="text-xs text-green-600 mt-0.5">{positive.length} hallazgo{positive.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <FiChevronDown
              size={20}
              className={`text-green-600 transition-transform flex-shrink-0 ml-2 ${
                expandedSections.positive ? 'rotate-180' : ''
              }`}
            />
          </button>

          {expandedSections.positive && (
            <div className="px-6 py-4 bg-gradient-to-b from-white to-green-50 space-y-3">
              {positive.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <FiCheck className="text-green-600 flex-shrink-0 mt-0.5" size={18} />
                  <p className="text-sm text-slate-700 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Negative/Warning Findings */}
      {negative.length > 0 && (
        <div className="w-full bg-white rounded-lg border border-red-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
          <button
            onClick={() => toggleSection('negative')}
            className="w-full px-6 py-4 bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-200 flex items-center justify-between hover:from-red-100 hover:to-orange-100 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white flex-shrink-0">
                <FiAlertCircle size={16} />
              </div>
              <div className="text-left min-w-0">
                <h3 className="font-bold text-lg text-red-900">Aspectos a Mejorar</h3>
                <p className="text-xs text-red-600 mt-0.5">{negative.length} área{negative.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <FiChevronDown
              size={20}
              className={`text-red-600 transition-transform flex-shrink-0 ml-2 ${
                expandedSections.negative ? 'rotate-180' : ''
              }`}
            />
          </button>

          {expandedSections.negative && (
            <div className="px-6 py-4 bg-gradient-to-b from-white to-red-50 space-y-3">
              {negative.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <FiAlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
                  <p className="text-sm text-slate-700 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      {notes.length > 0 && (
        <div className="w-full bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
          <button
            onClick={() => toggleSection('notes')}
            className="w-full px-6 py-4 bg-gradient-to-r from-slate-50 to-gray-50 border-b border-slate-200 flex items-center justify-between hover:from-slate-100 hover:to-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-600 flex items-center justify-center text-white flex-shrink-0">
                <FiInfo size={16} />
              </div>
              <div className="text-left min-w-0">
                <h3 className="font-bold text-lg text-slate-900">Notas Aclaratorias</h3>
                <p className="text-xs text-slate-600 mt-0.5">{notes.length} nota{notes.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <FiChevronDown
              size={20}
              className={`text-slate-600 transition-transform flex-shrink-0 ml-2 ${
                expandedSections.notes ? 'rotate-180' : ''
              }`}
            />
          </button>

          {expandedSections.notes && (
            <div className="px-6 py-4 bg-gradient-to-b from-white to-slate-50 space-y-3">
              {notes.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <FiInfo className="text-slate-600 flex-shrink-0 mt-0.5" size={18} />
                  <p className="text-sm text-slate-700 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FindingsSection;
