import React, { useState } from 'react';
import { AlertTriangle, Info, Lightbulb, ChevronDown, ChevronRight, CreditCard, Truck } from 'lucide-react';

const SEVERITY_STYLES = {
  high: {
    border: 'border-rose-500/30',
    bg: 'bg-rose-500/10',
    icon: AlertTriangle,
    iconClass: 'text-rose-400',
  },
  medium: {
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/10',
    icon: Lightbulb,
    iconClass: 'text-amber-400',
  },
  low: {
    border: 'border-sky-500/25',
    bg: 'bg-sky-500/10',
    icon: Info,
    iconClass: 'text-sky-400',
  },
};

const PANEL_META = {
  payments: {
    title: 'Payment status',
    description: 'Orders that need payment review',
    icon: CreditCard,
    empty: 'No payment issues right now.',
  },
  shipments: {
    title: 'Shipment status',
    description: 'Orders waiting for shipping updates',
    icon: Truck,
    empty: 'No shipment updates pending.',
  },
  other: {
    title: 'Catalog & store',
    description: 'Inventory, campaign, customer, and setup tasks',
    icon: Lightbulb,
    empty: 'No catalog or store suggestions.',
  },
};

function SuggestionCard({ item, onAction }) {
  const style = SEVERITY_STYLES[item.severity] || SEVERITY_STYLES.low;
  const Icon = style.icon;

  return (
    <button
      type="button"
      onClick={() => onAction(item)}
      className={`w-full text-left rounded-xl border ${style.border} ${style.bg} p-4 hover:brightness-110 transition-all group`}
    >
      <div className="flex gap-3">
        <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${style.iconClass}`} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white leading-snug">{item.title}</p>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.description}</p>
          <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold uppercase tracking-wider text-amber-300/90 group-hover:text-amber-200">
            {item.actionLabel}
            <ChevronRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </button>
  );
}

function SuggestionPanel({ type, items, onAction, collapsed = false, onToggle }) {
  const meta = PANEL_META[type];
  const Icon = meta.icon;
  const isCollapsible = typeof onToggle === 'function';
  const shouldShowItems = !isCollapsible || !collapsed;

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">{meta.title}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{meta.description}</p>
          </div>
        </div>
        {isCollapsible ? (
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400 hover:text-slate-200 shrink-0"
            aria-expanded={!collapsed}
            aria-controls={`${type}-suggestions-list`}
          >
            <span>{items.length}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
        ) : (
          <span className="text-[10px] uppercase tracking-wider text-slate-500 shrink-0">
            {items.length}
          </span>
        )}
      </div>

      {shouldShowItems && (items.length > 0 ? (
        <div id={`${type}-suggestions-list`} className="space-y-3">
          {items.slice(0, 5).map((item) => (
            <SuggestionCard key={item.id} item={item} onAction={onAction} />
          ))}
          {items.length > 5 && (
            <p className="text-xs text-slate-500 text-center">
              +{items.length - 5} more in this group
            </p>
          )}
        </div>
      ) : (
        <div id={`${type}-suggestions-list`} className="rounded-xl border border-emerald-500/15 bg-emerald-500/10 p-4 text-xs text-emerald-200/90">
          {meta.empty}
        </div>
      ))}
    </section>
  );
}

export default function AdminSuggestions({ insights, onAction }) {
  const [expandedPanel, setExpandedPanel] = useState(null);

  if (!insights?.length) {
    return (
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5 text-sm text-emerald-200/90">
        All clear — no urgent catalog, promo, or order actions right now.
      </div>
    );
  }

  const paymentInsights = insights.filter((item) => item.id?.startsWith('pay-'));
  const shipmentInsights = insights.filter((item) => item.id?.startsWith('ship-'));
  const otherInsights = insights.filter(
    (item) => !item.id?.startsWith('pay-') && !item.id?.startsWith('ship-')
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Suggested actions</h2>
        <span className="text-[10px] uppercase tracking-wider text-slate-500">
          {insights.length} item{insights.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
        <SuggestionPanel
          type="payments"
          items={paymentInsights}
          onAction={onAction}
          collapsed={expandedPanel !== 'payments'}
          onToggle={() =>
            setExpandedPanel((value) => (value === 'payments' ? null : 'payments'))
          }
        />
        <SuggestionPanel
          type="shipments"
          items={shipmentInsights}
          onAction={onAction}
          collapsed={expandedPanel !== 'shipments'}
          onToggle={() =>
            setExpandedPanel((value) => (value === 'shipments' ? null : 'shipments'))
          }
        />
        <SuggestionPanel
          type="other"
          items={otherInsights}
          onAction={onAction}
          collapsed={expandedPanel !== 'other'}
          onToggle={() => setExpandedPanel((value) => (value === 'other' ? null : 'other'))}
        />
      </div>
    </div>
  );
}
