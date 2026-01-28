'use client';

import { useState, useEffect } from 'react';
import { 
  Card, CardBody, CardHeader, 
  Tabs, Tab, 
  Input, Button, 
  Progress, 
  Chip,
  Divider,
  Switch,
  Select, SelectItem
} from '@heroui/react';
import { 
  DollarSign, Activity, Utensils, 
  TrendingUp, TrendingDown, Wallet,
  Dumbbell, Brain, Leaf, Flame,
  Calculator, Plane, Coffee
} from 'lucide-react';

interface FinancialData {
  crypto: { symbol: string; amount: number; price: number; currency: string }[];
  cash: { source: string; amount: number; currency: string }[];
  monthlySpendings: { category: string; amount: number; currency: string }[];
  income: { source: string; amount: number; currency: string }[];
}

interface DailyActivitiesData {
  checklist: { id: string; label: string; completed: boolean }[];
  personalBranding: {
    traits: string[];
    archetype: string;
  };
}

interface NutritionData {
  categories: {
    protein: { name: string; completed: boolean }[];
    carbs: { name: string; completed: boolean }[];
    fats: { name: string; completed: boolean }[];
    fruits: { name: string; completed: boolean }[];
    other: { name: string; completed: boolean }[];
  };
}

export default function Home() {
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [activitiesData, setActivitiesData] = useState<DailyActivitiesData | null>(null);
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);
  const [tripDays, setTripDays] = useState(30);
  const [tripBudget, setTripBudget] = useState(100);
  const [homeSpend, setHomeSpend] = useState(50);
  const [bikeSpend, setBikeSpend] = useState(30);
  const [foodSpend, setFoodSpend] = useState(40);
  const [funSpend, setFunSpend] = useState(20);

  useEffect(() => {
    fetch('/data.json')
      .then(res => res.json())
      .then(data => {
        setFinancialData(data.financial);
        setActivitiesData(data.dailyActivities);
        setNutritionData(data.nutrition);
      })
      .catch(err => console.error('Error loading data:', err));
  }, []);

  const calculateTotalCryptoValue = () => {
    if (!financialData) return 0;
    return financialData.crypto.reduce((acc, crypto) => acc + crypto.amount * crypto.price, 0);
  };

  const calculateTotalCash = () => {
    if (!financialData) return 0;
    return financialData.cash.reduce((acc, cash) => acc + cash.amount, 0);
  };

  const calculateMonthlySpendingsUSD = () => {
    if (!financialData) return 0;
    const thbToUsd = 0.028;
    return financialData.monthlySpendings.reduce((acc, spending) => {
      if (spending.currency === 'THB') {
        return acc + spending.amount * thbToUsd;
      }
      return acc + spending.amount;
    }, 0);
  };

  const calculateMonthlyIncomeUSD = () => {
    if (!financialData) return 0;
    const leiToUsd = 0.22;
    return financialData.income.reduce((acc, income) => {
      return acc + income.amount * leiToUsd;
    }, 0);
  };

  const calculateDailyTripSpend = () => {
    return homeSpend + bikeSpend + foodSpend + funSpend;
  };

  const calculateTripRunoutDays = () => {
    const dailySpend = calculateDailyTripSpend();
    if (dailySpend === 0) return 0;
    return Math.floor(tripBudget / dailySpend);
  };

  const totalCryptoValue = calculateTotalCryptoValue();
  const totalCash = calculateTotalCash();
  const monthlySpendingsUSD = calculateMonthlySpendingsUSD();
  const monthlyIncomeUSD = calculateMonthlyIncomeUSD();
  const tripRunoutDays = calculateTripRunoutDays();
  const dailyTripSpend = calculateDailyTripSpend();

  const activitiesCompleted = activitiesData?.checklist.filter(a => a.completed).length || 0;
  const activitiesTotal = activitiesData?.checklist.length || 0;
  
  const nutritionCompleted = nutritionData 
    ? Object.values(nutritionData.categories).reduce((acc, cat) => acc + cat.filter(i => i.completed).length, 0)
    : 0;
  const nutritionTotal = nutritionData
    ? Object.values(nutritionData.categories).reduce((acc, cat) => acc + cat.length, 0)
    : 0;

  const toggleActivity = (id: string) => {
    if (!activitiesData) return;
    const updated = activitiesData.checklist.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setActivitiesData({ ...activitiesData, checklist: updated });
  };

  const toggleNutritionItem = (category: keyof NutritionData['categories'], name: string) => {
    if (!nutritionData) return;
    const updated = nutritionData.categories[category].map(item =>
      item.name === name ? { ...item, completed: !item.completed } : item
    );
    setNutritionData({
      ...nutritionData,
      categories: { ...nutritionData.categories, [category]: updated }
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Will Tracker</h1>
        <p className="text-gray-400">Sovereign Individual Dashboard</p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="bg-zinc-900 border border-zinc-800">
          <CardBody className="flex flex-row items-center gap-4">
            <div className="p-3 bg-green-500/20 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Net Worth</p>
              <p className="text-2xl font-bold text-white">
                ${(totalCryptoValue + totalCash + monthlyIncomeUSD * 12).toLocaleString()}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-zinc-900 border border-zinc-800">
          <CardBody className="flex flex-row items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Activity className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Daily Activities</p>
              <p className="text-2xl font-bold text-white">
                {activitiesCompleted}/{activitiesTotal}
              </p>
              <Progress 
                size="sm" 
                color="primary" 
                value={activitiesTotal > 0 ? (activitiesCompleted / activitiesTotal) * 100 : 0} 
                className="mt-2" 
              />
            </div>
          </CardBody>
        </Card>

        <Card className="bg-zinc-900 border border-zinc-800">
          <CardBody className="flex flex-row items-center gap-4">
            <div className="p-3 bg-orange-500/20 rounded-lg">
              <Utensils className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Nutrition</p>
              <p className="text-2xl font-bold text-white">
                {nutritionCompleted}/{nutritionTotal}
              </p>
              <Progress 
                size="sm" 
                color="warning" 
                value={nutritionTotal > 0 ? (nutritionCompleted / nutritionTotal) * 100 : 0} 
                className="mt-2" 
              />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs variant="underlined" classNames={{
        tabList: "gap-6 bg-zinc-900 rounded-lg p-1",
        cursor: "bg-zinc-700",
        tab: "px-4 h-12 text-gray-400 data-[selected=true]:text-white",
        panel: "p-0 mt-4"
      }}>
        
        {/* Financial Tab */}
        <Tab 
          key="financial" 
          title={
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              <span>Financial</span>
            </div>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Crypto Holdings */}
            <Card className="bg-zinc-900 border border-zinc-800">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  Crypto Holdings
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {financialData?.crypto.map((crypto) => (
                    <div key={crypto.symbol} className="flex justify-between items-center p-3 bg-zinc-800/50 rounded-lg">
                      <div>
                        <span className="font-semibold text-white">{crypto.symbol}</span>
                        <span className="text-gray-400 ml-2">{crypto.amount.toLocaleString()}</span>
                      </div>
                      <span className="text-green-400 font-semibold">
                        ${(crypto.amount * crypto.price).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  <Divider className="my-4 bg-zinc-700" />
                  <div className="flex justify-between items-center p-3 bg-zinc-800 rounded-lg">
                    <span className="text-gray-400">Total Crypto Value</span>
                    <span className="text-xl font-bold text-green-400">
                      ${totalCryptoValue.toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Cash Holdings */}
            <Card className="bg-zinc-900 border border-zinc-800">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-blue-500" />
                  Cash Holdings
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {financialData?.cash.map((cash) => (
                    <div key={cash.source} className="flex justify-between items-center p-3 bg-zinc-800/50 rounded-lg">
                      <span className="text-white">{cash.source}</span>
                      <span className="text-blue-400 font-semibold">
                        {cash.amount.toLocaleString()} {cash.currency}
                      </span>
                    </div>
                  ))}
                  <Divider className="my-4 bg-zinc-700" />
                  <div className="flex justify-between items-center p-3 bg-zinc-800 rounded-lg">
                    <span className="text-gray-400">Total Cash</span>
                    <span className="text-xl font-bold text-blue-400">
                      ${totalCash.toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Monthly Spendings */}
            <Card className="bg-zinc-900 border border-zinc-800">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-red-500" />
                  Monthly Spendings
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {financialData?.monthlySpendings.map((spending) => (
                    <div key={spending.category} className="flex justify-between items-center p-3 bg-zinc-800/50 rounded-lg">
                      <span className="text-white">{spending.category}</span>
                      <span className="text-red-400 font-semibold">
                        {spending.amount.toLocaleString()} {spending.currency}
                      </span>
                    </div>
                  ))}
                  <Divider className="my-4 bg-zinc-700" />
                  <div className="flex justify-between items-center p-3 bg-zinc-800 rounded-lg">
                    <span className="text-gray-400">Total Monthly (USD)</span>
                    <span className="text-xl font-bold text-red-400">
                      ${monthlySpendingsUSD.toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Income */}
            <Card className="bg-zinc-900 border border-zinc-800">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-yellow-500" />
                  Monthly Income
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {financialData?.income.map((income) => (
                    <div key={income.source} className="flex justify-between items-center p-3 bg-zinc-800/50 rounded-lg">
                      <span className="text-white">{income.source}</span>
                      <span className="text-yellow-400 font-semibold">
                        {income.amount.toLocaleString()} {income.currency}
                      </span>
                    </div>
                  ))}
                  <Divider className="my-4 bg-zinc-700" />
                  <div className="flex justify-between items-center p-3 bg-zinc-800 rounded-lg">
                    <span className="text-gray-400">Total Monthly (USD)</span>
                    <span className="text-xl font-bold text-yellow-400">
                      ${monthlyIncomeUSD.toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Trip Simulator */}
            <Card className="bg-zinc-900 border border-zinc-800 lg:col-span-2">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Plane className="w-5 h-5 text-purple-500" />
                  Trip Simulator
                </h3>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
                  <div>
                    <label className="text-gray-400 text-sm mb-2 block">Days</label>
                    <Input
                      type="number"
                      size="sm"
                      value={tripDays.toString()}
                      onValueChange={(v) => setTripDays(parseInt(v) || 0)}
                      className="bg-zinc-800"
                      classNames={{ inputWrapper: "bg-zinc-800" }}
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-2 block">Budget $</label>
                    <Input
                      type="number"
                      size="sm"
                      value={tripBudget.toString()}
                      onValueChange={(v) => setTripBudget(parseInt(v) || 0)}
                      className="bg-zinc-800"
                      classNames={{ inputWrapper: "bg-zinc-800" }}
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-2 block">Home $</label>
                    <Input
                      type="number"
                      size="sm"
                      value={homeSpend.toString()}
                      onValueChange={(v) => setHomeSpend(parseInt(v) || 0)}
                      className="bg-zinc-800"
                      classNames={{ inputWrapper: "bg-zinc-800" }}
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-2 block">Bike $</label>
                    <Input
                      type="number"
                      size="sm"
                      value={bikeSpend.toString()}
                      onValueChange={(v) => setBikeSpend(parseInt(v) || 0)}
                      className="bg-zinc-800"
                      classNames={{ inputWrapper: "bg-zinc-800" }}
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-2 block">Food $</label>
                    <Input
                      type="number"
                      size="sm"
                      value={foodSpend.toString()}
                      onValueChange={(v) => setFoodSpend(parseInt(v) || 0)}
                      className="bg-zinc-800"
                      classNames={{ inputWrapper: "bg-zinc-800" }}
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-2 block">Fun $</label>
                    <Input
                      type="number"
                      size="sm"
                      value={funSpend.toString()}
                      onValueChange={(v) => setFunSpend(parseInt(v) || 0)}
                      className="bg-zinc-800"
                      classNames={{ inputWrapper: "bg-zinc-800" }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-zinc-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm">Daily Spend</p>
                    <p className="text-2xl font-bold text-white">${dailyTripSpend}</p>
                  </div>
                  <div className={`p-4 rounded-lg ${tripRunoutDays <= tripDays ? 'bg-red-500/20' : 'bg-green-500/20'}`}>
                    <p className="text-gray-400 text-sm">Days Until Runout</p>
                    <p className="text-2xl font-bold text-white">{tripRunoutDays} days</p>
                    {tripRunoutDays <= tripDays && (
                      <p className="text-red-400 text-sm mt-1">⚠️ Budget exceeded!</p>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Monthly Calculator */}
            <Card className="bg-zinc-900 border border-zinc-800 lg:col-span-2">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-cyan-500" />
                  Monthly Calculator
                </h3>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-zinc-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm">Monthly Income</p>
                    <p className="text-xl font-bold text-green-400">${monthlyIncomeUSD.toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-zinc-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm">Monthly Spend</p>
                    <p className="text-xl font-bold text-red-400">${monthlySpendingsUSD.toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-zinc-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm">Savings Rate</p>
                    <p className="text-xl font-bold text-blue-400">
                      {monthlyIncomeUSD > 0 
                        ? ((1 - monthlySpendingsUSD / monthlyIncomeUSD) * 100).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                  <div className="p-4 bg-zinc-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm">Annual Savings</p>
                    <p className="text-xl font-bold text-yellow-400">
                      ${((monthlyIncomeUSD - monthlySpendingsUSD) * 12).toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </Tab>

        {/* Daily Activities Tab */}
        <Tab 
          key="activities" 
          title={
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              <span>Daily Activities</span>
            </div>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Checklist */}
            <Card className="bg-zinc-900 border border-zinc-800">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-500" />
                  Daily Checklist
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {activitiesData?.checklist.map((activity) => (
                    <div 
                      key={activity.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        activity.completed 
                          ? 'bg-green-500/20 border border-green-500/50' 
                          : 'bg-zinc-800/50 border border-zinc-700 hover:border-zinc-600'
                      }`}
                      onClick={() => toggleActivity(activity.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          activity.completed ? 'bg-green-500 border-green-500' : 'border-gray-500'
                        }`}>
                          {activity.completed && (
                            <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                        <span className={activity.completed ? 'text-green-400 line-through' : 'text-white'}>
                          {activity.label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* Personal Branding */}
            <Card className="bg-zinc-900 border border-zinc-800">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  Personal Branding
                </h3>
              </CardHeader>
              <CardBody>
                <div className="mb-6">
                  <p className="text-gray-400 text-sm mb-2">Archetype</p>
                  <div className="inline-block px-4 py-2 bg-purple-500/20 border border-purple-500/50 rounded-full">
                    <span className="text-purple-400 font-semibold">
                      {activitiesData?.personalBranding.archetype}
                    </span>
                  </div>
                </div>
                
                <p className="text-gray-400 text-sm mb-3">Traits</p>
                <div className="flex flex-wrap gap-2">
                  {activitiesData?.personalBranding.traits.map((trait, index) => (
                    <Chip
                      key={index}
                      variant="flat"
                      color="primary"
                      className="bg-zinc-800 text-gray-300"
                    >
                      {trait}
                    </Chip>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
        </Tab>

        {/* Nutrition Tab */}
        <Tab 
          key="nutrition" 
          title={
            <div className="flex items-center gap-2">
              <Utensils className="w-4 h-4" />
              <span>Nutrition</span>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {nutritionData && (
              <>
                {/* Protein */}
                <Card className="bg-zinc-900 border border-zinc-800">
                  <CardHeader className="pb-2">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full" />
                      Protein
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-2">
                      {nutritionData.categories.protein.map((item) => (
                        <NutritionItem 
                          key={item.name} 
                          name={item.name}
                          completed={item.completed}
                          onToggle={() => toggleNutritionItem('protein', item.name)}
                        />
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Carbs */}
                <Card className="bg-zinc-900 border border-zinc-800">
                  <CardHeader className="pb-2">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                      Carbs & Sides
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-2">
                      {nutritionData.categories.carbs.map((item) => (
                        <NutritionItem 
                          key={item.name} 
                          name={item.name}
                          completed={item.completed}
                          onToggle={() => toggleNutritionItem('carbs', item.name)}
                        />
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Fats */}
                <Card className="bg-zinc-900 border border-zinc-800">
                  <CardHeader className="pb-2">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <div className="w-3 h-3 bg-amber-500 rounded-full" />
                      Healthy Fats
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-2">
                      {nutritionData.categories.fats.map((item) => (
                        <NutritionItem 
                          key={item.name} 
                          name={item.name}
                          completed={item.completed}
                          onToggle={() => toggleNutritionItem('fats', item.name)}
                        />
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Fruits */}
                <Card className="bg-zinc-900 border border-zinc-800">
                  <CardHeader className="pb-2">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full" />
                      Fruits
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-2">
                      {nutritionData.categories.fruits.map((item) => (
                        <NutritionItem 
                          key={item.name} 
                          name={item.name}
                          completed={item.completed}
                          onToggle={() => toggleNutritionItem('fruits', item.name)}
                        />
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Other */}
                <Card className="bg-zinc-900 border border-zinc-800">
                  <CardHeader className="pb-2">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <div className="w-3 h-3 bg-cyan-500 rounded-full" />
                      Other
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-2">
                      {nutritionData.categories.other.map((item) => (
                        <NutritionItem 
                          key={item.name} 
                          name={item.name}
                          completed={item.completed}
                          onToggle={() => toggleNutritionItem('other', item.name)}
                        />
                      ))}
                    </div>
                  </CardBody>
                </Card>
              </>
            )}
          </div>
        </Tab>

      </Tabs>
    </div>
  );
}

function NutritionItem({ name, completed, onToggle }: { name: string; completed: boolean; onToggle: () => void }) {
  return (
    <div 
      className={`p-2 rounded cursor-pointer transition-all flex items-center gap-3 ${
        completed 
          ? 'bg-green-500/10 border border-green-500/30' 
          : 'bg-zinc-800/30 border border-zinc-700/50 hover:bg-zinc-800'
      }`}
      onClick={onToggle}
    >
      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
        completed ? 'bg-green-500 border-green-500' : 'border-gray-500'
      }`}>
        {completed && (
          <svg className="w-2.5 h-2.5 text-black" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )}
      </div>
      <span className={completed ? 'text-green-400 line-through' : 'text-white'}>
        {name}
      </span>
    </div>
  );
}
