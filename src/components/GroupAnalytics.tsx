import { useState } from 'react';
import { GroupStats, UserStats } from '../types';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, TrendingUp, Trophy, ArrowUpRight, ArrowDownRight, Activity, Zap } from 'lucide-react';

interface Props {
    stats: GroupStats;
    users: UserStats[];
    onSelectUser: (userId: string) => void;
}

export default function GroupAnalytics({ stats, users, onSelectUser }: Props) {
    // Helper to calculate variance — uses weekly steps for accuracy
    const calcVariance = (history: { steps: number }[]) => {
        const mean = history.reduce((sum, entry) => sum + entry.steps, 0) / history.length;
        const squareDiffs = history.map(entry => {
            const diff = entry.steps - mean;
            return diff * diff;
        });
        return Math.sqrt(squareDiffs.reduce((sum, sq) => sum + sq, 0) / history.length);
    };

    // Weekly rolling average using weeklyHistory
    const calculateRollingAverage = () => {
        return users[0].weeklyHistory.map((_, i) => {
            const dataPoint: any = { date: users[0].weeklyHistory[i].week_start };
            users.forEach((u, index) => {
                let sum = 0;
                let count = 0;
                for (let j = Math.max(0, i - 2); j <= i; j++) {
                    sum += u.weeklyHistory[j].steps;
                    count++;
                }
                dataPoint[`User${index}`] = Math.round(sum / count);
            });
            return dataPoint;
        });
    };

    // Weekly stacked chart — all users each week
    const aggregatedData = users[0].weeklyHistory.map((week, i) => {
        const dataPoint: any = { date: week.week_start };
        users.forEach((u, index) => {
            dataPoint[`User${index}`] = u.weeklyHistory[i]?.steps ?? 0;
        });
        return dataPoint;
    });

    const mostImprovedUser = [...users].sort((a, b) => b.improvementPercentage - a.improvementPercentage)[0];

    // Consistency Kings: variance on weekly steps
    const usersWithVariance = users.map(u => ({ ...u, variance: calcVariance(u.weeklyHistory) }));
    const sortedByVariance = [...usersWithVariance].sort((a, b) => a.variance - b.variance);
    const mostConsistent = sortedByVariance[0];
    const weekendWarrior = sortedByVariance[sortedByVariance.length - 1];

    const rollingAvgData = calculateRollingAverage();
    void rollingAvgData; // Kept for potential future use

    const colors = ['#8b5cf6', '#10b981', '#f43f5e', '#3b82f6', '#f59e0b', '#06b6d4'];

    // Interactive chart legend state — set of active user IDs (null = all active)
    const [activeUsers, setActiveUsers] = useState<Set<string>>(new Set(users.map(u => u.id)));
    const toggleUser = (userId: string) => {
        setActiveUsers(prev => {
            const next = new Set(prev);
            if (next.has(userId)) {
                // Don't deselect last one
                if (next.size === 1) return prev;
                next.delete(userId);
            } else {
                next.add(userId);
            }
            return next;
        });
    };

    // Weekly (not rolling) chart data — raw week_start date vs actual steps
    const weeklyLineData = users[0].weeklyHistory.map((week, i) => {
        const dataPoint: any = { date: week.week_start };
        users.forEach((u, index) => {
            dataPoint[`User${index}`] = u.weeklyHistory[i]?.steps ?? 0;
        });
        return dataPoint;
    });


    return (
        <div className="glass-panel" style={{ animation: 'fadeIn 0.5s ease-out backwards' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                <Users size={28} color="var(--primary)" />
                <h2>Team Analytics Overview</h2>
            </div>

            <div className="dashboard-grid">
                <div className="glass-panel stat-card">
                    <div className="stat-header">
                        <TrendingUp size={20} className="stat-accent" />
                        <span>Average Weekly Steps</span>
                    </div>
                    <div className="stat-value">
                        {Math.round(stats.totalSteps / users.length / users[0].weeklyHistory.length).toLocaleString()}
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>steps person/week</p>
                </div>

                <div className="glass-panel stat-card" style={{ border: '1px solid var(--primary)', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)' }}>
                    <div className="stat-header">
                        <Trophy size={20} color="var(--primary)" />
                        <span>Most Improved</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                        <img src={mostImprovedUser.avatar} alt={mostImprovedUser.name} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{mostImprovedUser.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', color: mostImprovedUser.improvementPercentage >= 0 ? 'var(--secondary)' : 'var(--accent)', fontWeight: 'bold' }}>
                                {mostImprovedUser.improvementPercentage >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                {Math.abs(mostImprovedUser.improvementPercentage)}% vs last week
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glass-panel stat-card">
                    <div className="stat-header">
                        <Activity size={20} color="var(--secondary)" />
                        <span>Most Consistent</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                        <img src={mostConsistent.avatar} alt={mostConsistent.name} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{mostConsistent.name}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Rock solid pace</div>
                        </div>
                    </div>
                </div>

                <div className="glass-panel stat-card">
                    <div className="stat-header">
                        <Zap size={20} color="var(--accent)" />
                        <span>Weekend Warrior</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                        <img src={weekendWarrior.avatar} alt={weekendWarrior.name} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{weekendWarrior.name}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Highest Variance</div>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '48px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <h3 style={{ color: 'var(--text-muted)' }}>Weekly Steps — All Participants</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Click a name to focus</span>
                </div>

                {/* Clickable legend */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                    {users.map((user, index) => {
                        const isActive = activeUsers.has(user.id);
                        return (
                            <button
                                key={user.id}
                                onClick={() => toggleUser(user.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    background: isActive ? `${colors[index]}20` : 'var(--glass-bg)',
                                    border: `1px solid ${isActive ? colors[index] : 'var(--glass-border)'}`,
                                    borderRadius: '20px', padding: '6px 14px',
                                    cursor: 'pointer', color: isActive ? colors[index] : 'var(--text-muted)',
                                    fontWeight: isActive ? 'bold' : 'normal',
                                    opacity: isActive ? 1 : 0.45,
                                    transition: 'all 0.2s ease',
                                    fontSize: '0.85rem',
                                }}
                            >
                                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: isActive ? colors[index] : '#555', display: 'inline-block' }} />
                                {user.name}
                            </button>
                        );
                    })}
                </div>

                <div className="chart-container glass-panel">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={weeklyLineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                            <XAxis dataKey="date" stroke="var(--text-muted)" tickMargin={10} />
                            <YAxis stroke="var(--text-muted)" tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--bg-dark)', borderColor: 'var(--glass-border)', borderRadius: '8px' }}
                                itemStyle={{ color: 'var(--text-main)' }}
                                labelFormatter={(label) => `Week of ${label}`}
                                formatter={((value: number | undefined, name: string | undefined) => [(value ?? 0).toLocaleString() + ' steps', name ?? '']) as any}
                            />
                            {users.map((user, index) => (
                                <Line
                                    key={user.id}
                                    type="monotone"
                                    dataKey={`User${index}`}
                                    name={user.name}
                                    stroke={activeUsers.has(user.id) ? colors[index] : '#444'}
                                    strokeWidth={activeUsers.has(user.id) ? 2.5 : 1}
                                    strokeOpacity={activeUsers.has(user.id) ? 1 : 0.2}
                                    dot={{ r: 4, fill: activeUsers.has(user.id) ? colors[index] : '#444' }}
                                    activeDot={activeUsers.has(user.id) ? { r: 6 } : false}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div style={{ marginTop: '48px' }}>
                <h3 style={{ marginBottom: '8px', color: 'var(--text-muted)' }}>Participant Breakdown (All Weeks)</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>Click a card to view individual analytics</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    {users.map((user, idx) => (
                        <div
                            key={user.id}
                            className="glass-panel"
                            onClick={() => onSelectUser(user.id)}
                            style={{
                                padding: '16px',
                                cursor: 'pointer',
                                border: `1px solid ${colors[idx]}40`,
                                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${colors[idx]}30`; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'none'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                <img src={user.avatar} alt={user.name} style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
                                <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{user.name}</span>
                                <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: colors[idx], fontWeight: 'bold' }}>{user.points} pts</span>
                            </div>
                            <div style={{ height: '70px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={user.weeklyHistory}>
                                        <Bar dataKey="steps" fill={colors[idx]} radius={[2, 2, 0, 0]} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'var(--bg-dark)', borderColor: 'var(--glass-border)', borderRadius: '6px', fontSize: '0.75rem' }}
                                            itemStyle={{ color: colors[idx] }}
                                            labelFormatter={(label) => `Week of ${label}`}
                                            formatter={(v: number | undefined) => [v?.toLocaleString() ?? '0', 'steps']}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ marginTop: '48px' }}>
                <h3 style={{ marginBottom: '24px', color: 'var(--text-muted)' }}>Weekly Team Activity (All Weeks)</h3>
                <div className="chart-container glass-panel">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={aggregatedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                {colors.map((color, idx) => (
                                    <linearGradient key={`colorU${idx}`} id={`colorU${idx}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={color} stopOpacity={0.5} />
                                        <stop offset="95%" stopColor={color} stopOpacity={0} />
                                    </linearGradient>
                                ))}
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                            <XAxis dataKey="date" stroke="var(--text-muted)" tickMargin={10} />
                            <YAxis stroke="var(--text-muted)" tickFormatter={(value) => `${value / 1000}k`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--bg-dark)', borderColor: 'var(--glass-border)', borderRadius: '8px' }}
                                itemStyle={{ color: 'var(--text-main)' }}
                            />
                            {users.map((user, index) => (
                                <Area
                                    key={user.id}
                                    type="monotone"
                                    dataKey={`User${index}`}
                                    name={user.name}
                                    stackId="1"
                                    stroke={colors[index]}
                                    fill={`url(#colorU${index})`}
                                />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
