import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import './App.css';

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

function App() {
    // State for selector options
    const [indicators, setIndicators] = useState<SelectorOption[]>([]);
    const [regions, setRegions] = useState<SelectorOption[]>([]);
    const [industries, setIndustries] = useState<SelectorOption[]>([]);

    // State for selected values
    const [selectedIndicator, setSelectedIndicator] = useState<string>('');
    const [selectedRegion, setSelectedRegion] = useState<string>('');
    const [selectedIndustry, setSelectedIndustry] = useState<string>('');

    // State for chart data and loading/error states
    const [chartData, setChartData] = useState<ChartData>({});
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch data for selectors on component mount
    useEffect(() => {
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
        fetchSelectorData();
    }, []);

    // Fetch performance data when selectors change
    useEffect(() => {
        const fetchPerformanceData = async () => {
            const filledSelectors = [selectedIndicator, selectedRegion, selectedIndustry].filter(Boolean).length;

            if (filledSelectors < 2) {
                setChartData({});
                return;
            }

            setIsLoading(true);
            setError(null);
            setChartData({});

            try {
                const response = await apiClient.get('/performance/', {
                    params: {
                        indicator: selectedIndicator || undefined,
                        region: selectedRegion || undefined,
                        industry: selectedIndustry || undefined,
                    },
                });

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

        fetchPerformanceData();
    }, [selectedIndicator, selectedRegion, selectedIndustry]);

    const allYears = Object.values(chartData)
        .flat()
        .map(d => d.year)
        .filter((v, i, a) => a.indexOf(v) === i)
        .sort((a, b) => a - b);

    return (
        <div className="app-container">
            <header>
                <h1>Economic Indicator Dashboard</h1>
                <nav style={{ marginTop: '1rem' }}>
                    <a href="/dashboard" style={{ 
                        color: '#646cff', 
                        textDecoration: 'none',
                        padding: '0.5rem 1rem',
                        border: '1px solid #646cff',
                        borderRadius: '4px',
                        display: 'inline-block'
                    }}>
                        Go to Advanced Dashboard →
                    </a>
                </nav>
            </header>

            <div className="selectors-container">
                <select value={selectedIndicator} onChange={(e) => setSelectedIndicator(e.target.value)}>
                    <option value="">Select Indicator</option>
                    {indicators.map((i) => (
                        <option key={i.id} value={i.id}>{i.name}</option>
                    ))}
                </select>

                <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)}>
                    <option value="">Select Region</option>
                    {regions.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                </select>

                <select value={selectedIndustry} onChange={(e) => setSelectedIndustry(e.target.value)}>
                    <option value="">Select Industry</option>
                    {industries.map((i) => (
                        <option key={i.id} value={i.id}>{i.name}</option>
                    ))}
                </select>
            </div>

            <div className="chart-container">
                {isLoading && <p>Loading chart data...</p>}
                {error && <p className="error-message">{error}</p>}
                {!isLoading && !error && Object.keys(chartData).length > 0 && (
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="year"
                                type="number"
                                domain={[allYears[0], allYears[allYears.length - 1]]}
                                ticks={allYears}
                                tickCount={allYears.length}
                                angle={-45}
                                textAnchor="end"
                                height={60}
                            />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            {Object.entries(chartData).map(([seriesName, data], index) => (
                                <Line
                                    key={seriesName}
                                    type="monotone"
                                    data={data}
                                    dataKey="value"
                                    name={seriesName}
                                    stroke={COLORS[index % COLORS.length]}
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 8 }}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                )}
                 {!isLoading && !error && Object.keys(chartData).length === 0 && (
                    <div className="placeholder">
                        <p>Please select at least two filters to display the chart.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
