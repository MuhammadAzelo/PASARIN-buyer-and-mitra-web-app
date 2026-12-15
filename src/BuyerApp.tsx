import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { BudgetInputPage } from './components/BudgetInputPage';
import { ChatBot } from './components/ChatBot';
import { DashboardPage } from './components/DashboardPage';
import { HistoryPage } from './components/HistoryPage';
import { LandingPage } from './components/LandingPage';
import { Navigation } from './components/Navigation';
import { OptimizerPage } from './components/OptimizerPage';
import { PriceComparisonPage } from './components/PriceComparisonPage';
import { ProfilePage } from './components/ProfilePage';
import { SavingsPage } from './components/SavingsPage';
import { ShoppingListPage } from './components/ShoppingListPage';
import { UpgradeModal } from './components/UpgradeModal';
import { WorkflowStepper } from './components/WorkflowStepper';
import { usePasarinState } from './hooks/usePasarinState';
import type { PageId, UserSegment } from './types';

export function BuyerApp() {
  const {
    state,
    activePage,
    setActivePage,
    selectedCompareItemId,
    setSelectedCompareItemId,
    strategies,
    bestStrategy,
    overallBestStrategy,
    checklistCompleted,
    periodTransactions,
    periodSpent,
    isLoadingNearbyStores,
    locationError,
    checkoutNotice,
    dismissCheckoutNotice,
    step1Ready,
    step2Ready,
    isPageUnlocked,
    getLockedReason,
    markPriceCompared,
    resetWorkflowCycle,
    isPremium,
    togglePremium,
    applyExtraSuggestion,
    toggleFreeExploreMode,
    startDemo,
    login,
    register,
    logout,
    updateBudget,
    toggleItemChecked,
    checkAllItems,
    finalizeCheckedItems,
    updateItemQuantity,
    cycleItemPriority,
    removeItem,
    addItem,
    applyStrategy,
    updateUserPreferences,
    addStoreReview,
    detectNearbyStores,
    resetDemoData,
  } = usePasarinState();

  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');
  const [authPresetSegment, setAuthPresetSegment] = useState<UserSegment>(state.user.segment);
  const [lockedBanner, setLockedBanner] = useState<{ message: string; nextTarget: PageId } | null>(null);
  const [aiPrompt, setAiPrompt] = useState<{ text: string; id: number } | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (activePage === 'price-comparison') {
      markPriceCompared();
    }
    if (
      checklistCompleted &&
      (activePage === 'dashboard' ||
        activePage === 'budget' ||
        activePage === 'savings' ||
        activePage === 'profile')
    ) {
      resetWorkflowCycle();
    }
  }, [activePage, checklistCompleted]);

  const handleOpenAuth = (tab: 'login' | 'register' = 'login', segment?: UserSegment) => {
    setAuthInitialTab(tab);
    if (segment) setAuthPresetSegment(segment);
    setActivePage('auth');
  };

  if (activePage === 'landing' || (!state.isAuthenticated && activePage !== 'auth')) {
    return (
      <LandingPage
        onOpenAuth={handleOpenAuth}
        onStartDemo={(segment) => startDemo(segment)}
      />
    );
  }

  if (activePage === 'auth') {
    return (
      <AuthScreen
        defaultEmail={state.user.email}
        defaultName={state.user.name}
        defaultSegment={authPresetSegment}
        initialTab={authInitialTab}
        onBackToLanding={() => setActivePage('landing')}
        onLogin={login}
        onRegister={register}
      />
    );
  }

  const handleNavigate = (page: PageId) => {
    if (
      checklistCompleted &&
      (page === 'dashboard' || page === 'budget' || page === 'savings' || page === 'profile')
    ) {
      resetWorkflowCycle();
      setLockedBanner(null);
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const reason = getLockedReason(page);
    if (reason) {
      const nextTarget: PageId = !step1Ready
        ? 'budget'
        : !step2Ready
        ? 'optimizer'
        : 'price-comparison';
      setLockedBanner({ message: reason, nextTarget });
      return;
    }
    setLockedBanner(null);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareSelect = (itemId: string) => {
    setSelectedCompareItemId(itemId);
    handleNavigate('price-comparison');
  };

  const showStepper = ['budget', 'optimizer', 'shopping-list', 'price-comparison', 'history'].includes(activePage);

  return (
    <div className="min-h-screen bg-[#F4FAF9] text-[#183B56]">
      <Navigation
        activePage={activePage}
        onNavigate={handleNavigate}
        user={state.user}
        itemCount={state.items.length}
        budget={state.budget}
        currentSpent={periodSpent}
        uncheckedItemCount={state.items.filter((item) => !item.checked).length}
        bestStrategy={bestStrategy}
        transactions={state.transactions}
        isPageUnlocked={isPageUnlocked}
        isPremium={isPremium}
        onOpenUpgrade={() => setUpgradeOpen(true)}
        onLogout={logout}
      />

      <main className="mx-auto w-full max-w-[1380px] px-6 py-8 pb-28 md:pb-10">
        {lockedBanner && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs text-[#92400E]"
          >
            <span className="flex items-center gap-2 font-semibold">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              {lockedBanner.message}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = lockedBanner.nextTarget;
                  setLockedBanner(null);
                  setActivePage(target);
                }}
                className="rounded-lg bg-[#183B56] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0F273A]"
              >
                Ke{' '}
                {lockedBanner.nextTarget === 'budget'
                  ? 'Atur Budget'
                  : lockedBanner.nextTarget === 'optimizer'
                  ? 'Smart Optimizer'
                  : 'Banding Harga'}
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleFreeExploreMode();
                  setLockedBanner(null);
                }}
                className="rounded-lg border border-[#D97706]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#92400E]"
              >
                Buka Semua Tahap
              </button>
            </div>
          </div>
        )}

        {showStepper && (
          <WorkflowStepper
            activePage={activePage}
            step1Ready={step1Ready}
            step2Ready={step2Ready}
            checklistCompleted={checklistCompleted}
            priceCompared={state.priceCompared}
            freeExploreMode={state.freeExploreMode}
            isPageUnlocked={isPageUnlocked}
            onNavigate={handleNavigate}
            onToggleFreeMode={toggleFreeExploreMode}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardPage
            user={state.user}
            budget={state.budget}
            currentSpent={periodSpent}
            itemCount={state.items.length}
            items={state.items}
            stores={state.stores}
            bestStrategy={bestStrategy}
            transactions={state.transactions}
            isPremium={isPremium}
            onOpenUpgrade={() => setUpgradeOpen(true)}
            onNavigate={handleNavigate}
            onSelectCompareItem={handleCompareSelect}
            onAskAi={(prompt) => setAiPrompt({ text: prompt, id: Date.now() })}
          />
        )}

        {activePage === 'budget' && (
          <BudgetInputPage
            budget={state.budget}
            budgetSaved={state.budgetSaved}
            items={state.items}
            stores={state.stores}
            bestStrategy={bestStrategy}
            onSaveBudget={updateBudget}
            onAddItem={addItem}
            onUpdateQty={updateItemQuantity}
            onRemoveItem={removeItem}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'shopping-list' && (
          <ShoppingListPage
            items={state.items}
            stores={state.stores}
            budget={state.budget}
            bestStrategy={overallBestStrategy}
            activeStrategy={state.activeStrategy}
            checklistCompleted={checklistCompleted}
            onlyUnchecked={state.user.onlyUncheckedInOptimizer}
            includeTransport={state.user.includeTransportInOptimizer}
            onToggleCheck={toggleItemChecked}
            onCheckAll={checkAllItems}
            onFinalizeChecked={finalizeCheckedItems}
            onUpdateQty={updateItemQuantity}
            onCyclePriority={cycleItemPriority}
            onRemoveItem={removeItem}
            onAddItem={addItem}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'price-comparison' && (
          <PriceComparisonPage
            items={state.items}
            stores={state.stores}
            storeReviews={state.storeReviews}
            currentUserName={state.user.name}
            selectedItemId={selectedCompareItemId}
            onSelectItem={setSelectedCompareItemId}
            onAddReview={addStoreReview}
            isLoadingNearbyStores={isLoadingNearbyStores}
            locationError={locationError}
            hasUserLocation={!!state.userLocation}
            onDetectNearbyStores={detectNearbyStores}
            isPremium={isPremium}
            onOpenUpgrade={() => setUpgradeOpen(true)}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'optimizer' && (
          <OptimizerPage
            strategies={strategies}
            items={state.items}
            stores={state.stores}
            budget={state.budget}
            totalItemCount={state.items.length}
            checkedItemCount={state.items.filter((i) => i.checked).length}
            includeTransport={state.user.includeTransportInOptimizer}
            onlyUnchecked={state.user.onlyUncheckedInOptimizer}
            isPremium={isPremium}
            onOpenUpgrade={() => setUpgradeOpen(true)}
            onApplyExtraSuggestion={applyExtraSuggestion}
            onToggleOnlyUnchecked={() => updateUserPreferences({ onlyUncheckedInOptimizer: !state.user.onlyUncheckedInOptimizer })}
            onApplyStrategy={(strategy) => {
              applyStrategy(strategy);
              setLockedBanner(null);
              setActivePage('price-comparison');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'savings' && (
          <SavingsPage
            budget={state.budget}
            currentSpent={periodSpent}
            weeklySavings={state.weeklySavings}
            transactions={state.transactions}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'history' && (() => {
          const checkedItems = state.items.filter((item) => item.checked);
          const previewNames = checkedItems
            .slice(0, 3)
            .map((item) => item.name)
            .join(', ');
          const extraCount = checkedItems.length > 3 ? ` +${checkedItems.length - 3} lainnya` : '';
          return (
            <HistoryPage
              transactions={state.transactions}
              periodTransactions={periodTransactions}
              budgetPeriod={state.budget.period}
              checkedItemsCount={checkedItems.length}
              checkedItemsPreview={checkedItems.length > 0 ? `${previewNames}${extraCount}` : ''}
              onFinalizeChecked={finalizeCheckedItems}
              onNavigate={handleNavigate}
            />
          );
        })()}

        {activePage === 'profile' && (
          <ProfilePage
            user={state.user}
            budget={state.budget}
            onUpdatePreferences={updateUserPreferences}
            onNavigate={handleNavigate}
            onLogout={logout}
            onResetDemo={resetDemoData}
          />
        )}
      </main>

      {checkoutNotice && (
        <div className="pointer-events-none fixed inset-x-4 top-20 z-[60] flex justify-center md:inset-x-auto md:right-6 md:justify-end">
          <div
            role="status"
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_16px_40px_rgba(24,59,86,0.16)] ${
              checkoutNotice.tone === 'success'
                ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                : 'border-[#B9E6DD] bg-[#EEF9F7]'
            }`}
          >
            <span
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                checkoutNotice.tone === 'success'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#DDF3EF] text-[#087E83]'
              }`}
            >
              {checkoutNotice.tone === 'success' ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-[#183B56]">{checkoutNotice.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-[#526D82]">{checkoutNotice.detail}</p>
            </div>
            <button
              type="button"
              onClick={dismissCheckoutNotice}
              aria-label="Tutup notifikasi"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#526D82] transition-colors hover:bg-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <UpgradeModal
        open={upgradeOpen}
        isPremium={isPremium}
        onClose={() => setUpgradeOpen(false)}
        onActivatePremium={() => togglePremium(true)}
        onSwitchToFree={() => togglePremium(false)}
      />

      <ChatBot
        userName={state.user.name}
        budget={state.budget}
        currentSpent={periodSpent}
        bestStrategy={bestStrategy}
        items={state.items}
        externalPrompt={aiPrompt}
        onConsumeExternalPrompt={() => setAiPrompt(null)}
      />
    </div>
  );
}
