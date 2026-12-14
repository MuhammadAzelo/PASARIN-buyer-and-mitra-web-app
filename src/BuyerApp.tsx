import { AuthScreen } from './components/AuthScreen';
import { BudgetInputPage } from './components/BudgetInputPage';
import { ChatBot } from './components/ChatBot';
import { DashboardPage } from './components/DashboardPage';
import { HistoryPage } from './components/HistoryPage';
import { Navigation } from './components/Navigation';
import { OptimizerPage } from './components/OptimizerPage';
import { PriceComparisonPage } from './components/PriceComparisonPage';
import { ProfilePage } from './components/ProfilePage';
import { SavingsPage } from './components/SavingsPage';
import { ShoppingListPage } from './components/ShoppingListPage';
import { usePasarinState } from './hooks/usePasarinState';
import type { PageId } from './types';

export function BuyerApp() {
  const {
    state,
    activePage,
    setActivePage,
    selectedCompareItemId,
    setSelectedCompareItemId,
    strategies,
    bestStrategy,
    periodTransactions,
    periodSpent,
    isLoadingNearbyStores,
    locationError,
    login,
    register,
    logout,
    updateBudget,
    toggleItemChecked,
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

  if (!state.isAuthenticated || activePage === 'auth') {
    return (
      <AuthScreen
        defaultEmail={state.user.email}
        defaultName={state.user.name}
        defaultSegment={state.user.segment}
        onLogin={login}
        onRegister={register}
      />
    );
  }

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareSelect = (itemId: string) => {
    setSelectedCompareItemId(itemId);
    handleNavigate('price-comparison');
  };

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
        onLogout={logout}
      />

      <main className="mx-auto w-full max-w-[1380px] px-6 py-8 pb-28 md:pb-10">
        {activePage === 'dashboard' && (
          <DashboardPage
            user={state.user}
            budget={state.budget}
            currentSpent={periodSpent}
            itemCount={state.items.length}
            bestStrategy={bestStrategy}
            transactions={state.transactions}
            onNavigate={handleNavigate}
            onSelectCompareItem={handleCompareSelect}
          />
        )}

        {activePage === 'budget' && (
          <BudgetInputPage
            budget={state.budget}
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
            bestStrategy={bestStrategy}
            onlyUnchecked={state.user.onlyUncheckedInOptimizer}
            onToggleCheck={toggleItemChecked}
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
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'optimizer' && (
          <OptimizerPage
            strategies={strategies}
            budget={state.budget}
            totalItemCount={state.items.length}
            checkedItemCount={state.items.filter((i) => i.checked).length}
            includeTransport={state.user.includeTransportInOptimizer}
            onlyUnchecked={state.user.onlyUncheckedInOptimizer}
            onToggleOnlyUnchecked={() => updateUserPreferences({ onlyUncheckedInOptimizer: !state.user.onlyUncheckedInOptimizer })}
            onApplyStrategy={(strategy) => { applyStrategy(strategy); handleNavigate('history'); }}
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

        {activePage === 'history' && (
          <HistoryPage
            transactions={state.transactions}
            periodTransactions={periodTransactions}
            budgetPeriod={state.budget.period}
            onNavigate={handleNavigate}
          />
        )}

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

      <ChatBot
        userName={state.user.name}
        budget={state.budget}
        currentSpent={periodSpent}
        bestStrategy={bestStrategy}
        items={state.items}
      />
    </div>
  );
}
