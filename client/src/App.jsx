import { useEffect, useState } from "react";
import "./App.css";

import TechStackInput from "./components/TechStackInput.jsx";

function App() {

    // News state
    const [news, setNews] = useState([]);
    const [loadingNews, setLoadingNews] = useState(true);

    // Scan results state
    const [scanResults, setScanResults] = useState([]);

    // Scanning animation state
    const [isScanning, setIsScanning] = useState(false);

    // Fetch AlienVault news
    useEffect(() => {
        fetch("http://localhost:3001/api/news")
            .then(res => res.json())
            .then(data => {

                console.log("Raw API response:", data);

                let newsArray = [];

                if (Array.isArray(data)) {
                    newsArray = data;
                }
                else if (data.news) {
                    newsArray = data.news;
                }
                else if (data.articles) {
                    newsArray = data.articles;
                }
                else if (data.data) {
                    newsArray = data.data;
                }

                setNews(newsArray);
                setLoadingNews(false);
            })
            .catch(err => {
                console.error("Fetch error:", err);
                setLoadingNews(false);
            });
    }, []);

    // Split news into 3 columns
    const column1 = news.filter((_, i) => i % 3 === 0);
    const column2 = news.filter((_, i) => i % 3 === 1);
    const column3 = news.filter((_, i) => i % 3 === 2);

    // Calculate risk level based on results
    const getRiskLevel = () => {
        if (scanResults.length === 0) return 'safe';
        if (scanResults.length <= 2) return 'low';
        if (scanResults.length <= 5) return 'medium';
        if (scanResults.length <= 8) return 'high';
        return 'critical';
    };

    const riskLevel = getRiskLevel();

    // Get featured threat (first news item)
    const featuredThreat = news.length > 0 ? news[0] : null;

    // Handle scan with animation
    const handleScanResults = (results) => {
        setIsScanning(true);
        setTimeout(() => {
            setScanResults(results);
            setIsScanning(false);
        }, 500);
    };

    return (
        <div className="dashboard">

            {/* ================= HEADER ================= */}
            <header className="header">
                <h1 className="main-title">
                    <span className="shield-icon">🛡️</span>
                    <span>VulnTrack</span>
                </h1>
                <div className="header-stats">
                    <div className="stat-item">
                        <span className="stat-value">{news.length}</span>
                        <span className="stat-label">Threats Today</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{scanResults.length}</span>
                        <span className="stat-label">Vulnerabilities</span>
                    </div>
                </div>
            </header>

            <div className="main-layout">

                {/* ================= LEFT: NEWS + FEATURED ================= */}
                <div className="left-content">

                    {/* Featured Threat Card */}
                    {featuredThreat && (
                        <div className="featured-threat">
                            <div className="featured-badge">
                                <span className="pulse-dot"></span>
                                THREAT OF THE DAY
                            </div>
                            <h2 className="featured-title">{featuredThreat.title}</h2>
                            <p className="featured-description">{featuredThreat.description}</p>
                            <div className="featured-footer">
                                {featuredThreat.source && (
                                    <span className="news-source">{featuredThreat.source}</span>
                                )}
                                {featuredThreat.url && (
                                    <a href={featuredThreat.url} target="_blank" rel="noreferrer" className="featured-link">
                                        Read Full Report →
                                    </a>
                                )}
                            </div>
                        </div>
                    )}

                    {/* News Section */}
                    <section className="news-section">

                        {loadingNews && (
                            <p className="loading">Loading threat intelligence...</p>
                        )}

                        <div className="news-columns-wrapper">

                            {/* Column 1 - Moving Down */}
                            <div className="news-column column-down">
                                <div className="news-column-inner">
                                    {column1.map((item, i) => (
                                        <div key={i} className="news-card">
                                            <h3 className="news-title">{item.title}</h3>
                                            <p className="news-description">{item.description}</p>
                                            {item.source && (
                                                <span className="news-source">{item.source}</span>
                                            )}
                                            {item.url && (
                                                <a href={item.url} target="_blank" rel="noreferrer" className="news-link">
                                                    Read more →
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Column 2 - Moving Up */}
                            <div className="news-column column-up">
                                <div className="news-column-inner">
                                    {column2.map((item, i) => (
                                        <div key={i} className="news-card">
                                            <h3 className="news-title">{item.title}</h3>
                                            <p className="news-description">{item.description}</p>
                                            {item.source && (
                                                <span className="news-source">{item.source}</span>
                                            )}
                                            {item.url && (
                                                <a href={item.url} target="_blank" rel="noreferrer" className="news-link">
                                                    Read more →
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Column 3 - Moving Down */}
                            <div className="news-column column-down">
                                <div className="news-column-inner">
                                    {column3.map((item, i) => (
                                        <div key={i} className="news-card">
                                            <h3 className="news-title">{item.title}</h3>
                                            <p className="news-description">{item.description}</p>
                                            {item.source && (
                                                <span className="news-source">{item.source}</span>
                                            )}
                                            {item.url && (
                                                <a href={item.url} target="_blank" rel="noreferrer" className="news-link">
                                                    Read more →
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>

                        {!loadingNews && news.length === 0 && (
                            <p className="no-news">No news available</p>
                        )}

                    </section>
                </div>

                {/* ================= RIGHT: COMMAND CENTER (STICKY) ================= */}
                <aside className="command-center">

                    {/* Input Section */}
                    <div className="command-input">
                        <h3>Check Tech Stack</h3>
                        <TechStackInput onResults={handleScanResults} />
                    </div>

                    {/* Data Stream Animation */}
                    <div className={`data-stream ${isScanning ? 'active' : ''}`}>
                        <div className="stream-line"></div>
                    </div>

                    {/* Results Section */}
                    <div className={`command-results ${isScanning ? 'scanning' : ''}`}>

                        <h3>🔍 Scan Results</h3>

                        {/* Risk Meter - Always visible */}
                        <div className="risk-meter">
                            <div className="risk-meter-label">
                                <span>Risk Level</span>
                                <span style={{ textTransform: 'capitalize' }}>{riskLevel}</span>
                            </div>
                            <div className="risk-meter-bar">
                                <div className={`risk-meter-fill ${riskLevel}`}></div>
                            </div>
                        </div>

                        {scanResults.length > 0 ? (
                            <div className="scan-results">
                                <div className="results-header">
                                    <span className="results-count">{scanResults.length}</span>
                                    <span>vulnerabilities found</span>
                                </div>

                                {scanResults.map((item, i) => (
                                    <div key={i} className="scan-card">
                                        <h4>{item.title}</h4>
                                        <p>{item.description}</p>
                                        {item.severity && (
                                            <span className={`severity-badge severity-${item.severity?.toLowerCase()}`}>
                                                {item.severity}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <div className="empty-state-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                        <path d="M9 12l2 2 4-4" />
                                    </svg>
                                </div>
                                <p>All clear! Enter your tech stack above to scan.</p>
                            </div>
                        )}

                    </div>

                </aside>

            </div>


        </div>
    );
}

export default App;
