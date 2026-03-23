import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Check, Save } from 'lucide-react';
import { useCases, useIntake, useSubmitIntake } from '../../hooks/useQueries';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

const STEPS = [
  'Personal Information',
  'Investment Details',
  'Source of Funds',
  'Business Intent',
  'Timeline',
  'Supporting Documents',
];

export function PortalIntake() {
  const { data: cases } = useCases();
  const myCase = cases?.[0];
  const { data: intakeData, isLoading } = useIntake(myCase?.id);
  const submitIntake = useSubmitIntake();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, any>>({
    personal: {},
    investment: {},
    sourceOfFunds: {},
    businessIntent: {},
    timeline: {},
    documents: {},
  });

  const existingSubmission = intakeData?.[0];

  if (isLoading) return <LoadingSpinner />;

  // If already submitted, show read-only
  if (existingSubmission) {
    const data = existingSubmission.data as any;
    return (
      <div>
        <h1 className="font-serif text-2xl text-gray-900 mb-1">Intake Questionnaire</h1>
        <p className="text-sm text-stone-500 mb-6">
          Submitted {new Date(existingSubmission.submittedAt).toLocaleDateString()}
        </p>

        <div className="space-y-6">
          {Object.entries(data).map(([section, fields]: [string, any]) => (
            <div key={section} className="card">
              <h3 className="font-medium text-gray-900 capitalize mb-3">
                {section.replace(/([A-Z])/g, ' $1').trim()}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(fields).map(([key, value]: [string, any]) => (
                  <div key={key}>
                    <p className="text-xs text-stone-400 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p className="text-sm text-gray-900 mt-0.5">
                      {Array.isArray(value) ? value.join(', ') : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const updateField = (section: string, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleSubmit = () => {
    if (!myCase) return;
    submitIntake.mutate({ caseId: myCase.id, data: formData });
  };

  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div>
      <h1 className="font-serif text-2xl text-gray-900 mb-1">Intake Questionnaire</h1>
      <p className="text-sm text-stone-500 mb-6">Help us understand your case</p>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-900">Step {step + 1} of {STEPS.length}</span>
          <span className="text-sm text-stone-400">{pct}%</span>
        </div>
        <div className="w-full bg-stone-200 rounded-full h-2">
          <div className="bg-teal-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-stone-500 mt-2">{STEPS[step]}</p>
      </div>

      <div className="card min-h-[300px]">
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="label">Full Legal Name</label>
              <input className="input" value={formData.personal.fullName || ''} onChange={(e) => updateField('personal', 'fullName', e.target.value)} />
            </div>
            <div>
              <label className="label">Canadian Province</label>
              <select className="input" value={formData.personal.province || ''} onChange={(e) => updateField('personal', 'province', e.target.value)}>
                <option value="">Select province</option>
                {['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland', 'Nova Scotia', 'Ontario', 'PEI', 'Quebec', 'Saskatchewan'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Citizenship Confirmation</label>
              <select className="input" value={formData.personal.citizenship || ''} onChange={(e) => updateField('personal', 'citizenship', e.target.value)}>
                <option value="">Select</option>
                <option value="Canadian">Canadian Citizen</option>
                <option value="Canadian PR">Canadian Permanent Resident</option>
                <option value="Other">Other (specify)</option>
              </select>
            </div>
            <div>
              <label className="label">Spouse Name (if applicable)</label>
              <input className="input" value={formData.personal.spouseName || ''} onChange={(e) => updateField('personal', 'spouseName', e.target.value)} placeholder="Leave blank if N/A" />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="label">Investment Amount Range (USD)</label>
              <select className="input" value={formData.investment.amount || ''} onChange={(e) => updateField('investment', 'amount', e.target.value)}>
                <option value="">Select range</option>
                <option value="100000-150000">$100,000 – $150,000</option>
                <option value="150000-200000">$150,000 – $200,000</option>
                <option value="200000-300000">$200,000 – $300,000</option>
                <option value="300000+">$300,000+</option>
              </select>
            </div>
            <div>
              <label className="label">Investment Type</label>
              <select className="input" value={formData.investment.type || ''} onChange={(e) => updateField('investment', 'type', e.target.value)}>
                <option value="">Select</option>
                <option value="franchise">Franchise</option>
                <option value="acquisition">Business Acquisition</option>
                <option value="expansion">Business Expansion</option>
              </select>
            </div>
            <div>
              <label className="label">Target Business Description</label>
              <textarea className="input min-h-[80px]" value={formData.investment.businessDescription || ''} onChange={(e) => updateField('investment', 'businessDescription', e.target.value)} placeholder="Describe the business you plan to invest in..." />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="label">Source of Funds (select all that apply)</label>
              <div className="space-y-2 mt-2">
                {['Home equity', 'RRSP/TFSA', 'Business proceeds', 'Personal savings', 'Gift', 'Inheritance', 'Loan'].map((src) => (
                  <label key={src} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-stone-300 text-teal-500 focus:ring-teal-500"
                      checked={(formData.sourceOfFunds.sources || []).includes(src)}
                      onChange={(e) => {
                        const current = formData.sourceOfFunds.sources || [];
                        updateField('sourceOfFunds', 'sources',
                          e.target.checked ? [...current, src] : current.filter((s: string) => s !== src)
                        );
                      }}
                    />
                    {src}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Documentation Readiness</label>
              <select className="input" value={formData.sourceOfFunds.documentationReady || ''} onChange={(e) => updateField('sourceOfFunds', 'documentationReady', e.target.value)}>
                <option value="">Select</option>
                <option value="ready">All documents ready</option>
                <option value="mostly">Most documents available</option>
                <option value="partial">Some documents available</option>
                <option value="not_started">Haven't started gathering</option>
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="label">Will you manage the business day-to-day?</label>
              <select className="input" value={formData.businessIntent.willManage ?? ''} onChange={(e) => updateField('businessIntent', 'willManage', e.target.value === 'true')}>
                <option value="">Select</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div>
              <label className="label">Any prior U.S. business experience?</label>
              <select className="input" value={formData.businessIntent.priorUSBusiness ?? ''} onChange={(e) => updateField('businessIntent', 'priorUSBusiness', e.target.value === 'true')}>
                <option value="">Select</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div>
              <label className="label">Relevant Experience</label>
              <textarea className="input min-h-[80px]" value={formData.businessIntent.experience || ''} onChange={(e) => updateField('businessIntent', 'experience', e.target.value)} placeholder="Describe your relevant professional experience..." />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="label">Target U.S. Entry Date</label>
              <input type="date" className="input" value={formData.timeline.targetDate || ''} onChange={(e) => updateField('timeline', 'targetDate', e.target.value)} />
            </div>
            <div>
              <label className="label">Flexibility Range</label>
              <select className="input" value={formData.timeline.flexibility || ''} onChange={(e) => updateField('timeline', 'flexibility', e.target.value)}>
                <option value="">Select</option>
                <option value="1 month">1 month</option>
                <option value="2-3 months">2-3 months</option>
                <option value="6+ months">6+ months</option>
              </select>
            </div>
            <div>
              <label className="label">Canadian Business Continuity Plan</label>
              <textarea className="input min-h-[80px]" value={formData.timeline.canadianBusinessPlan || ''} onChange={(e) => updateField('timeline', 'canadianBusinessPlan', e.target.value)} placeholder="How will you manage Canadian obligations during the visa period?" />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <p className="text-sm text-stone-500 mb-4">
              Check which documents you have ready. You'll upload them in the Documents section after submitting this form.
            </p>
            {['Passport (valid)', 'Last 3 years of tax returns', 'Bank statements (6+ months)', 'Business plan', 'Franchise/purchase agreement'].map((doc) => (
              <label key={doc} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-stone-300 text-teal-500 focus:ring-teal-500"
                  checked={(formData.documents[doc.replace(/\s/g, '')] || false)}
                  onChange={(e) => updateField('documents', doc.replace(/\s/g, ''), e.target.checked)}
                />
                {doc}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button
          className="btn-ghost"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>
        {step < STEPS.length - 1 ? (
          <button className="btn-primary" onClick={() => setStep((s) => s + 1)}>
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button className="btn-teal" onClick={handleSubmit} disabled={submitIntake.isPending}>
            <Check className="w-4 h-4" />
            Submit Questionnaire
          </button>
        )}
      </div>
    </div>
  );
}
