'use client';

import React from 'react';
import { PricingPlan } from '@/services/plan.service';
import {
  CheckCircle2,
  Sparkles,
  Zap,
  Building2,
  ArrowRight,
  Flame,
  MessageCircle,
  Lock,
} from 'lucide-react';
import {
  RAZORPAY_CHECKOUT_ENABLED,
  BETA_WHATSAPP_NUMBER,
  getBetaUpgradeWhatsAppUrl,
} from '@/lib/billing-config';

interface PricingCardMatrixProps {
  plans: PricingPlan[];
  currentTier: string;
  onUpgradeClick?: (tier: string) => void;
}

export const PricingCardMatrix: React.FC<PricingCardMatrixProps> = ({
  plans,
  currentTier,
  onUpgradeClick,
}) => {
  return (
    <div className="space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#3D5AFE] dark:text-[#536DFE] bg-[#3D5AFE]/10 dark:bg-[#3D5AFE]/20 px-3 py-1 rounded-full border border-[#3D5AFE]/25 inline-block">
          Plans & Pricing
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Accelerate Your Career with the Right Plan
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Scale your AI capabilities from essential job applications to unlimited deep career acceleration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch pt-4">
        {plans.map((plan) => {
          const isCurrent = currentTier === plan.tier;
          const isPro = plan.tier === 'PRO';
          const isSprintPass = plan.tier === 'SPRINT_PASS';

          return (
            <div
              key={plan.tier}
              className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 ${
                isPro
                  ? 'bg-gradient-to-b from-white via-indigo-50/20 to-white dark:from-[#111A46] dark:via-[#0E1538] dark:to-[#0A0F2B] border-2 border-[#3D5AFE] shadow-2xl shadow-[#3D5AFE]/15 scale-[1.02] z-10'
                  : isSprintPass
                  ? 'bg-gradient-to-b from-white via-amber-50/20 to-white dark:from-[#1A182E] dark:via-[#141226] dark:to-[#0D0B1C] border-2 border-amber-500/50 hover:border-amber-500/80 shadow-lg shadow-amber-500/10'
                  : 'bg-white/80 dark:bg-[#0E1538]/70 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Ribbon Badge */}
              {plan.highlight ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-gradient-to-r from-[#3D5AFE] to-indigo-600 text-white font-extrabold text-[10px] uppercase tracking-wider shadow-md whitespace-nowrap">
                  {plan.badge || 'Most Popular'}
                </div>
              ) : isSprintPass ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-extrabold text-[10px] uppercase tracking-wider shadow-md whitespace-nowrap">
                  {plan.badge || 'Best Seller'}
                </div>
              ) : null}

              {/* Card Header */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
                      isSprintPass
                        ? 'bg-amber-500/10 text-amber-500'
                        : isPro
                        ? 'bg-[#3D5AFE]/10 text-[#3D5AFE]'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {plan.tier === 'FREE' ? (
                      <Zap className="w-5 h-5 fill-current" />
                    ) : isSprintPass ? (
                      <Flame className="w-5 h-5 fill-current" />
                    ) : isPro ? (
                      <Sparkles className="w-5 h-5 fill-current" />
                    ) : (
                      <Building2 className="w-5 h-5" />
                    )}
                  </div>
                  {isCurrent && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                      Current Plan
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{plan.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 min-h-[34px]">
                    {plan.tagline}
                  </p>
                </div>

                {/* Price Display */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  {isSprintPass ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900 dark:text-white">
                        {plan.currency === 'USD' ? '$' : '₹'}{plan.priceMonthly?.toLocaleString('en-IN') || 199}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        / 7 days (one-time)
                      </span>
                    </div>
                  ) : plan.priceMonthly !== null ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900 dark:text-white">
                        {plan.currency === 'USD' ? '$' : '₹'}{plan.priceMonthly.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        / month
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">
                        Custom
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        institutional pricing
                      </span>
                    </div>
                  )}
                  <span className="text-[11px] font-bold text-[#3D5AFE] dark:text-cyan-400 mt-1 block">
                    {plan.tokenAllowance.toLocaleString()} AI Tokens
                    {isPro ? ' / month' : isSprintPass ? ' for 7 days' : ''}
                  </span>
                </div>

                {/* Features List */}
                <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="text-slate-600 dark:text-slate-300 leading-snug">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
                {isCurrent ? (
                  <button
                    disabled
                    className="w-full py-3 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs cursor-default flex items-center justify-center gap-2"
                  >
                    <span>Active Plan</span>
                  </button>
                ) : !RAZORPAY_CHECKOUT_ENABLED && plan.tier !== 'FREE' ? (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled
                      className="w-full py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 font-semibold text-[11px] cursor-not-allowed flex items-center justify-center gap-1.5 border border-slate-200 dark:border-slate-700/60"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Online Payment Paused (Beta)</span>
                    </button>
                    <a
                      href={getBetaUpgradeWhatsAppUrl(plan.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 rounded-2xl font-bold text-xs shadow-md transition-all duration-200 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp {BETA_WHATSAPP_NUMBER}</span>
                    </a>
                  </div>
                ) : (
                  <button
                    onClick={() => onUpgradeClick && onUpgradeClick(plan.tier)}
                    className={`w-full py-3 px-4 rounded-2xl font-bold text-xs shadow-md transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] ${
                      isPro
                        ? 'bg-[#3D5AFE] hover:bg-[#324ad4] text-white shadow-[#3D5AFE]/30'
                        : isSprintPass
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/25'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900'
                    }`}
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
