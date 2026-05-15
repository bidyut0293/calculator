import CalculatorCard from '@/components/calculator/CalculatorCard';
import HistoryPanel from '@/components/history/HistoryPanel';
import AnalyticsCards from '@/components/analytics/AnalyticsCards';

export default function HomePage() {
  return (
    <main className="min-h-screen p-6 grid grid-cols-12 gap-6">
      <div className="col-span-12 lg:col-span-4">
        <CalculatorCard />
      </div>

      <div className="col-span-12 lg:col-span-4">
        <HistoryPanel />
      </div>

      <div className="col-span-12 lg:col-span-4">
        <AnalyticsCards />
      </div>
    </main>
  );
}