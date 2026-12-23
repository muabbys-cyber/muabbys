import React, { useState } from 'react';
import { Upload, Plus, Trash2, Save, CheckCircle2, Image as ImageIcon, MessageSquare, HelpCircle } from 'lucide-react';
import { uploadAssetToCloudinary } from '../lib/cloudinary';

/**
 * Reusable Cloudinary Media Upload Button with live progress bar & plain-English error display
 */
export function CloudinaryUploadButton({
  label = 'Upload Photo',
  accept = 'image/*',
  folder = 'muabbys/banners',
  resourceType = 'image',
  settings,
  onUploaded,
  className = '',
}) {
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrMsg('');
    setBusy(true);
    setProgress(8);
    try {
      const res = await uploadAssetToCloudinary(file, {
        folder,
        resourceType,
        cloudName: settings?.cloudinary_cloud_name,
        uploadPreset: settings?.cloudinary_upload_preset,
        onProgress: (p) => setProgress(p),
      });
      onUploaded?.(res);
    } catch (err) {
      setErrMsg(err?.message || 'Upload failed. Please check your internet and try again.');
    } finally {
      setBusy(false);
      setTimeout(() => setProgress(0), 600);
    }
  };

  return (
    <div className="space-y-1.5">
      <label
        className={`cursor-pointer inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
          busy
            ? 'bg-slate-200 text-slate-500 pointer-events-none'
            : 'bg-[#2B9FD9] hover:bg-[#1B86BC] text-white'
        } ${className}`}
      >
        <Upload className="w-3.5 h-3.5" />
        <span>{busy ? `Uploading ${progress}%...` : label}</span>
        <input type="file" accept={accept} onChange={handleFile} disabled={busy} className="hidden" />
      </label>

      {busy && (
        <div className="w-full h-1.5 bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-[#FFD400] transition-all duration-200"
            style={{ width: `${Math.max(10, progress)}%` }}
          />
        </div>
      )}

      {errMsg && (
        <div className="p-2 bg-[#FEF2F2] border border-rose-200 text-[11px] text-rose-800 leading-snug">
          {errMsg}
        </div>
      )}
    </div>
  );
}

/**
 * TAB: Banners, Company Story, Business Hours & Trade FAQ
 */
