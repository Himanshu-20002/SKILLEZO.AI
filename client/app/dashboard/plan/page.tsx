'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Zap, Sparkles, MessageCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/dashboard/common/PageHeader';
import { PlanUsageGauge } from '@/components/dashboard/plan/PlanUsageGauge';
import { PricingCardMatrix } from '@/components/dashboard/plan/PricingCardMatrix';
import { TokenHistoryTable } from '@/components/dashboard/plan/TokenHistoryTable';
import {
  planService,
  PlanDetails,
  PricingPlan,
  TokenUsageLogItem,
} from '@/services/plan.service';
import { billingService } from '@/services/billing.service';
import {
  RAZORPAY_CHECKOUT_ENABLED,
  BETA_WHATSAPP_NUMBER,
  getBetaUpgradeWhatsAppUrl,
} from '@/lib/billing-config';
import { toast } from 'sonner';

export default function PlanAndUsagePage() {
  const [plan, setPlan] = useState<PlanDetails | null>(null);
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);
  const [logs, setLogs] = useState<TokenUsageLogItem[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const [planData, pricingData, usageData] = await Promise.all([
        planService.getPlanStatus(),
        planService.getPricingPlans(),
        planService.getUsageHistory(page, 15),
      ]);

      setPlan(planData);
      setPricingPlans(pricingData.plans);
      setLogs(usageData.history);
      setTotalPages(usageData.totalPages);
      setTotalRecords(usageData.totalRecords);
    } catch (err: any) {
      console.error('[Plan Page Error]:', err);
      toast.error('Failed to load plan details', {
        description: err?.message || 'Please refresh the page.',
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Listen to telemetry event to refresh plan automatically if tokens were deducted
  useEffect(() => {
    const handleTokensUpdated = () => {
      loadData(true);
    };

    window.addEventListener('skillezo:tokens-updated', handleTokensUpdated);
    return () => {
      window.removeEventListener('skillezo:tokens-updated', handleTokensUpdated);
    };
  }, [loadData]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleUpgradeClick = async (tier = 'PRO') => {
    if (tier === 'ENTERPRISE') {
      toast.info('Enterprise Tier Inquiry', {
        description: `Contact us on WhatsApp (${BETA_WHATSAPP_NUMBER}) or support@skillezo.ai for institutional packages.`,
      });
      return;
    }

    const billingCycle = tier === 'SPRINT_PASS' ? 'SPRINT_PASS' : 'MONTHLY';
    const planName = tier === 'SPRINT_PASS' ? '7-Day Sprint Pass' : 'SKILLEZO Pro';

    if (!RAZORPAY_CHECKOUT_ENABLED) {
      toast.info('Online checkout is paused for Beta Launch', {
        description: `Message us on WhatsApp (${BETA_WHATSAPP_NUMBER}) to upgrade to ${planName}.`,
      });
      window.open(getBetaUpgradeWhatsAppUrl(planName), '_blank', 'noopener,noreferrer');
      return;
    }

    try {
      toast.loading(`Initiating secure checkout for ${planName}...`, { id: 'checkout-toast' });
      await billingService.startCheckout({
        billingCycle,
        onSuccess: (result) => {
          toast.dismiss('checkout-toast');
          toast.success(tier === 'SPRINT_PASS' ? '7-Day Sprint Pass Activated!' : 'Upgraded to SKILLEZO Pro!', {
            description: result.message || 'Your account has been upgraded.',
          });
          loadData(true);
        },
        onError: (err) => {
          toast.dismiss('checkout-toast');
          toast.error('Payment Failed or Cancelled', {
            description: err?.message || 'Could not complete checkout.',
          });
        },
        onDismiss: () => {
          toast.dismiss('checkout-toast');
        },
      });
    } catch (err: any) {
      toast.dismiss('checkout-toast');
      toast.error('Upgrade Error', {
        description: err?.message || 'Failed to initiate payment.',
      });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-12">
        {/* Page Header */}
        <PageHeader
          title="Plan & AI Token Quota"
          description="Manage your platform subscription tier, monitor AI token consumption, and view usage history."
          actions={
            <button
              onClick={() => loadData(true)}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Refresh Balance'}</span>
            </button>
          }
        />

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-64 rounded-3xl bg-slate-200 dark:bg-slate-800/60" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800/60" />
              <div className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800/60" />
              <div className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800/60" />
            </div>
          </div>
        ) : plan ? (
          <>
            {!RAZORPAY_CHECKOUT_ENABLED && (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-500/10 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    Beta Launch — Direct WhatsApp Upgrades Enabled
                  </p>
                  <p className="text-xs text-emerald-700/90 dark:text-emerald-200/80">
                    Online payment gateway is paused during Beta. Message us on WhatsApp ({BETA_WHATSAPP_NUMBER}) to pay directly and get your plan activated immediately.
                  </p>
                </div>
                <a
                  href={getBetaUpgradeWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp {BETA_WHATSAPP_NUMBER}</span>
                </a>
              </div>
            )}

            {/* 1. Hero Quota & Consumption Gauge */}
            <PlanUsageGauge plan={plan} onUpgradeClick={() => handleUpgradeClick('PRO')} />

            {/* 2. Pricing & Tier Comparison Matrix */}
            <PricingCardMatrix
              plans={pricingPlans}
              currentTier={plan.tier}
              onUpgradeClick={handleUpgradeClick}
            />

            {/* 3. Token Audit History */}
            <TokenHistoryTable
              logs={logs}
              page={page}
              totalPages={totalPages}
              totalRecords={totalRecords}
              onPageChange={handlePageChange}
              isLoading={isRefreshing}
            />
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
