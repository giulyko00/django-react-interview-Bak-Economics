import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MultiSelect } from "@/components/ui/multi-select";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "../components/theme-toggle";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Create an Axios instance to communicate with the Django API
const apiClient = axios.create({
    baseURL: 'http://localhost:8000/api',
});

// Define types for our data
interface SelectorOption {
    id: number;
    name: string;
}

interface PerformanceDataPoint {
    year: number;
    value: number;
}

interface ChartData {
    [seriesName: string]: PerformanceDataPoint[];
}

// A simple color palette for the chart lines
const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE', '#00C49F'];

function Dashboard() {
    // State for selector options
    const [indicators, setIndicators] = useState<SelectorOption[]>([]);
    const [regions, setRegions] = useState<SelectorOption[]>([]);
    const [industries, setIndustries] = useState<SelectorOption[]>([]);

    // State for selected values
    const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
    const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
    const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);

    // State for chart data and loading/error states
    const [chartData, setChartData] = useState<ChartData>({});
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const multiSelectSource = 
        selectedIndicators.length > 1 ? 'indicator' :
        selectedRegions.length > 1 ? 'region' :
        selectedIndustries.length > 1 ? 'industry' :
        null;

    const fetchSelectorData = async () => {
        try {
            const [indicatorsRes, regionsRes, industriesRes] = await Promise.all([
                apiClient.get('/indicators/'),
                apiClient.get('/regions/'),
                apiClient.get('/industries/'),
            ]);
            setIndicators(indicatorsRes.data);
            setRegions(regionsRes.data);
            setIndustries(industriesRes.data);
        } catch (err) {
            setError('Failed to load filter options. Is the backend server running?');
        }
    };

    const fetchPerformanceData = async () => {
        const activeFilters = [selectedIndicators, selectedRegions, selectedIndustries].filter(f => f.length > 0).length;

        if (activeFilters < 2) {
            setChartData({});
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            selectedIndicators.forEach(id => params.append('indicator', id));
            selectedRegions.forEach(id => params.append('region', id));
            selectedIndustries.forEach(id => params.append('industry', id));

            const response = await apiClient.get('/performance/', { params });

            if (response.data.series_data) { // Case with 3 selectors
                setChartData({ [response.data.series_name]: response.data.series_data });
            } else { // Case with 2 selectors
                setChartData(response.data);
            }

        } catch (err: any) {
            setError(err.response?.data?.error || 'An error occurred while fetching data.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSelectorData();
    }, []);

    useEffect(() => {
        fetchPerformanceData();
    }, [selectedIndicators, selectedRegions, selectedIndustries]);

    // Prepare Chart.js data
    const chartJsData = {
        labels: Object.values(chartData).length > 0 
            ? Object.values(chartData)[0].map(point => point.year.toString())
            : [],
        datasets: Object.entries(chartData).map(([seriesName, data], index) => ({
            label: seriesName,
            data: data.map(point => point.value),
            borderColor: COLORS[index % COLORS.length],
            backgroundColor: COLORS[index % COLORS.length] + '20',
            tension: 0.1,
        }))
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: 'Economic Performance Dashboard',
            },
        },
        scales: {
            y: {
                beginAtZero: false,
            },
        },
    };

    const handleRefresh = () => {
        fetchPerformanceData();
    };

    const handleExport = () => {
        const dataStr = JSON.stringify(chartData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'dashboard-data.json';
        link.click();
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button asChild variant="ghost" size="sm">
                            <Link to="/">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Home
                            </Link>
                        </Button>
                        <h1 className="text-2xl font-bold">Advanced Dashboard</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
                            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleExport} disabled={Object.keys(chartData).length === 0}>
                            <Download className="h-4 w-4 mr-2" />
                            Export
                        </Button>
                        <ThemeToggle />
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8">
                {/* Controls */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Data Filters</CardTitle>
                        <CardDescription>
                            Select at least 2 filters to display data. Choose 3 filters for detailed analysis.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Indicator</label>
                                <MultiSelect
                                    options={indicators.map(i => ({ value: i.id.toString(), label: i.name }))}
                                    selected={selectedIndicators}
                                    onChange={setSelectedIndicators}
                                    placeholder="Select Indicator(s)"
                                    disabled={!!(multiSelectSource && multiSelectSource !== 'indicator')}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Region</label>
                                <MultiSelect
                                    options={regions.map(r => ({ value: r.id.toString(), label: r.name }))}
                                    selected={selectedRegions}
                                    onChange={setSelectedRegions}
                                    placeholder="Select Region(s)"
                                    disabled={!!(multiSelectSource && multiSelectSource !== 'region')}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Industry</label>
                                <MultiSelect
                                    options={industries.map(i => ({ value: i.id.toString(), label: i.name }))}
                                    selected={selectedIndustries}
                                    onChange={setSelectedIndustries}
                                    placeholder="Select Industry(s)"
                                    disabled={!!(multiSelectSource && multiSelectSource !== 'industry')}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Performance Chart</CardTitle>
                        <CardDescription>
                            Economic indicators over time with Chart.js visualization
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && (
                            <div className="text-red-500 text-center py-8">
                                {error}
                            </div>
                        )}
                        
                        {isLoading && (
                            <div className="text-center py-8">
                                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2" />
                                <p>Loading data...</p>
                            </div>
                        )}

                        {!isLoading && !error && Object.keys(chartData).length > 0 && (
                            <div className="w-full flex justify-center items-center">
                                <div className="relative h-[400px] w-full max-w-5xl">
                                    <Line data={chartJsData} options={chartOptions} />
                                </div>
                            </div>
                        )}

                        {!isLoading && !error && Object.keys(chartData).length === 0 && (
                             <div className="text-center py-8">
                                <p>No data to display. Please select at least two filters.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Stats Cards */}
                {Object.keys(chartData).length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                        {Object.entries(chartData).map(([seriesName, data]) => {
                            const values = data.map(d => d.value);
                            const avg = values.reduce((a, b) => a + b, 0) / values.length;
                            const min = Math.min(...values);
                            const max = Math.max(...values);
                            
                            return (
                                <Card key={seriesName}>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium">{seriesName}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">Average:</span>
                                                <span className="text-sm font-medium">{avg.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">Min:</span>
                                                <span className="text-sm font-medium">{min.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">Max:</span>
                                                <span className="text-sm font-medium">{max.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