export function PagesAndBannersPanel({ settings, siteContent, onUpdateSiteContent, onSaveSiteContent, saving }) {
  const { banners, company, faqs } = siteContent;

  const setBanner = (key, val) =>
    onUpdateSiteContent({ ...siteContent, banners: { ...banners, [key]: val } });

  const setCompany = (key, val) =>
    onUpdateSiteContent({ ...siteContent, company: { ...company, [key]: val } });

  const updateFaq = (idx, field, val) => {
    const next = [...faqs];
    next[idx] = { ...next[idx], [field]: val };
    onUpdateSiteContent({ ...siteContent, faqs: next });
  };

  const addFaq = () => {
    onUpdateSiteContent({
      ...siteContent,
      faqs: [...faqs, { id: `faq-${Date.now()}`, q: '', a: '' }],
    });
  };

  const removeFaq = (idx) => {
    onUpdateSiteContent({
      ...siteContent,
      faqs: faqs.filter((_, i) => i !== idx),
    });
  };

  const BANNER_SLOTS = [
    { key: 'personal_wear_image', title: 'Homepage · Personal Wear Poster', hint: '4:3 horizontal poster' },
    { key: 'wholesale_stock_image', title: 'Homepage · Wholesale Stock Poster', hint: '4:3 horizontal poster' },
    { key: 'corporate_founder_image', title: 'Corporate Page · Founder Portrait', hint: '4:3 executive photo' },
    { key: 'about_hero_image', title: 'About Us · Hero Showcase Photo', hint: '4:3 horizontal photo' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Save Bar */}
      <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#0B2E52]">
            Campaign Banners, Company Story &amp; Trade FAQ
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload new banners via Cloudinary or update text on About, Corporate, and Contact pages.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={onSaveSiteContent}
          className="w-full sm:w-auto px-5 py-2.5 bg-[#0B2E52] hover:bg-[#071E36] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4 text-[#FFD400]" />
          <span>{saving ? 'Saving...' : 'Save Page Changes'}</span>
        </button>
      </div>

      {/* 4 Editable Campaign & Corporate Banner Slots */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
          <ImageIcon className="w-4 h-4 text-[#2B9FD9]" />
          <span>Campaign Posters &amp; Corporate Portraits</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BANNER_SLOTS.map((slot) => (
            <div key={slot.key} className="border border-slate-200 bg-[#F7FAFC] p-3 space-y-3">
              <div className="aspect-[4/3] w-full bg-slate-100 border border-slate-200 overflow-hidden">
                <img
                  src={banners[slot.key]}
                  alt={slot.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0B2E52]">{slot.title}</div>
                <div className="text-[11px] text-slate-500">{slot.hint}</div>
              </div>
              <CloudinaryUploadButton
                label="Upload New Image"
                folder="muabbys/banners"
                settings={settings}
                className="w-full"
                onUploaded={({ url }) => setBanner(slot.key, url)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* About Story, Founder Quote & Business Hours */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
          About Us &amp; Official Business Hours
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">About Page Headline</label>
            <input
              type="text"
              value={company.about_headline || ''}
              onChange={(e) => setCompany('about_headline', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">About Intro Paragraph</label>
            <textarea
              rows={2}
              value={company.about_intro || ''}
              onChange={(e) => setCompany('about_intro', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Story (Paragraph 1)</label>
            <textarea
              rows={3}
              value={company.story_p1 || ''}
              onChange={(e) => setCompany('story_p1', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Story (Paragraph 2)</label>
            <textarea
              rows={3}
              value={company.story_p2 || ''}
              onChange={(e) => setCompany('story_p2', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Founder / Management Quote</label>
            <textarea
              rows={2}
              value={company.founder_quote || ''}
              onChange={(e) => setCompany('founder_quote', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Quote Attribution (Founder Name)</label>
            <input
              type="text"
              value={company.founder_attribution || ''}
              onChange={(e) => setCompany('founder_attribution', e.target.value)}
              placeholder="e.g. Abigail, Founder & CEO"
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Corporate Trade SLA Line</label>
            <input
              type="text"
              value={company.corporate_sla || ''}
              onChange={(e) => setCompany('corporate_sla', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Weekday Hours</label>
            <input
              type="text"
              value={company.business_hours_weekday || ''}
              onChange={(e) => setCompany('business_hours_weekday', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Saturday Hours</label>
            <input
              type="text"
              value={company.business_hours_saturday || ''}
              onChange={(e) => setCompany('business_hours_saturday', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
            />
          </div>
        </div>
      </div>

      {/* Trade Policies & FAQ Editor */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
            <HelpCircle className="w-4 h-4 text-[#2B9FD9]" />
            <span>Official Trade &amp; Delivery FAQ ({faqs.length})</span>
          </div>
          <button
            type="button"
            onClick={addFaq}
            className="px-3 py-1.5 bg-[#EEF8FD] border border-[#2B9FD9] text-[#0B2E52] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Question</span>
          </button>
        </div>

        {faqs.length === 0 ? (
          <div className="p-6 text-center bg-[#F7FAFC] border border-dashed border-slate-300 text-xs text-slate-500">
            No FAQ items yet. Tap “Add Question” to answer common customer &amp; wholesale questions.
          </div>
        ) : (
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={faq.id || idx} className="p-3.5 bg-[#F7FAFC] border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2B9FD9]">
                    Question {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFaq(idx)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete FAQ"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.q}
                  onChange={(e) => updateFaq(idx, 'q', e.target.value)}
                  placeholder="Enter question..."
                  className="w-full px-3 py-2 text-xs font-semibold border border-slate-300 bg-white focus:outline-none focus:border-[#2B9FD9]"
                />
                <textarea
                  rows={2}
                  value={faq.a}
                  onChange={(e) => updateFaq(idx, 'a', e.target.value)}
                  placeholder="Enter clear plain-English answer..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#2B9FD9]"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * TAB: Customer Reviews & 4 On-Foot Lookbook Portraits
 */
export function ReviewsAndLookbookPanel({
  settings,
  products = [],
  siteContent,
  onUpdateSiteContent,
  onSaveSiteContent,
  saving,
}) {
  const { reviews, lookbook_frames } = siteContent;
  const [newRev, setNewRev] = useState({
    name: '',
    city: 'Accra',
    buyerType: 'Retail Buyer',
    productSlug: products[0]?.slug || '',
    itemMeta: 'Size EU 42',
    quote: '',
  });
  const [formErr, setFormErr] = useState('');

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newRev.name.trim() || !newRev.quote.trim()) {
      setFormErr('Please enter the customer name and their review message.');
      return;
    }
    setFormErr('');
    const linked = products.find((p) => p.slug === newRev.productSlug) || products[0];
    const item = {
      id: `rev-${Date.now()}`,
      name: newRev.name.trim(),
      city: newRev.city.trim() || 'Ghana',
      buyerType: newRev.buyerType,
      item: linked?.name || 'Handcrafted Footwear',
      itemMeta: newRev.itemMeta.trim() || 'Verified Order',
      productImg: linked?.image_url || '/products/slippers/slipper-17-royal-blue-white-cross.webp',
      productSlug: linked?.slug || '',
      quote: newRev.quote.trim(),
    };
    onUpdateSiteContent({ ...siteContent, reviews: [item, ...reviews] });
    setNewRev({ name: '', city: 'Accra', buyerType: 'Retail Buyer', productSlug: products[0]?.slug || '', itemMeta: 'Size EU 42', quote: '' });
  };

  const removeReview = (idx) => {
    onUpdateSiteContent({
      ...siteContent,
      reviews: reviews.filter((_, i) => i !== idx),
    });
  };

  const updateLookbook = (idx, patch) => {
    const next = [...lookbook_frames];
    next[idx] = { ...next[idx], ...patch };
    onUpdateSiteContent({ ...siteContent, lookbook_frames: next });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#0B2E52]">
            Customer Reviews &amp; On-Foot Lookbook
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add real customer testimonials and update the 4 on-foot worn photos shown on the homepage.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={onSaveSiteContent}
          className="w-full sm:w-auto px-5 py-2.5 bg-[#0B2E52] hover:bg-[#071E36] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4 text-[#FFD400]" />
          <span>{saving ? 'Saving...' : 'Save Reviews & Lookbook'}</span>
        </button>
      </div>

      {/* Add New Customer Review Form */}
      <form onSubmit={handleAddReview} className="bg-white border border-slate-200 p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
          <MessageSquare className="w-4 h-4 text-[#2B9FD9]" />
          <span>Add Real Customer Review</span>
        </div>

        {formErr && (
          <div className="p-2.5 bg-[#FEF2F2] border border-rose-200 text-xs text-rose-800">{formErr}</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={newRev.name}
            onChange={(e) => setNewRev({ ...newRev, name: e.target.value })}
            placeholder="Customer Name (e.g. Kwame A.) *"
            className="px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
          />
          <input
            type="text"
            value={newRev.city}
            onChange={(e) => setNewRev({ ...newRev, city: e.target.value })}
            placeholder="City (e.g. Kumasi, Accra)"
            className="px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
          />
          <select
            value={newRev.buyerType}
            onChange={(e) => setNewRev({ ...newRev, buyerType: e.target.value })}
            className="px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#2B9FD9]"
          >
            <option>Retail Buyer</option>
            <option>Boutique Reseller</option>
            <option>Wedding Order</option>
            <option>Corporate Client</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={newRev.productSlug}
            onChange={(e) => setNewRev({ ...newRev, productSlug: e.target.value })}
            className="px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#2B9FD9]"
          >
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                Shoe Bought: {p.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newRev.itemMeta}
            onChange={(e) => setNewRev({ ...newRev, itemMeta: e.target.value })}
            placeholder="Size / Pack note (e.g. Size EU 43 or 12-Pair Carton)"
            className="px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
          />
        </div>

        <textarea
          rows={2}
          value={newRev.quote}
          onChange={(e) => setNewRev({ ...newRev, quote: e.target.value })}
          placeholder="What did the customer say about the footwear or delivery? *"
          className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
        />

        <button
          type="submit"
          className="px-4 py-2 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Review (Then Tap Save Above)</span>
        </button>
      </form>

      {/* Existing Reviews List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {reviews.length === 0 ? (
          <div className="sm:col-span-2 bg-white border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
            No customer reviews listed yet. Add your first verified customer story above.
          </div>
        ) : (
          reviews.map((rev, idx) => (
            <div key={rev.id || idx} className="bg-white border border-slate-200 p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#0B2E52]">
                    {rev.name} · <span className="text-[#2B9FD9]">{rev.city}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">{rev.buyerType} · {rev.item}</div>
                </div>
                <button
                  type="button"
                  onClick={() => removeReview(idx)}
                  aria-label="Remove review"
                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">“{rev.quote}”</p>
            </div>
          ))
        )}
      </div>

      {/* 4 On-Foot Lookbook Portraits */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
          4 On-Foot Lookbook Portraits (Homepage)
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {lookbook_frames.map((frame, idx) => (
            <div key={idx} className="border border-slate-200 bg-[#F7FAFC] p-2.5 space-y-2">
              <div className="aspect-[4/5] bg-slate-100 overflow-hidden border border-slate-200">
                <img src={frame.src} alt={frame.caption} className="w-full h-full object-cover" />
              </div>
              <input
                type="text"
                value={frame.caption}
                onChange={(e) => updateLookbook(idx, { caption: e.target.value })}
                placeholder="Caption"
                className="w-full px-2 py-1.5 text-[11px] font-semibold border border-slate-300 bg-white"
              />
              <input
                type="text"
                value={frame.context}
                onChange={(e) => updateLookbook(idx, { context: e.target.value })}
                placeholder="Styling note"
                className="w-full px-2 py-1.5 text-[11px] border border-slate-300 bg-white"
              />
              <CloudinaryUploadButton
                label="Swap Photo"
                folder="muabbys/lookbook"
                settings={settings}
                className="w-full text-[10px] py-1.5"
                onUploaded={({ url }) => updateLookbook(idx, { src: url })}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
