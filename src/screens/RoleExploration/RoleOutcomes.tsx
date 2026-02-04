import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView } from 'react-native';
import { colors, typography } from '../../styles/theme';
import Svg, { Path, Polyline, Line, Rect, G, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';

interface RoleOutcomesProps {
    data: any; // Role details
    globalDemand?: any; // The global demand API response
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 64;

const RoleOutcomes: React.FC<RoleOutcomesProps> = ({ data, globalDemand }) => {
    const demandData = globalDemand?.demandResponse || {};
    const indiaResponse = demandData.IndiaResponse || {};
    const groupedResponse = demandData.groupedResponse || {};

    // Get all available years from the API response
    const years = useMemo(() => Object.keys(indiaResponse).sort(), [indiaResponse]);

    // Set initial active year to 2024 or the latest available year
    const initialYear = years.find(y => y === "2024") || years[years.length - 1];
    const [activeYear, setActiveYear] = useState(initialYear || '');

    // Initialize state if years change
    React.useEffect(() => {
        if (years.length > 0 && !activeYear) {
            setActiveYear(years.find(y => y === "2024") || years[years.length - 1]);
        }
    }, [years]);

    const chartData = useMemo(() => {
        if (!years.length) return { india: [], global: [] };

        // India Line Chart Data (Last 5 years for trend)
        const indiaTrend = years.map(year => ({
            year,
            value: indiaResponse[year]?.India || indiaResponse[year]?.india || 0
        }));

        // Global Bar Chart Data for the SELECTED YEAR
        const yearData = groupedResponse[activeYear] || {};
        const sortedGlobal = Object.entries(yearData)
            .map(([country, hires]) => ({ country, hires: hires as number }))
            .filter(item => typeof item.hires === 'number' && !isNaN(item.hires))
            .sort((a, b) => b.hires - a.hires)
            .slice(0, 4); // Top 4 for the specific year

        return {
            india: indiaTrend,
            global: sortedGlobal
        };
    }, [years, activeYear, indiaResponse, groupedResponse]);

    if (!years.length) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{data?.roleResponse?.title || 'ADAS AI/ML Engineer'} Outcomes</Text>
                <Text style={styles.description}>
                    {data?.roleResponse?.description || `Demand for ${data?.roleResponse?.title || 'ADAS AI/ML Engineers'} is rapidly increasing due to the automotive industry's focus on advanced driver assistance systems and autonomous vehicle technologies.`}
                </Text>
            </View>

            {/* Demand in India Line Chart */}
            <View style={styles.section}>
                <Text style={styles.subTitle}>Demand in India</Text>
                <View style={styles.chartCard}>
                    <Svg height="200" width={CHART_WIDTH}>
                        <Defs>
                            <LinearGradient id="gradHist" x1="0" y1="1" x2="0" y2="0">
                                <Stop offset="0" stopColor="white" stopOpacity="0.7" />
                                <Stop offset="1" stopColor="#B4D2FE" stopOpacity="0.7" />
                            </LinearGradient>
                            <LinearGradient id="gradProj" x1="0" y1="1" x2="0" y2="0">
                                <Stop offset="0" stopColor="white" stopOpacity="0.7" />
                                <Stop offset="1" stopColor="#91FDBF" stopOpacity="0.7" />
                            </LinearGradient>
                        </Defs>

                        {/* Y-axis labels and grid */}
                        {[0, 25, 50, 75, 100].map((val, i) => {
                            const y = 160 - (val / 100) * 120;
                            return (
                                <G key={i}>
                                    <Line x1="40" y1={y} x2={CHART_WIDTH} y2={y} stroke="#f0f2f5" strokeWidth="1" />
                                    <SvgText x="30" y={y + 4} fontSize="10" fill={colors.textGrey} textAnchor="end">{val}k</SvgText>
                                </G>
                            );
                        })}

                        {/* X-axis and Y-axis lines */}
                        <Line x1="40" y1="160" x2={CHART_WIDTH} y2="160" stroke="#e2ebf3" strokeWidth="1" />
                        <Line x1="40" y1="20" x2="40" y2="160" stroke="#e2ebf3" strokeWidth="1" />

                        {/* Line & Area Chart Mapping */}
                        {chartData.india.length > 1 && (() => {
                            const stepX = (CHART_WIDTH - 60) / Math.max(chartData.india.length - 1, 1);

                            const points = chartData.india.map((d, i) => {
                                const x = 40 + i * stepX;
                                const val = typeof d.value === 'number' && !isNaN(d.value) ? d.value : 0;
                                const y = 160 - (val / 100) * 120;
                                // Final safety check for numeric values
                                return {
                                    x: !isNaN(x) ? x : 40,
                                    y: !isNaN(y) ? y : 160,
                                    year: d.year
                                };
                            });

                            const historicalPoints = points.filter(p => parseInt(p.year) <= 2024);
                            const projectionPoints = points.filter(p => parseInt(p.year) >= 2024);

                            const histPoly = historicalPoints.map(p => `${p.x},${p.y}`).join(' ');
                            const projPoly = projectionPoints.map(p => `${p.x},${p.y}`).join(' ');

                            const areaPointsHist = historicalPoints.length > 0 ? `${historicalPoints[0].x},160 ${histPoly} ${historicalPoints[historicalPoints.length - 1].x},160` : "";
                            const areaPointsProj = projectionPoints.length > 0 ? `${projectionPoints[0].x},160 ${projPoly} ${projectionPoints[projectionPoints.length - 1].x},160` : "";

                            return (
                                <G>
                                    {areaPointsHist.length > 0 && <Path d={`M${areaPointsHist}Z`} fill="url(#gradHist)" />}
                                    {areaPointsProj.length > 0 && <Path d={`M${areaPointsProj}Z`} fill="url(#gradProj)" />}

                                    {histPoly && <Polyline points={histPoly} fill="none" stroke="#0B6AEA" strokeWidth="1.5" />}
                                    {projPoly && <Polyline points={projPoly} fill="none" stroke="#27AE60" strokeWidth="1.5" strokeDasharray="3.12 3.12" />}
                                    {points.map((p, i) => (
                                        <G key={i}>
                                            <SvgText x={p.x} y="180" fontSize="10" fill={colors.textGrey} textAnchor="middle">{p.year}</SvgText>
                                        </G>
                                    ))}
                                </G>
                            );
                        })()}

                        <SvgText
                            x={CHART_WIDTH / 2 + 20}
                            y="195"
                            fontSize="10"
                            fill={colors.textGrey}
                            textAnchor="middle"
                        >
                            Years ({years[0]}-{years[years.length - 1]})
                        </SvgText>

                        <G transform="rotate(-90, 15, 90)">
                            <SvgText x="15" y="90" fontSize="10" fill={colors.textGrey} textAnchor="middle">No. of hirings</SvgText>
                        </G>
                    </Svg>
                </View>
            </View>

            {/* Global Demand Bar Chart */}
            <View style={styles.section}>
                <Text style={styles.subTitle}>Global demand in countries</Text>

                <View style={styles.tabsWrapper}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScrollContent}>
                        {years.map((year) => (
                            <TouchableOpacity
                                key={year}
                                onPress={() => setActiveYear(year)}
                                style={[styles.tab, activeYear === year && styles.activeTab]}
                            >
                                <Text style={[styles.tabText, activeYear === year && styles.activeTabText]}>
                                    {year}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.chartCard}>
                    <Svg height="220" width={CHART_WIDTH}>
                        <Line x1="70" y1="20" x2="70" y2="180" stroke="#00213d" strokeWidth="1" />
                        <Line x1="70" y1="180" x2={CHART_WIDTH} y2="180" stroke="#00213d" strokeWidth="1" />

                        {chartData.global.length > 0 ? chartData.global.map((item, i) => {
                            const barY = 35 + i * 40;
                            // Dynamically calculate max value for the year for scaling
                            const safeHires = typeof item.hires === 'number' && !isNaN(item.hires) ? item.hires : 0;
                            const maxVal = Math.max(...chartData.global.map(g => typeof g.hires === 'number' && !isNaN(g.hires) ? g.hires : 0), 50);
                            const barWidth = (safeHires / maxVal) * (CHART_WIDTH - 100);
                            const barColors = ['#f8d7da', '#f5c6cb', '#d4edda', '#fff3cd'];

                            return (
                                <G key={i}>
                                    <SvgText x="65" y={barY + 12} fontSize="11" fill={colors.textGrey} textAnchor="end">
                                        {item.country.length > 10 ? item.country.substring(0, 10).toLowerCase() : item.country.toLowerCase()}
                                    </SvgText>
                                    <Rect
                                        x="71"
                                        y={barY}
                                        width={Math.max(barWidth, 5)}
                                        height="18"
                                        fill={barColors[i % barColors.length]}
                                        rx="4"
                                    />
                                    <SvgText x={71 + barWidth + 5} y={barY + 12} fontSize="10" fill={colors.textGrey}>
                                        {safeHires}k
                                    </SvgText>
                                </G>
                            );
                        }) : (
                            <SvgText x={CHART_WIDTH / 2} y="100" fontSize="12" fill={colors.textGrey} textAnchor="middle">
                                No data available for {activeYear}
                            </SvgText>
                        )}

                        {/* X-axis labels scaling */}
                        {[0, 25, 50, 75, 100].map((val, i) => {
                            const x = 70 + (i * (CHART_WIDTH - 100) / 4);
                            return (
                                <SvgText key={i} x={x} y="200" fontSize="10" fill={colors.textGrey} textAnchor="middle">{val}k</SvgText>
                            );
                        })}
                        <SvgText x={CHART_WIDTH / 2 + 35} y="215" fontSize="10" fill={colors.textGrey} textAnchor="middle">Number of hirings</SvgText>
                    </Svg>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        paddingHorizontal: 16,
        paddingVertical: 24,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    header: {
        marginBottom: 24,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 8,
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
    },
    section: {
        marginBottom: 32,
    },
    subTitle: {
        ...typography.s2SemiBold,
        color: colors.primaryDarkBlue,
        marginBottom: 16,
    },
    chartCard: {
        borderRadius: 12,
        padding: 16,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        alignItems: 'center',
    },
    tabsWrapper: {
        backgroundColor: '#f6f9fc',
        borderRadius: 8,
        padding: 4,
        marginBottom: 16,
    },
    tabsScrollContent: {
        flexDirection: 'row',
        gap: 8,
    },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeTab: {
        backgroundColor: colors.white,
        borderRadius: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    tabText: {
        ...typography.p4,
        color: colors.textGrey,
    },
    activeTabText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
});

export default RoleOutcomes;
